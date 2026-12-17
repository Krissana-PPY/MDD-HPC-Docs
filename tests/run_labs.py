#!/usr/bin/env python3
"""Run every ```bash lab block of every page, page by page, in a scratch HOME with Slurm stand-ins on PATH,
check what the page promises ("ผลที่ควรเห็น"), and syntax-check every script block that starts with #!/bin/bash.
Run it through tests/run-labs.sh (a throwaway container)."""
import os, re, subprocess, sys, tempfile, textwrap, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = pathlib.Path(os.environ.get('DOCS_DIR', HERE.parent / 'content'))
STUBS = pathlib.Path(os.environ.get('STUBS_DIR', HERE / 'stubs'))  # must be executable (run-labs.sh copies and chmods)
FENCE = re.compile(r'^([ \t]*)```(\w+)([^\n]*)\n(.*?)^\1```', re.S | re.M)

# what each page says the reader will see (neutral strings are shared, the rest differ per language)
EXPECT = {
    'th': {
        'start/first-job.md': ['สวัสดีจากเครื่อง', '1+2+...+100 = 5050', 'ค่าเฉลี่ย = 79', 'สูงสุด = 91', 'ต่ำสุด = 65'],
        'basics/terminal.md': ['บรรทัดที่ 2 มีคำว่า error', '3 notes.txt', 'backup.txt'],
        'basics/storage.md': ['big'],
        'slurm/job-script.md': ['cpus      : 2', 'job name  : vars'],
        'slurm/commands.md': ['ส่งแล้ว Job ID =', 'ยกเลิกแล้ว'],
        'slurm/interactive.md': ['ก่อน srun อยู่ที่:'],
        'slurm/arrays.md': ['ผลรวม = 465'],
    },
    'en': {
        'start/first-job.md': ['Hello from machine', '1+2+...+100 = 5050', 'mean = 79', 'max = 91', 'min = 65'],
        'basics/terminal.md': ['Line 2 has the word error', '3 notes.txt', 'backup.txt'],
        'basics/storage.md': ['big'],
        'slurm/job-script.md': ['cpus      : 2', 'job name  : vars'],
        'slurm/commands.md': ['Submitted, Job ID =', 'Cancelled'],
        'slurm/interactive.md': ['Before srun, on:'],
        'slurm/arrays.md': ['Sum = 465'],
    },
}

fails = []
PAGES = [(lg, pg) for lg in ('th', 'en') for pg in sorted((ROOT / lg).rglob('*.md*'))]
for lang, page in PAGES:
    rel = page.relative_to(ROOT / lang).as_posix()
    text = page.read_text(encoding='utf8')
    labs, scripts, files, answers = [], [], {}, []
    for m in FENCE.finditer(text):
        body = textwrap.dedent(m.group(4))
        fm = re.search(r'\bfile=(\S+)', m.group(3))
        if fm:  # a block the reader saves with nano: the test writes it to ~/hpc-lab first
            files[fm.group(1)] = body
        am = re.search(r'\banswer=(\S+)\s+run=(\S+)', m.group(3))
        if am:  # a quiz answer: after the labs, the test replaces that file and runs the script with plain bash
            answers.append((am.group(1), am.group(2), body))
        if m.group(2) == 'bash' and re.search(r'\blab\b', m.group(3)):
            labs.append(body)
        if m.group(2) == 'bash' and body.startswith('#!/bin/bash'):
            scripts.append(body)
            # text after the interpreter path would be passed to bash as an argument and break the script
            if body.split('\n', 1)[0].strip() != '#!/bin/bash':
                fails.append(f'{lang}/{rel}: the #! line must be exactly #!/bin/bash, found {body.splitlines()[0]!r}')
    for i, s in enumerate(scripts):
        r = subprocess.run(['bash', '-n'], input=s, text=True, capture_output=True)
        if r.returncode:
            fails.append(f'{lang}/{rel}: script block {i + 1} has a syntax error: {r.stderr.strip()}')
    if not labs:
        if rel in EXPECT[lang]:
            fails.append(f'{lang}/{rel}: expected lab blocks, found none')
        continue
    with tempfile.TemporaryDirectory() as home:
        os.makedirs(pathlib.Path(home) / 'hpc-lab')
        for name, body in files.items():
            (pathlib.Path(home) / 'hpc-lab' / name).write_text(body, encoding='utf8')
        env = dict(os.environ, HOME=home, USER='labuser', PATH=f'{STUBS}:{os.environ["PATH"]}')
        r = subprocess.run(['bash', '-eu', '-o', 'pipefail'], input='\n'.join(labs), text=True, capture_output=True, env=env, cwd=home)
        out = r.stdout + r.stderr
        for name, run, body in answers:
            (pathlib.Path(home) / 'hpc-lab' / name).write_text(body, encoding='utf8')
            a = subprocess.run(['bash', run], capture_output=True, text=True, env=env, cwd=pathlib.Path(home) / 'hpc-lab')
            out += a.stdout + a.stderr
            if a.returncode:
                fails.append(f'{lang}/{rel}: answer {name} failed\n{a.stderr}')
        status = 'ok'
        if r.returncode:
            fails.append(f'{lang}/{rel}: labs exited {r.returncode}\n{out}')
            status = 'FAIL'
        for needle in EXPECT[lang].get(rel, []):
            if needle not in out:
                fails.append(f'{lang}/{rel}: output lacks {needle!r}\n{out}')
                status = 'FAIL'
        print(f'{status:4}  {lang}/{rel}  ({len(labs)} lab blocks, {len(scripts)} scripts syntax-checked)')

if fails:
    print('\n' + '\n\n'.join(fails))
    sys.exit(1)
print('all labs passed')
