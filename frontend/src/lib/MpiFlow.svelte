<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const m = $derived(HOME[lang.v].mpiflow);
  // eight processes (ranks) in two nodes of four; x position of each
  const xs = [60, 125, 190, 255, 345, 410, 475, 540];
  const pairs = xs.slice(0, -1).map((x, i) => ({ x, d: xs[i + 1] - x, net: i === 3, delay: (i % 4) * 0.45 }));
</script>

<!-- MPI: processes with their own memory that send messages to each other, inside one machine and across machines. Conceptual only. -->
<div class="mf" role="img" aria-label={m.title}>
  <svg viewBox="0 0 600 250" aria-hidden="true">
    {#each [0, 1] as n (n)}
      <rect class="node" x={n === 0 ? 20 : 310} y="20" width="270" height="190" rx="14" />
      <text class="sub" x={n === 0 ? 155 : 445} y="42" text-anchor="middle">{m.node} {n + 1}</text>
    {/each}
    <line class="wire" x1="290" y1="115" x2="310" y2="115" />
    {#each pairs as p, i (i)}
      <line class="link" class:net={p.net} x1={p.x + 20} y1="115" x2={p.x + p.d - 20} y2="115" />
    {/each}
    {#each xs as x, i (i)}
      <circle class="rank" class:zero={i === 0} cx={x} cy="115" r="21" />
      <text class="rk" x={x} y="120" text-anchor="middle">{i}</text>
      <rect class="mem" x={x - 20} y="152" width="40" height="22" rx="5" />
      <text class="memt" x={x} y="167" text-anchor="middle">RAM</text>
    {/each}
    {#each pairs as p, i (i)}
      <circle class="msg" class:net={p.net} r="5" cx={p.x + 22} cy="108" style="--d:{p.d - 44}px; animation-delay:{p.delay}s" />
      <circle class="msg back" class:net={p.net} r="5" cx={p.x + p.d - 22} cy="122" style="--d:{-(p.d - 44)}px; animation-delay:{p.delay + 0.6}s" />
    {/each}
    <text class="lbl" x="155" y="196" text-anchor="middle">{m.rank} 0 – 3</text>
    <text class="lbl" x="445" y="196" text-anchor="middle">{m.rank} 4 – 7</text>
    <text class="note" x="300" y="238" text-anchor="middle">{m.legend}</text>
  </svg>
  <ol class="steps">
    {#each m.steps as s, i (i)}<li>{s}</li>{/each}
  </ol>
  <p class="cap">{m.caption}</p>
</div>

<style>
  .mf { margin: 1rem 0; padding: 1rem 1.1rem; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); }
  svg { width: 100%; height: auto; display: block; }
  .node { fill: var(--surface-2); stroke: var(--accent-line); stroke-width: 2; stroke-dasharray: 6 5; }
  .rank { fill: var(--surface); stroke: var(--accent); stroke-width: 2.5; }
  .rank.zero { fill: var(--accent); }
  .rk { font: 700 15px var(--font); fill: var(--text); }
  .zero + .rk { fill: #fff; }
  .mem { fill: var(--gold-soft); stroke: var(--gold); stroke-width: 1.5; }
  .memt { font: 600 10px var(--font); fill: var(--gold-text); }
  .sub { font: 600 12px var(--font); fill: var(--muted); }
  .lbl { font: 500 11.5px var(--font); fill: var(--muted); }
  .note { font: 600 12px var(--font); fill: var(--muted); }
  .link { stroke: var(--border); stroke-width: 3; }
  .link.net { stroke: var(--gold); stroke-dasharray: 4 4; }
  .wire { stroke: var(--gold); stroke-width: 3; }
  .msg { fill: var(--accent); animation: go 1.8s ease-in-out infinite; }
  .msg.net { fill: var(--gold); }
  @keyframes go { 0% { transform: translateX(0); opacity: 0; } 15% { opacity: 1; } 70% { transform: translateX(var(--d)); opacity: 1; } 85%, 100% { transform: translateX(var(--d)); opacity: 0; } }
  .steps { margin: 0.8rem 0 0.3rem; padding-left: 1.3rem; line-height: 1.65; }
  .cap { margin: 0.2rem 0 0; font-size: 0.82rem; color: var(--muted); }
  @media (prefers-reduced-motion: reduce) { .msg { animation: none; opacity: 1; } }
</style>
