<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const a = $derived(HOME[lang.v].anim);

  // Where each token sits in every step (viewBox units). Queue slots are x = 320, 400, 480; compute01 y = 84; compute02 y = 176.
  const STEPS = [
    { mine: [36, 96], a: [320, 118], b: [400, 118], out: [700, 84], zone: "you" },
    { mine: [480, 118], a: [320, 118], b: [400, 118], out: [700, 84], zone: "queue" },
    { mine: [320, 118], a: [700, 176], b: [790, 176], out: [700, 84], zone: "queue" },
    { mine: [700, 84], a: [700, 176], b: [790, 176], out: [700, 84], zone: "compute" },
    { mine: [700, 84], a: [700, 176], b: [790, 176], out: [700, 316], zone: "home" },
    { mine: [700, 84], a: [700, 176], b: [790, 176], out: [36, 150], zone: "you" },
  ];

  let step = $state(0);
  let playing = $state(false);
  const cur = $derived(STEPS[step]);
  const last = STEPS.length - 1;
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  $effect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      step = step >= last ? 0 : step + 1;
    }, 3600);
    return () => clearInterval(id);
  });

  // start by itself unless the reader asked the system for less motion
  $effect(() => {
    if (!reduce) playing = true;
  });

  function go(i) {
    playing = false;
    step = i;
  }
</script>

