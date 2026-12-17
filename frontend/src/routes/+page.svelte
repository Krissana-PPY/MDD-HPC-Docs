<script>
  import Brand from "#lib/Brand.svelte";
  import Diagram from "#lib/Diagram.svelte";
  import ScratchFlow from "#lib/ScratchFlow.svelte";
  import SlurmAnim from "#lib/SlurmAnim.svelte";
  import Icon from "#lib/Icon.svelte";
  import { HOME } from "#lib/home-texts.js";
  import { lang, t } from "#lib/i18n.svelte.js";
  import { site } from "#lib/store.svelte.js";

  const h = $derived(HOME[lang.v]);
</script>

<svelte:head><title>{t("site_title")}</title></svelte:head>

<div class="home">
  <section class="hero">
    <div class="eyebrow">{h.eyebrow}</div>
    <h1><img class="emblem" src="/brand/logo.svg" alt="" width="91" height="72" /><Brand size={52} /></h1>
    <p>{h.lead}</p>
    {#if site.cfg}
      <div class="req-grid">
        <a href={site.cfg.requestAccount} target="_blank" rel="noopener"><Icon name="file" size={22} /><span>{h.req_account}<small>{h.req_account_s}</small></span><Icon name="external" size={16} /></a>
        <a href={site.cfg.requestMore} target="_blank" rel="noopener"><Icon name="disk" size={22} /><span>{h.req_more}<small>{h.req_more_s}</small></span><Icon name="external" size={16} /></a>
      </div>
    {/if}
    <p class="advisor"><Icon name="key" size={16} /> {h.advisor}</p>
  </section>

  <a class="labs-banner" href="/labs"><Icon name="rocket" size={26} /><span><b>{h.labs_h}</b><small>{h.labs_d}</small></span><Icon name="right" size={16} /></a>

  <h2 class="sec first"><Icon name="rocket" size={20} /> {h.steps_h}</h2>
  <ol class="steps">
    {#each h.steps as s, i (s.t)}
      <li class="step">
        <span class="num">{i + 1}</span>
        <b>{s.t}</b>
        <p>{s.d}</p>
        {#if s.cmd}<code class="cmd">{s.cmd}{#if s.cmd.endsWith("@")}{site.cfg?.sshHost ?? "login.example.org"}{/if}</code>{/if}
        {#if s.form}
          {#if site.cfg}<a class="go" href={site.cfg.requestAccount} target="_blank" rel="noopener">{s.link} <Icon name="external" size={14} /></a>{/if}
        {:else}
          <a class="go" href={s.href}>{s.link} <Icon name="right" size={14} /></a>
        {/if}
      </li>
    {/each}
  </ol>

  <h2 class="sec"><Icon name="book" size={20} /> {h.what_h}</h2>
  <p class="what">{@html h.what_p}</p>
  <p class="what">{@html h.what_analogy}</p>
  <div class="grid3">
    {#each h.why as w (w.t)}
      <div class="card"><Icon name={w.icon} size={24} /><b>{w.t}</b><p>{w.d}</p></div>
    {/each}
  </div>

  <h2 class="sec"><Icon name="server" size={20} /> {h.sys_h}</h2>
  <div class="grid3">
    {#each h.sys as s (s.name)}
      <div class="card"><div class="fh"><span class="fi"><Icon name={s.icon} size={20} /></span><span class="role">{s.role}</span></div><b>{s.name}</b><p>{s.d}</p></div>
    {/each}
  </div>
  <p class="more"><a href="/software/installed">{h.sys_more} <Icon name="right" size={14} /></a> <a href="/basics/storage">{h.scratch_more} <Icon name="right" size={14} /></a></p>

  <h2 class="sec"><Icon name="layers" size={20} /> {h.dia_h}</h2>
  <Diagram />

  <h2 class="sec"><Icon name="disk" size={20} /> {h.scratch_h}</h2>
  <p class="what">{h.scratch_lead}</p>
  <ScratchFlow />
  <p class="more"><span>{h.scratch_ask} <a href="/slurm/scratch">{h.scratch_how}</a></span></p>

  <h2 class="sec"><Icon name="rocket" size={20} /> {h.anim_h}</h2>
  <p class="what">{h.anim_lead}</p>
  <SlurmAnim />

  <h2 class="sec"><Icon name="list" size={20} /> {h.part_h}</h2>
  <p class="what">{@html h.part_what}</p>
  <ul class="points">{#each h.part_points as p (p)}<li>{@html p}</li>{/each}</ul>
  <p class="note">{h.part_p}</p>
  <div class="tw"><table>
    <thead><tr>{#each h.part_cols as c (c)}<th>{c}</th>{/each}</tr></thead>
    <tbody>{#each h.parts as p (p[0])}<tr><td><code>{p[0]}</code></td><td>{p[1]}</td><td>{p[2]}</td></tr>{/each}</tbody>
  </table></div>

  <div class="rule">
    <Icon name="help" size={24} />
    <div><b>{h.rule_h}</b><p>{@html h.rule_p}</p></div>
  </div>

  <h2 class="sec"><Icon name="bolt" size={20} /> {h.access_h}</h2>
  {#if site.cfg}
    <div class="grid2">
      <a class="card" href={site.cfg.portal} target="_blank" rel="noopener"><Icon name="laptop" size={26} /><b>{t("portal")}</b><p>{h.access_portal_d}</p><code class="addr">{site.cfg.portal.replace(/^https?:\/\//, "")}</code></a>
      <div class="card"><Icon name="terminal" size={26} /><b>{t("ssh")}</b><p>{h.access_ssh_d}</p><code class="addr">ssh <b>{h.ssh_user}</b>@{site.cfg.sshHost}</code></div>
    </div>
  {/if}

  <h2 class="sec"><Icon name="send" size={20} /> {h.path_h}</h2>
  <div class="grid3">
    {#each h.path as p (p.href)}
      <a class="card" href={p.href}><Icon name={p.icon} size={24} /><b>{p.t}</b><p>{p.d}</p></a>
    {/each}
  </div>

</div>

<style>
  .home { max-width: 1060px; margin: 0 auto; padding: 2rem 2rem 4rem; }
  .hero { background: var(--hero-grad); color: #fff; border-radius: 20px; padding: 2.2rem 2rem 1.6rem; box-shadow: 0 10px 30px rgba(23, 58, 143, 0.25); }
  .eyebrow { font-size: 0.88rem; opacity: 0.9; }
  .hero h1 { display: flex; align-items: center; gap: 1rem; margin: 0.3rem 0 0.4rem; line-height: 1.15; color: #fff; }
  .emblem { height: 84px; width: auto; }
  .hero p { margin: 0; max-width: 46rem; opacity: 0.96; }
  .req-grid { display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr)); margin-top: 1.6rem; }
  .req-grid a { display: flex; align-items: center; gap: 0.8rem; padding: 0.95rem 1.2rem; border-radius: 14px; background: #fff; color: #173a8f; text-decoration: none; font-weight: 700; box-shadow: 0 4px 12px rgba(5, 15, 50, 0.25); }
  .req-grid a:hover { background: #eaf0fb; }
  .req-grid span { flex: 1; line-height: 1.35; }
  .req-grid small { display: block; font-weight: 400; color: #4a5a78; font-size: 0.8rem; }
  .hero .advisor { margin-top: 1.1rem; display: flex; align-items: flex-start; gap: 0.5rem; font-size: 0.9rem; background: rgba(255, 255, 255, 0.14); border-radius: 10px; padding: 0.6rem 0.8rem; }
  .hero .advisor :global(svg) { margin-top: 4px; }

  .sec.first { margin-top: 2rem; }
  .labs-banner { display: flex; align-items: center; gap: 0.9rem; margin: 1.2rem 0 0; padding: 0.9rem 1.1rem; border: 1px solid var(--accent); border-radius: 12px; background: var(--surface); color: var(--accent); text-decoration: none; }
  .labs-banner span { flex: 1; display: flex; flex-direction: column; }
  .labs-banner small { color: var(--muted, inherit); font-size: 0.85rem; }
  .labs-banner:hover { background: var(--accent); color: #fff; }
  .labs-banner:hover small { color: #fff; }
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); }
  .step { display: flex; flex-direction: column; gap: 0.45rem; padding: 1.2rem; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow); }
  .step .num { width: 2rem; height: 2rem; border-radius: 50%; background: var(--accent); color: #fff; display: grid; place-items: center; font-weight: 800; }
  .step b { font-size: 1.05rem; }
  .step p { margin: 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; flex: 1; }
  .step .cmd { font-family: var(--mono); font-size: 0.85rem; background: #172033; color: #e6edf7; padding: 0.45rem 0.7rem; border-radius: 8px; overflow-x: auto; white-space: nowrap; }
  .step .go { display: inline-flex; align-items: center; gap: 0.3rem; font-weight: 700; text-decoration: none; color: var(--accent); }
  .step .go:hover { text-decoration: underline; }
  .sec { display: flex; align-items: center; gap: 0.6rem; font-size: 1.25rem; margin: 2.8rem 0 1rem; }
  .sec :global(svg) { color: var(--accent); }
  .what { max-width: 52rem; margin: 0.6rem 0; }
  .grid2 { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .grid3 { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); margin-top: 1rem; }
  .card { display: flex; flex-direction: column; gap: 0.35rem; padding: 1.2rem; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); color: var(--text); text-decoration: none; box-shadow: var(--shadow); }
  .card :global(svg) { color: var(--accent); }
  a.card:hover { border-color: var(--accent); transform: translateY(-2px); transition: transform 0.12s; }
  .card b { font-size: 1.02rem; }
  .card p { margin: 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; flex: 1; }
  .card code { font-family: var(--mono); font-size: 0.82rem; color: var(--accent); font-weight: 700; word-break: break-all; }
  .card code b { font-weight: 800; color: var(--text); }
  .card code.addr { background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; padding: 0.4rem 0.6rem; }
  .fh { display: flex; align-items: center; gap: 0.6rem; }
  .fi { background: var(--accent-soft); border-radius: 10px; padding: 7px; display: grid; }
  .role { font-size: 0.8rem; color: var(--muted); }
  .more { margin: 0.8rem 0 0; display: flex; gap: 1.6rem; flex-wrap: wrap; }
  .points { max-width: 52rem; margin: 0.4rem 0 1rem; padding-left: 1.3rem; line-height: 1.7; }
  .points :global(code) { font-family: var(--mono); background: var(--inline-bg); color: var(--inline-text); padding: 0.1em 0.4em; border-radius: 6px; font-size: 0.88em; }
  .more a { display: inline-flex; align-items: center; gap: 0.3rem; }


  .note { color: var(--muted); margin: 0 0 0.8rem; }
  .tw { overflow-x: auto; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); }
  table { border-collapse: collapse; width: 100%; }
  th { text-align: left; background: var(--surface-2); }
  th, td { padding: 0.7rem 1rem; border-bottom: 1px solid var(--border); }
  tr:last-child td { border-bottom: 0; }
  code { font-family: var(--mono); background: var(--inline-bg); color: var(--inline-text); padding: 0.1em 0.45em; border-radius: 6px; font-size: 0.9em; }
  .rule :global(code) { font-family: var(--mono); background: var(--surface); color: var(--gold-text); padding: 0.1em 0.45em; border-radius: 6px; font-size: 0.9em; }

  .rule { display: flex; gap: 1rem; align-items: flex-start; margin-top: 2.4rem; padding: 1.1rem 1.3rem; border-radius: 14px; background: var(--gold-soft); border: 1px solid var(--gold); }
  .rule :global(svg) { color: var(--gold-text); margin-top: 3px; flex: none; }
  .rule b { color: var(--gold-text); }
  .rule p { margin: 0.2rem 0 0; }

  @media (max-width: 640px) { .home { padding: 1rem 1rem 3rem; } .hero { padding: 1.4rem 1.2rem; } .hero h1 :global(.wm) { font-size: 40px !important; } .emblem { height: 60px; } }
</style>
