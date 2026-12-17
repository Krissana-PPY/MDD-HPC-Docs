<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const j = $derived(HOME[lang.v].jobflow);
</script>

<!-- How a job travels, top to bottom: a diagram for the "What is HPC" page. Plain HTML so it reads well in the narrow text column and on a phone. -->
<div class="flow" role="img" aria-label={j.title}>
  {#each j.nodes as n, i (n.t)}
    <div class="stop" class:hot={i === 2} class:store={i === 4}>
      <div class="name">{n.t}</div>
      <div class="what">{n.d[0]} {n.d[1]}</div>
      <code class="cmd">{n.cmd}</code>
    </div>
    {#if i < j.nodes.length - 1}
      <div class="link" aria-hidden="true"><span class="num">{i + 1}</span><span class="line"></span><span class="head">▼</span></div>
    {/if}
  {/each}
</div>

<style>
  .flow { margin: 1rem 0; padding: 1.1rem; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: stretch; }
  .stop { display: grid; grid-template-columns: 9.5rem 1fr auto; gap: 0.5rem 1rem; align-items: center; padding: 0.8rem 1rem; border-radius: 12px; background: var(--surface-2); border: 1.5px solid var(--border); }
  .stop.hot { border-color: var(--accent); background: var(--accent-soft); }
  .stop.store { background: var(--accent-soft); border-color: var(--accent-line); }
  .name { font-weight: 700; color: var(--text); font-size: 1.02rem; }
  .what { color: var(--muted); font-size: 0.92rem; line-height: 1.5; }
  .cmd { font-family: var(--mono); font-size: 0.8rem; background: #172033; color: #e6edf7; padding: 0.3rem 0.7rem; border-radius: 8px; white-space: nowrap; }
  .link { display: flex; align-items: center; justify-content: center; gap: 0.5rem; color: var(--accent); height: 2.2rem; }
  .num { width: 22px; height: 22px; border-radius: 50%; background: var(--accent); color: #fff; font-size: 0.78rem; font-weight: 700; display: grid; place-items: center; }
  .line { width: 2px; height: 1.2rem; background: var(--accent); }
  .head { font-size: 0.8rem; margin-left: -0.3rem; }
  @media (max-width: 640px) { .stop { grid-template-columns: 1fr; } .cmd { justify-self: start; } }
</style>
