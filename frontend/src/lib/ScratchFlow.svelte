<script>
  import { HOME } from "#lib/home-texts.js";
  import { lang } from "#lib/i18n.svelte.js";

  const s = $derived(HOME[lang.v].scratchflow);
  // staggered start of the small dots that stand for many small reads and writes
  const slow = [0, 0.5, 1, 1.5, 2, 2.5];
  const fast = [0, 0.12, 0.24, 0.36, 0.48, 0.6];
</script>

<!-- /scratch compared with working directly on /home: an animated diagram. Conceptual only, it shows no measured speeds. -->
<div class="sf" role="img" aria-label={s.title}>
  {#each [s.without, s.with] as lane, li (li)}
    <section class="lane" class:good={li === 1}>
      <h4>{lane.t}</h4>
      <svg viewBox="0 0 600 150" aria-hidden="true">
        {#if li === 0}
          <!-- without /scratch: every read and write travels all the way to /home -->
          <rect class="box" x="20" y="45" width="100" height="60" rx="10" />
          <text class="lbl" x="70" y="80" text-anchor="middle">{s.job}</text>
          <rect class="box store" x="490" y="45" width="100" height="60" rx="10" />
          <text class="lbl" x="540" y="73" text-anchor="middle">/home</text>
          <text class="sub" x="540" y="92" text-anchor="middle">{s.normal}</text>
          <line class="wire" x1="120" y1="75" x2="490" y2="75" />
          <text class="note" x="305" y="40" text-anchor="middle">{s.many}</text>
          {#each slow as d, i (i)}
            <circle class="dot slow" r="5" cx="125" cy="75" style="animation-delay:{d}s" />
          {/each}
        {:else}
          <!-- with /scratch: copy in once, work on the local SSD, copy out once -->
          <rect class="box store" x="10" y="45" width="90" height="60" rx="10" />
          <text class="lbl" x="55" y="80" text-anchor="middle">/home</text>
          <rect class="node" x="175" y="22" width="300" height="106" rx="14" />
          <text class="sub" x="325" y="40" text-anchor="middle">{s.node}</text>
          <rect class="box" x="190" y="55" width="90" height="56" rx="10" />
          <text class="lbl" x="235" y="88" text-anchor="middle">{s.job}</text>
          <rect class="box ssd" x="370" y="55" width="90" height="56" rx="10" />
          <text class="lbl" x="415" y="80" text-anchor="middle">/scratch</text>
          <text class="sub" x="415" y="98" text-anchor="middle">SSD</text>
          <line class="wire" x1="100" y1="83" x2="175" y2="83" />
          <line class="wire short" x1="280" y1="83" x2="370" y2="83" />
          <g class="burst">
            {#each fast as d, i (i)}
              <circle class="dot quick" r="5" cx="285" cy="83" style="animation-delay:{d}s" />
            {/each}
          </g>
          <rect class="blk in" x="102" y="74" width="18" height="18" rx="4" />
          <rect class="blk out" x="455" y="74" width="18" height="18" rx="4" />
          <text class="note" x="135" y="140" text-anchor="middle">{s.copy_in}</text>
          <text class="note" x="500" y="140" text-anchor="middle">{s.copy_out}</text>
          <text class="note hi" x="325" y="146" text-anchor="middle">{s.fast}</text>
        {/if}
      </svg>
      <p>{lane.d}</p>
    </section>
  {/each}
  <p class="cap">{s.caption}</p>
</div>

<style>
  .sf { margin: 1rem 0; padding: 1rem 1.1rem; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); }
  .lane { padding: 0.7rem 0.9rem 0.4rem; border-radius: 12px; background: var(--surface-2); border: 1.5px solid var(--border); margin-bottom: 0.8rem; }
  .lane.good { border-color: var(--accent); background: var(--accent-soft); }
  h4 { margin: 0 0 0.2rem; font-size: 1rem; color: var(--text); }
  .lane p { margin: 0.2rem 0 0.4rem; color: var(--muted); font-size: 0.92rem; }
  svg { width: 100%; height: auto; display: block; }
  .box { fill: var(--surface); stroke: var(--border); stroke-width: 2; }
  .box.store { fill: var(--gold-soft); stroke: var(--gold); }
  .box.ssd { fill: var(--accent); stroke: var(--accent-strong); }
  .ssd + .lbl, .ssd + .lbl + .sub { fill: #fff; }
  .node { fill: none; stroke: var(--accent-line); stroke-width: 2; stroke-dasharray: 6 5; }
  .lbl { font: 700 15px var(--font); fill: var(--text); }
  .sub { font: 500 11px var(--font); fill: var(--muted); }
  .note { font: 600 11.5px var(--font); fill: var(--muted); }
  .note.hi { fill: var(--accent); font-size: 12.5px; }
  .wire { stroke: var(--border); stroke-width: 3; stroke-dasharray: 3 5; }
  .wire.short { stroke: var(--accent); stroke-dasharray: none; }
  .dot { transform-box: fill-box; }
  .dot.slow { fill: var(--gold); animation: slow 3.2s linear infinite alternate; }
  .dot.quick { fill: var(--accent); animation: quick 0.55s linear infinite alternate; }
  .burst { animation: show 9s linear infinite; }
  .blk { fill: var(--gold); stroke: var(--gold-text); opacity: 0; }
  .blk.in { animation: copyin 9s ease-in-out infinite; }
  .blk.out { animation: copyout 9s ease-in-out infinite; }
  .cap { margin: 0.2rem 0 0; font-size: 0.82rem; color: var(--muted); }
  @keyframes slow { from { transform: translateX(0); } to { transform: translateX(360px); } }
  @keyframes quick { from { transform: translateX(0); } to { transform: translateX(80px); } }
  @keyframes show { 0%, 20% { opacity: 0; } 24%, 76% { opacity: 1; } 80%, 100% { opacity: 0; } }
  @keyframes copyin { 0% { opacity: 0; transform: translateX(0); } 2% { opacity: 1; } 18% { opacity: 1; transform: translateX(268px); } 21%, 100% { opacity: 0; transform: translateX(268px); } }
  @keyframes copyout { 0%, 79% { opacity: 0; transform: translateX(0); } 81% { opacity: 1; } 97% { opacity: 1; transform: translateX(-362px); } 99%, 100% { opacity: 0; transform: translateX(-362px); } }
  @media (prefers-reduced-motion: reduce) {
    .dot.slow, .dot.quick, .blk, .burst { animation: none; }
    .dot.slow:nth-child(n+5), .dot.quick:nth-child(n+3) { display: none; }
    .burst { opacity: 1; }
    .dot.slow { transform: translateX(120px); }
    .dot.slow:nth-of-type(2) { transform: translateX(240px); }
  }
</style>
