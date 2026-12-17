<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const j = $derived(HOME[lang.v].jobstates);
</script>

<!-- The life of a job: submitted, waiting, running, then one of five endings. Plain HTML, so it wraps on a phone. -->
<div class="js" role="img" aria-label={j.title}>
  <div class="path">
    {#each j.steps as st, i (st.s)}
      <div class="step" class:run={i === 2}>
        <b>{st.t}</b>
        <code>{st.s}</code>
        <span>{st.d}</span>
      </div>
      {#if i < j.steps.length - 1}<span class="arrow" aria-hidden="true">→</span>{/if}
    {/each}
  </div>
  <p class="then" aria-hidden="true">▼ {j.then}</p>
  <div class="ends">
    {#each j.ends as e (e.s)}
      <div class="end" class:ok={e.ok}>
        <b>{e.t}</b>
        <code>{e.s}</code>
        <span>{e.d}</span>
      </div>
    {/each}
  </div>
  <p class="reject">{j.reject}</p>
</div>

<style>
  .js { margin: 1rem 0; padding: 1.1rem; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); }
  .path { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0.6rem; }
  .arrow { align-self: center; color: var(--accent); font-weight: 700; font-size: 1.3rem; }
  .step, .end { display: flex; flex-direction: column; gap: 0.2rem; padding: 0.7rem 0.9rem; border-radius: 12px; background: var(--surface-2); border: 1.5px solid var(--border); flex: 1 1 9rem; }
  .step.run { border-color: var(--accent); background: var(--accent-soft); }
  .step span, .end span { color: var(--muted); font-size: 0.86rem; line-height: 1.45; }
  b { color: var(--text); }
  code { font-family: var(--mono); font-size: 0.78rem; color: var(--accent-strong); background: none; padding: 0; }
  .then { margin: 0.7rem 0 0.5rem; text-align: center; color: var(--accent); font-weight: 600; font-size: 0.9rem; }
  .ends { display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr)); }
  .end { border-left: 5px solid var(--danger); }
  .end.ok { border-left-color: var(--ok); }
  .reject { margin: 0.8rem 0 0; color: var(--muted); font-size: 0.86rem; }
  @media (max-width: 640px) { .arrow { display: none; } .step { flex-basis: 100%; } }
</style>
