// The job-script builder's logic, apart from the page so it can be tested.
export const LIMIT_HOURS = { short: 2, cpu: 168, gpu: 96 };

const clean = (s) => String(s).replace(/[^A-Za-z0-9._-]/g, "-") || "job";
const timeOf = (t) => (/^\d+:[0-5]\d$/.test(t) ? t : "00:10");
const int = (v, min, fallback) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= min ? n : fallback;
};

const WORDS = {
  th: {
    over: (t, p, h) => `เวลา ${t} เกินขีดจำกัดของพาร์ติชัน ${p} (${h} ชั่วโมง) งานจะถูกปฏิเสธ`,
    gpuPart: "ขอ GPU ต้องใช้พาร์ติชัน gpu",
    gpuNone: "พาร์ติชัน gpu ควรขอ GPU อย่างน้อย 1 ตัว",
    start: 'echo "เริ่มที่ $(date) บนเครื่อง $(hostname)"',
    end: 'echo "จบที่ $(date)"',
  },
  en: {
    over: (t, p, h) => `The time ${t} exceeds the limit of the ${p} partition (${h} hours). The job would be rejected.`,
    gpuPart: "Requesting a GPU requires the gpu partition",
    gpuNone: "The gpu partition should request at least 1 GPU",
    start: 'echo "Started at $(date) on $(hostname)"',
    end: 'echo "Finished at $(date)"',
  },
};

export function checkScript(f, lang = "th") {
  const w = WORDS[lang] ?? WORDS.th;
  const out = [];
  const [h, m] = timeOf(f.time).split(":").map(Number);
  if (h + m / 60 > LIMIT_HOURS[f.part]) out.push(w.over(timeOf(f.time), f.part, LIMIT_HOURS[f.part]));
  if (int(f.gpu, 0, 0) > 0 && f.part !== "gpu") out.push(w.gpuPart);
  if (f.part === "gpu" && int(f.gpu, 0, 0) === 0) out.push(w.gpuNone);
  return out;
}

export function buildScript(f, lang = "th") {
  const w = WORDS[lang] ?? WORDS.th;
  const gpu = int(f.gpu, 0, 0);
  const lines = [
    "#!/bin/bash",
    `#SBATCH --job-name=${clean(f.name)}`,
    `#SBATCH --partition=${f.part}`,
    "#SBATCH --nodes=1",
    "#SBATCH --ntasks=1",
    `#SBATCH --cpus-per-task=${int(f.cpu, 1, 1)}`,
    `#SBATCH --mem=${int(f.mem, 1, 1)}G`,
    `#SBATCH --time=${timeOf(f.time)}:00`,
  ];
  if (gpu > 0) lines.push(`#SBATCH --gres=gpu:${gpu}`);
  lines.push("#SBATCH --output=%x_%j.out", "#SBATCH --error=%x_%j.err", "", w.start, f.cmd, w.end);
  return lines.join("\n");
}