<div class="anim">
  <div class="stage">
    <svg viewBox="0 0 960 400" role="img" aria-label={a.title}>
      <!-- places -->
      <rect class="zone" class:on={cur.zone === "you"} x="16" y="40" width="190" height="190" rx="16" />
      <text class="gt" x="111" y="68" text-anchor="middle">{a.you}</text>

      <rect class="zone" class:on={cur.zone === "queue"} x="290" y="40" width="300" height="190" rx="16" />
      <text class="gt" x="440" y="68" text-anchor="middle">{a.queue}</text>
      {#each [0, 1, 2] as i (i)}<rect class="slot" x={316 + i * 80 - 4} y="114" width="80" height="44" rx="10" />{/each}
      <text class="ns" x="440" y="196" text-anchor="middle">{a.scheduler}</text>

      <rect class="zone" class:on={cur.zone === "compute"} x="672" y="40" width="272" height="190" rx="16" />
      <text class="gt" x="808" y="68" text-anchor="middle">{a.compute}</text>
      <text class="ns left" x="690" y="150">compute01</text>
      <text class="ns left" x="690" y="224">compute02</text>

      <rect class="zone store" class:on={cur.zone === "home"} x="290" y="272" width="654" height="100" rx="16" />
      <text class="gt" x="617" y="300" text-anchor="middle">{a.home}</text>

      <!-- arrows between places -->
      <path class="ln" d="M206 135 L286 135" marker-end="url(#ar)" />
      <path class="ln" d="M590 135 L668 135" marker-end="url(#ar)" />
      <path class="ln dash" d="M808 230 L808 268" marker-end="url(#ar)" />
      <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah" /></marker></defs>

      <!-- progress of the running job -->
      <rect class="bar-bg" class:hide={step < 3 || step > 3} x="700" y="128" width="72" height="6" rx="3" />
      <rect class="bar" class:full={step === 3} class:hide={step !== 3} x="700" y="128" height="6" rx="3" />

      <!-- tokens -->
      <g class="tok other" style="transform:translate({cur.a[0]}px,{cur.a[1]}px)"><rect width="72" height="36" rx="9" /><text x="36" y="23" text-anchor="middle">#1230</text></g>
      <g class="tok other" style="transform:translate({cur.b[0]}px,{cur.b[1]}px)"><rect width="72" height="36" rx="9" /><text x="36" y="23" text-anchor="middle">#1231</text></g>
      <g class="tok mine" class:gone={step >= 4} style="transform:translate({cur.mine[0]}px,{cur.mine[1]}px)"><rect width="{step === 0 ? 108 : 72}" height="36" rx="9" /><text x={step === 0 ? 54 : 36} y="23" text-anchor="middle">{step === 0 ? "job.sh" : "#1234"}</text></g>
      <g class="tok out" class:show={step >= 4} style="transform:translate({cur.out[0]}px,{cur.out[1]}px)"><rect width="150" height="36" rx="9" /><text x="75" y="23" text-anchor="middle">slurm-1234.out</text></g>
    </svg>
  </div>

  <div class="info" aria-live="polite">
    <div class="head">
      <span class="num">{step + 1}</span>
      <b>{a.steps[step].t}</b>
      {#if a.steps[step].state}<span class="chip {a.steps[step].state.toLowerCase()}">{a.steps[step].state}</span>{/if}
    </div>
    <p>{@html a.steps[step].d}</p>
    <pre class="cmd"><code>{a.steps[step].cmd}</code></pre>
  </div>

  <div class="ctl">
    <button onclick={() => go(Math.max(0, step - 1))} disabled={step === 0} aria-label={a.prev}>‹</button>
    <button class="play" onclick={() => (playing = !playing)}>{playing ? a.pause : a.play}</button>
    <button onclick={() => go(Math.min(last, step + 1))} disabled={step === last} aria-label={a.next}>›</button>
    <div class="dots" role="group" aria-label={a.stepof}>
      {#each STEPS as _, i (i)}<button class:on={i === step} onclick={() => go(i)} aria-label={`${a.stepof} ${i + 1}`} aria-current={i === step}>{i + 1}</button>{/each}
    </div>
  </div>
</div>

<style>
  .anim { border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); padding: 0.6rem 0.6rem 1rem; }
  .stage { overflow-x: auto; }
  svg { display: block; width: 100%; min-width: 720px; height: auto; font-family: var(--font); }
  .zone { fill: var(--surface-2); stroke: var(--border); stroke-width: 1.5; transition: stroke 0.4s, fill 0.4s; }
  .zone.store { fill: var(--accent-soft); stroke: var(--accent-line); }
  .zone.on { stroke: var(--accent); stroke-width: 3; fill: var(--accent-soft); }
  .slot { fill: none; stroke: var(--border); stroke-width: 1.5; stroke-dasharray: 4 4; }
  .gt { fill: var(--accent); font-size: 17px; font-weight: 700; }
  .ns { fill: var(--muted); font-size: 13px; }
  .ns.left { font-size: 12px; }
  .ln { fill: none; stroke: var(--accent); stroke-width: 2; }
  .ln.dash { stroke-dasharray: 5 5; stroke: var(--muted); }
  .ah { fill: var(--accent); }
  .bar-bg { fill: var(--border); }
  .bar { fill: var(--accent); width: 0; transition: width 3s linear; }
  .bar.full { width: 72px; }
  .hide { opacity: 0; }

  .tok { transition: transform 1s ease-in-out, opacity 0.6s; }
  .tok text { font-size: 14px; font-weight: 700; }
  .tok.mine rect { fill: var(--accent); }
  .tok.mine text { fill: #fff; }
  .tok.mine.gone { opacity: 0; }
  .tok.other rect { fill: var(--surface); stroke: var(--muted); stroke-width: 1.5; }
  .tok.other text { fill: var(--muted); }
  .tok.out { opacity: 0; }
  .tok.out.show { opacity: 1; }
  .tok.out rect { fill: var(--gold-soft); stroke: var(--gold); stroke-width: 1.5; }
  .tok.out text { fill: var(--gold-text); font-size: 13px; }

  .info { margin: 0.9rem 0.6rem 0; padding: 0.9rem 1.1rem; border-radius: 12px; background: var(--surface-2); border: 1px solid var(--border); min-height: 9.5rem; }
  .head { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
  .num { width: 26px; height: 26px; border-radius: 50%; background: var(--accent); color: #fff; font-weight: 700; display: grid; place-items: center; font-size: 0.85rem; }
  .chip { font-family: var(--mono); font-size: 0.75rem; font-weight: 700; padding: 0.12rem 0.55rem; border-radius: 999px; border: 1px solid var(--border); }
  .chip.pending { color: var(--gold-text); background: var(--gold-soft); border-color: var(--gold); }
  .chip.running { color: #fff; background: var(--accent); border-color: var(--accent); }
  .chip.completed { color: var(--accent); background: var(--accent-soft); border-color: var(--accent); }
  .info p { margin: 0.5rem 0; line-height: 1.65; }
  .info p :global(code) { font-family: var(--mono); background: var(--inline-bg); color: var(--inline-text); padding: 0.1em 0.4em; border-radius: 6px; font-size: 0.88em; }
  .cmd { margin: 0.3rem 0 0; background: #172033; color: #e6edf7; border-radius: 10px; padding: 0.6rem 0.9rem; font-family: var(--mono); font-size: 0.86rem; overflow-x: auto; white-space: pre; }

  .ctl { display: flex; align-items: center; gap: 0.5rem; margin: 0.9rem 0.6rem 0; flex-wrap: wrap; }
  .ctl button { font: inherit; cursor: pointer; border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 10px; padding: 0.35rem 0.8rem; min-width: 2.4rem; }
  .ctl button:hover:not(:disabled) { border-color: var(--accent); }
  .ctl button:disabled { opacity: 0.4; cursor: default; }
  .ctl .play { background: var(--accent); color: #fff; border-color: var(--accent); font-weight: 700; }
  .dots { display: flex; gap: 0.35rem; margin-left: auto; }
  .dots button { padding: 0.35rem 0; width: 2.2rem; min-width: 0; border-radius: 50%; }
  .dots button.on { background: var(--accent); color: #fff; border-color: var(--accent); }

  @media (prefers-reduced-motion: reduce) { .tok, .zone { transition: none; } .bar { transition: none; } }
</style>
