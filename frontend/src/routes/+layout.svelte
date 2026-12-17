<script>
  import "../app.css";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { afterNavigate } from "$app/navigation";
  import Brand from "#lib/Brand.svelte";
  import Icon from "#lib/Icon.svelte";
  import Search from "#lib/Search.svelte";
  import { HOME } from "#lib/home-texts.js";
  import { initLang, lang, setLang, t } from "#lib/i18n.svelte.js";
  import { initTheme, loadSite, site, toggleTheme, ui } from "#lib/store.svelte.js";

  let { children } = $props();
  let opened = $state({}); // groups the reader unfolded (all start folded)

  const AI = "ai/prompt"; // AI prompt and labs are plain links in the side menu, not folding groups
  const LABS = "labs";
  const itemOf = (slug) => site.nav.flatMap((g) => g.items).find((it) => it.slug === slug);
  const aiItem = $derived(itemOf(AI));
  const labsItem = $derived(itemOf(LABS));
  const helpGroup = $derived(site.nav.find((g) => g.items.some((it) => it.slug === "help/troubleshooting"))); // always open, right under the labs link
  const groups = $derived(site.nav.filter((g) => g !== helpGroup && !g.items.some((it) => it.slug === AI || it.slug === LABS)));

  const active = $derived(page.url.pathname.replace(/^\//, "").replace(/\/$/, ""));

  onMount(() => {
    initTheme();
    initLang();
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.search = true;
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  // the menu is per language: load it again when the language changes
  $effect(() => {
    loadSite(lang.v);
  });

  afterNavigate(() => {
    ui.drawer = false;
  });
</script>

<a class="skip" href="#main">{t("skip")}</a>

<header class="top">
  <button class="icon-btn menu" aria-label={t("menu")} onclick={() => (ui.drawer = !ui.drawer)}><Icon name={ui.drawer ? "x" : "menu"} size={22} /></button>
  <a class="brand" href="/">
    <img class="emblem" src="/brand/logo.svg" alt="" width="50" height="40" />
    <Brand size={24} />
    <small class="brand-sub">{t("brand_sub")}</small>
  </a>
  <span class="grow"></span>
  <button class="search-btn" onclick={() => (ui.search = true)} aria-label={t("search")}>
    <Icon name="search" size={16} /><span class="hide-sm">{t("search")}</span><kbd class="hide-sm">Ctrl K</kbd>
  </button>
  <div class="seg" role="group" aria-label={t("language")}>
    <button aria-pressed={lang.v === "th"} onclick={() => setLang("th")}>ไทย</button>
    <button aria-pressed={lang.v === "en"} onclick={() => setLang("en")}>EN</button>
  </div>
  <button class="icon-btn" aria-label={ui.theme === "dark" ? t("theme_light") : t("theme_dark")} onclick={toggleTheme}><Icon name={ui.theme === "dark" ? "sun" : "moon"} size={20} /></button>
</header>

<div class="shell">
  {#if ui.drawer}<button class="backdrop" aria-label={t("close_menu")} onclick={() => (ui.drawer = false)}></button>{/if}
  <aside class="side" class:open={ui.drawer} aria-label={t("menu")}>
    {#if site.cfg}
      <div class="label">{t("req_label")}</div>
      <a class="req" href={site.cfg.requestAccount} target="_blank" rel="noopener"><Icon name="file" /><span><b>{t("req_account")}</b></span><Icon name="external" size={14} /></a>
      <a class="req" href={site.cfg.requestMore} target="_blank" rel="noopener"><Icon name="disk" /><span><b>{t("req_more")}</b></span><Icon name="external" size={14} /></a>
      <p class="advisor">{HOME[lang.v].advisor}</p>
      {#if aiItem}<a class="req ai" href={"/" + AI} class:on={active === AI}><Icon name="wand" /><span><b>{aiItem.title}</b></span></a>{/if}

      <div class="label">{t("access_label")}</div>
      <a class="chip-link" href={site.cfg.portal} target="_blank" rel="noopener"><Icon name="laptop" /><span>{t("portal")}<small>{site.cfg.portal.replace(/^https?:\/\//, "")}</small></span></a>
      <div class="chip-link"><Icon name="terminal" /><span>{t("ssh")}<small>{site.cfg.sshHost}</small></span></div>
    {/if}

    <nav>
      {#each groups as g (g.icon + g.label)}
        <div class="group">
          <button class="group-head" aria-expanded={!!opened[g.icon + g.label]} onclick={() => (opened[g.icon + g.label] = !opened[g.icon + g.label])}>
            <Icon name={g.icon} /><span>{g.label}</span><span class="caret" class:fold={!opened[g.icon + g.label]}><Icon name="chevron" size={14} /></span>
          </button>
          {#if opened[g.icon + g.label]}
            <ul>
              {#each g.items as it (it.slug)}
                <li>
                  <a href={"/" + it.slug} class:on={active === it.slug} aria-current={active === it.slug ? "page" : undefined}>{it.title}</a>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/each}
      {#if site.failed}<p class="err">{t("menu_failed")}</p>{/if}
      <div class="bottom">
      {#if labsItem}<a class="req lab" href={"/" + LABS} class:on={active === LABS}><Icon name="rocket" /><span><b>{labsItem.title}</b></span></a>{/if}
      {#if helpGroup}
        <div class="group pinned" aria-label={helpGroup.label}>
          <div class="group-head"><Icon name={helpGroup.icon} /><span>{helpGroup.label}</span></div>
          <ul>
            {#each helpGroup.items as it (it.slug)}
              <li><a href={"/" + it.slug} class:on={active === it.slug} aria-current={active === it.slug ? "page" : undefined}>{it.title}</a></li>
            {/each}
          </ul>
        </div>
      {/if}
      </div>
    </nav>
  </aside>

  <main id="main">{@render children()}</main>
</div>

<Search />

<style>
  .skip { position: absolute; left: -999px; top: 0; background: var(--accent); color: #fff; padding: 0.5rem 1rem; z-index: 100; }
  .skip:focus { left: 8px; top: 8px; }

  .top { position: sticky; top: 0; z-index: 40; height: 60px; display: flex; align-items: center; gap: 0.6rem; padding: 0 1rem; background: var(--surface); color: var(--text); border-bottom: 1px solid var(--border); box-shadow: 0 1px 8px rgba(22, 32, 46, 0.05); }
  .brand { display: flex; align-items: center; gap: 0.7rem; color: var(--text); text-decoration: none; }
  .emblem { height: 42px; width: auto; }
  .brand-sub { font-size: 0.78rem; color: var(--muted); }
  .grow { flex: 1; }
  .icon-btn { background: var(--surface); border: 1px solid var(--border); color: var(--text); width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; cursor: pointer; }
  .icon-btn:hover { background: var(--surface-2); }
  .menu { display: none; }
  .search-btn { display: flex; align-items: center; gap: 0.5rem; background: var(--surface-2); color: var(--muted); border: 1px solid var(--border); border-radius: 10px; padding: 0.45rem 0.8rem; cursor: pointer; min-width: 14rem; height: 40px; }
  .search-btn:hover { border-color: var(--accent-line); color: var(--text); }
  .search-btn span { flex: 1; text-align: left; }
  kbd { font-family: var(--mono); font-size: 0.7rem; background: var(--surface); border: 1px solid var(--border); padding: 0.05rem 0.4rem; border-radius: 5px; }

  .seg { display: inline-flex; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; height: 40px; background: var(--surface); }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 0 0.85rem; cursor: pointer; font-size: 0.85rem; font-weight: 500; }
  .seg button + button { border-left: 1px solid var(--border); }
  .seg button[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent); font-weight: 700; }

  .shell { display: flex; align-items: flex-start; }
  .side { position: sticky; top: 60px; height: calc(100vh - 60px); width: var(--sidebar-w); flex: none; overflow-y: auto; background: var(--surface); border-right: 1px solid var(--border); padding: 1rem 0.9rem 2rem; }
  main { flex: 1; min-width: 0; }

  .label { font-size: 0.72rem; letter-spacing: 0.04em; color: var(--muted); margin: 0.9rem 0.3rem 0.4rem; }
  .req { display: flex; align-items: center; gap: 0.6rem; margin: 0.4rem 0; padding: 0.6rem 0.8rem; border-radius: 10px; background: var(--accent); color: #fff; text-decoration: none; font-size: 0.9rem; box-shadow: var(--shadow); }
  .req span { flex: 1; line-height: 1.3; }
  .req:hover { background: var(--accent-strong); }
  .req.ai, .req.lab { background: var(--surface); color: var(--accent); border: 1px solid var(--accent); box-shadow: none; }
  .req.ai:hover, .req.ai.on, .req.lab:hover, .req.lab.on { background: var(--accent); color: #fff; }
  :root[data-theme="dark"] .req:hover { background: #3a66cc; }
  .advisor { margin: 0.5rem 0.3rem 0; font-size: 0.78rem; line-height: 1.55; color: var(--gold-text); background: var(--gold-soft); border-radius: 8px; padding: 0.5rem 0.65rem; }
  .chip-link { display: flex; align-items: center; gap: 0.6rem; margin: 0.4rem 0; padding: 0.5rem 0.8rem; border-radius: 10px; border: 1px solid var(--border); background: var(--surface-2); color: var(--text); text-decoration: none; font-size: 0.88rem; line-height: 1.3; }
  a.chip-link:hover { border-color: var(--accent-line); }
  .chip-link small { display: block; font-family: var(--mono); font-size: 0.7rem; color: var(--accent); font-weight: 600; }

  nav { margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 0.6rem; }
  .group { margin: 0.2rem 0; }
  .group-head { width: 100%; display: flex; align-items: center; gap: 0.6rem; background: none; border: 0; padding: 0.55rem 0.6rem; border-radius: 8px; color: var(--text); font-weight: 600; font-size: 0.92rem; cursor: pointer; text-align: left; }
  .bottom { margin-top: 0.8rem; padding-top: 0.7rem; border-top: 1px solid var(--border); }
  .pinned .group-head { cursor: default; }
  .group-head:hover { background: var(--surface-2); }
  .group-head span:nth-child(2) { flex: 1; }
  .caret { transition: transform 0.15s; transform: rotate(90deg); color: var(--muted); display: grid; }
  .caret.fold { transform: rotate(0); }
  ul { list-style: none; margin: 0 0 0.3rem 1.2rem; padding: 0 0 0 0.6rem; border-left: 2px solid var(--border); }
  li a { display: block; padding: 0.38rem 0.7rem; margin: 1px 0; border-radius: 8px; color: var(--muted); text-decoration: none; font-size: 0.88rem; line-height: 1.45; }
  li a:hover { background: var(--surface-2); color: var(--text); }
  li a.on { background: var(--accent-soft); color: var(--accent); font-weight: 600; box-shadow: inset 3px 0 0 var(--accent); }
  .err { color: var(--danger); font-size: 0.85rem; }

  .backdrop { display: none; }

  @media (max-width: 1023px) {
    .menu { display: grid; }
    .hide-sm, .brand-sub { display: none; }
    .search-btn { min-width: 0; padding: 0.5rem 0.65rem; }
    .side { position: fixed; z-index: 50; top: 60px; left: 0; bottom: 0; height: auto; transform: translateX(-102%); transition: transform 0.2s; box-shadow: 4px 0 24px rgba(0, 0, 0, 0.2); max-width: 86vw; }
    .side.open { transform: none; }
    .backdrop { display: block; position: fixed; inset: 60px 0 0 0; z-index: 45; background: rgba(10, 16, 28, 0.5); border: 0; }
  }
  /* very small phones (320 px wide): a tighter header so that every control stays on screen */
  @media (max-width: 400px) {
    .top { padding: 0 0.5rem; gap: 0.3rem; }
    .brand { gap: 0.4rem; }
    .emblem { height: 30px; }
    .brand :global(.wm) { font-size: 18px !important; }
    .icon-btn { width: 36px; height: 36px; }
    .search-btn { height: 36px; padding: 0.4rem 0.5rem; }
    .seg { height: 36px; }
    .seg button { padding: 0 0.5rem; font-size: 0.8rem; }
  }
  @media (max-width: 340px) {
    .emblem { display: none; }
  }
</style>
