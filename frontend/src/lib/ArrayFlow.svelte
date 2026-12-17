<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const a = $derived(HOME[lang.v].arrayflow);
  const tasks = [1, 2, 3, 4];
</script>

<!-- A job array: one submission becomes several tasks, each reading its own input and writing its own output. Conceptual only. -->
<div class="af" role="img" aria-label={a.title}>
  <div class="submit">
    <b>{a.submit}</b>
    <code>sbatch --array=1-4 job.sh</code>
  </div>
  <p class="split" aria-hidden="true">▼ {a.split}</p>
  <div class="rows">
    <div class="head" aria-hidden="true"><span>{a.col_task}</span><span>{a.col_in}</span><span>{a.col_run}</span><span>{a.col_out}</span></div>
    {#each tasks as t (t)}
      <div class="row">
        <div class="task"><b>{a.task} {t}</b><code>SLURM_ARRAY_TASK_ID={t}</code></div>
        <code class="file">data/in_{t}.txt</code>
        <div class="bar" aria-hidden="true"><span style="animation-duration:{3.4 + t * 0.5}s"></span></div>
        <code class="file out">out_{t}.txt</code>
      </div>
    {/each}
  </div>
  <p class="cap">{a.caption}</p>
</div>

<style>
  .af { margin: 1rem 0; padding: 1.1rem; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); }
  .submit { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; padding: 0.8rem 1rem; border-radius: 12px; border: 1.5px solid var(--accent); background: var(--accent-soft); }
  code { font-family: var(--mono); font-size: 0.8rem; background: none; padding: 0; color: var(--accent-strong); }
  .submit code { background: #172033; color: #e6edf7; padding: 0.3rem 0.7rem; border-radius: 8px; }
  .split { margin: 0.6rem 0; text-align: center; color: var(--accent); font-weight: 600; font-size: 0.9rem; }
  .rows { display: grid; gap: 0.5rem; }
  .head, .row { display: grid; grid-template-columns: 11rem 8rem 1fr 7rem; gap: 0.6rem; align-items: center; }
  .head { font-size: 0.78rem; font-weight: 600; color: var(--muted); padding: 0 0.9rem; }
  .row { padding: 0.55rem 0.9rem; border-radius: 12px; background: var(--surface-2); border: 1.5px solid var(--border); }
  .task { display: flex; flex-direction: column; gap: 0.1rem; }
  .task code { font-size: 0.7rem; color: var(--muted); }
  .file { color: var(--text); }
  .file.out { color: var(--ok); }
  .bar { height: 10px; border-radius: 6px; background: var(--border); overflow: hidden; }
  .bar span { display: block; height: 100%; width: 0; background: var(--accent); border-radius: 6px; animation: fill linear infinite; }
  @keyframes fill { 0% { width: 0; } 85%, 100% { width: 100%; } }
  .cap { margin: 0.8rem 0 0; font-size: 0.86rem; color: var(--muted); }
  @media (max-width: 640px) {
    .head { display: none; }
    .row { grid-template-columns: 1fr 1fr; }
    .bar { grid-column: 1 / -1; order: 3; }
  }
  @media (prefers-reduced-motion: reduce) { .bar span { animation: none; width: 100%; } }
</style>
