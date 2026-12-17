<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const h = $derived(HOME[lang.v]);
  const d = $derived(h.dia);
</script>

<!-- The system at a glance. Colours come from the page's variables, so it follows light and dark mode. -->
<div class="dia-wrap">
  <svg viewBox="0 0 960 520" role="img" aria-label={h.dia_title}>
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah" /></marker>
    </defs>

    <!-- users -->
    <rect class="grp" x="16" y="40" width="210" height="330" rx="16" />
    <text class="gt" x="121" y="72" text-anchor="middle">{d.users}</text>
    <rect class="node" x="36" y="96" width="170" height="104" rx="12" />
    <text class="nt" x="121" y="136" text-anchor="middle">{d.browser}</text>
    <text class="ns" x="121" y="164" text-anchor="middle">{d.portal}</text>
    <rect class="node" x="36" y="226" width="170" height="104" rx="12" />
    <text class="nt" x="121" y="266" text-anchor="middle">{d.terminal}</text>
    <text class="ns" x="121" y="294" text-anchor="middle">{d.ssh}</text>
    <text class="ns" x="121" y="354" text-anchor="middle">{d.net}</text>

    <!-- users -> login -->
    <path class="ln" d="M206 148 L316 190" marker-end="url(#arrow)" />
    <path class="ln" d="M206 278 L316 250" marker-end="url(#arrow)" />
    <text class="lbl" x="273" y="120" text-anchor="middle">{d.via}</text>

    <!-- login node -->
    <rect class="grp" x="320" y="100" width="270" height="270" rx="16" />
    <text class="gt" x="455" y="132" text-anchor="middle">{d.login}</text>
    <text class="ns" x="455" y="162" text-anchor="middle">{d.login1}</text>
    <text class="ns" x="455" y="188" text-anchor="middle">{d.login2}</text>
    <rect class="node hot" x="345" y="222" width="220" height="80" rx="12" />
    <text class="nt" x="455" y="270" text-anchor="middle">{d.slurm}</text>
    <text class="warn" x="455" y="340" text-anchor="middle">{d.donot}</text>

    <!-- login -> compute -->
    <path class="ln" d="M590 236 L680 236" marker-end="url(#arrow)" />
    <text class="lbl" x="635" y="224" text-anchor="middle">{d.run}</text>

    <!-- compute nodes -->
    <rect class="grp" x="684" y="40" width="262" height="330" rx="16" />
    <text class="gt" x="815" y="72" text-anchor="middle">{d.compute}</text>
    <rect class="node" x="704" y="92" width="222" height="86" rx="12" />
    <text class="nt" x="815" y="126" text-anchor="middle">compute01</text>
    <text class="ns" x="815" y="154" text-anchor="middle">{d.cpu}</text>
    <rect class="node" x="704" y="194" width="222" height="86" rx="12" />
    <text class="nt" x="815" y="228" text-anchor="middle">compute02</text>
    <text class="ns" x="815" y="256" text-anchor="middle">{d.cpu}</text>
    <text class="ns gpu" x="815" y="312" text-anchor="middle">{d.gpu}</text>
    <text class="ns" x="815" y="340" text-anchor="middle">{d.scratch}</text>

    <!-- storage -->
    <path class="ln dash" d="M455 370 L455 424" marker-end="url(#arrow)" />
    <path class="ln dash" d="M815 370 L815 424" marker-end="url(#arrow)" />
    <text class="lbl" x="468" y="402">{d.mount}</text>
    <rect class="grp store" x="320" y="426" width="626" height="76" rx="16" />
    <text class="nt" x="633" y="458" text-anchor="middle">{d.storage}</text>
    <text class="ns" x="633" y="484" text-anchor="middle">{d.storage_s}</text>
  </svg>
</div>

<ol class="steps">
  {#each h.dia_steps as s (s)}<li>{@html s}</li>{/each}
</ol>

<style>
  .dia-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); padding: 0.5rem; }
  svg { display: block; width: 100%; min-width: 720px; height: auto; font-family: var(--font); }
  .grp { fill: var(--surface-2); stroke: var(--border); stroke-width: 1.5; }
  .grp.store { fill: var(--accent-soft); stroke: var(--accent-line); }
  .node { fill: var(--surface); stroke: var(--accent-line); stroke-width: 1.5; }
  .node.hot { stroke: var(--accent); stroke-width: 2; }
  .gt { fill: var(--accent); font-size: 18px; font-weight: 700; }
  .nt { fill: var(--text); font-size: 17px; font-weight: 600; }
  .ns { fill: var(--muted); font-size: 14px; }
  .gpu { fill: var(--gold-text); font-weight: 700; }
  .lbl { fill: var(--muted); font-size: 13px; }
  .warn { fill: var(--gold-text); font-size: 13px; }
  .ln { fill: none; stroke: var(--accent); stroke-width: 2; }
  .ln.dash { stroke-dasharray: 5 5; stroke: var(--muted); }
  .ah { fill: var(--accent); }

  .steps { margin: 1.2rem 0 0; padding-left: 1.4rem; color: var(--text); }
  .steps li { margin: 0.45rem 0; }
  .steps :global(code) { font-family: var(--mono); background: var(--inline-bg); color: var(--inline-text); padding: 0.1em 0.4em; border-radius: 6px; font-size: 0.88em; }
</style>
