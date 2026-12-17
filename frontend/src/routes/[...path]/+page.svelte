<script>
  import { mount, unmount, tick, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Builder from "#lib/Builder.svelte";
  import JobFlow from "#lib/JobFlow.svelte";
  import ScratchFlow from "#lib/ScratchFlow.svelte";
  import JobStates from "#lib/JobStates.svelte";
  import ArrayFlow from "#lib/ArrayFlow.svelte";
  import MpiFlow from "#lib/MpiFlow.svelte";
  import Icon from "#lib/Icon.svelte";
  import { commandsOnly } from "#lib/clean.js";
  import { lang, t } from "#lib/i18n.svelte.js";
  import { getJson } from "#lib/store.svelte.js";

  let data = $state(null);
  let missing = $state(false);
  let failed = $state(false);
  let activeId = $state("");

  const slug = $derived(page.params.path ?? "");

  // load again when the address or the language changes
  $effect(() => {
    const s = slug, l = lang.v;
    untrack(() => load(s, l)); // load() reads and writes `data`: it must not become a dependency of this effect
  });

  async function load(s, l) {
    const keep = data && data.slug === s; // same page, other language: stay where the reader is
    if (!keep) data = null;
    missing = failed = false;
    try {
      const d = await getJson(`/api/page?lang=${l}&slug=` + encodeURIComponent(s));
      if (s !== slug || l !== lang.v) return; // a newer navigation won
      data = d;
      await tick();
      if (keep) return;
      const h = decodeURIComponent(location.hash.slice(1));
      if (h) document.getElementById(h)?.scrollIntoView();
      else scrollTo(0, 0);
    } catch (e) {
      if (e.status === 404 || e.status === 400) missing = true;
      else failed = true;
    }
  }

  // Runs on the rendered Markdown: copy buttons, links that stay inside the app, the job-script builder, the "you are here" heading.
  function enhance(node) {
    const widgets = [];
    node.querySelectorAll('[data-widget="builder"]').forEach((el) => widgets.push(mount(Builder, { target: el })));
    node.querySelectorAll('[data-widget="jobflow"]').forEach((el) => widgets.push(mount(JobFlow, { target: el })));
    node.querySelectorAll('[data-widget="scratchflow"]').forEach((el) => widgets.push(mount(ScratchFlow, { target: el })));
    node.querySelectorAll('[data-widget="jobstates"]').forEach((el) => widgets.push(mount(JobStates, { target: el })));
    node.querySelectorAll('[data-widget="arrayflow"]').forEach((el) => widgets.push(mount(ArrayFlow, { target: el })));
    node.querySelectorAll('[data-widget="mpiflow"]').forEach((el) => widgets.push(mount(MpiFlow, { target: el })));
    const onClick = async (e) => {
      const btn = e.target.closest?.("button.copy");
      if (btn) {
        const label = btn.dataset.label;
        try {
          const text = btn.closest(".code").querySelector("code").innerText;
          await navigator.clipboard.writeText(btn.dataset.clean ? commandsOnly(text) : text);
          btn.textContent = lang.v === "en" ? "Copied" : "คัดลอกแล้ว";
          btn.classList.add("done");
        } catch {
          btn.textContent = lang.v === "en" ? "Cannot copy" : "คัดลอกไม่ได้";
        }
        setTimeout(() => ((btn.textContent = label), btn.classList.remove("done")), 1800);
        return;
      }
      const a = e.target.closest?.("a[href]");
      if (a && a.origin === location.origin && !a.target && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        goto(a.pathname + a.hash);
      }
    };
    node.addEventListener("click", onClick);
    const heads = [...node.querySelectorAll("h2[id], h3[id]")];
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) activeId = en.target.id;
    }, { rootMargin: "-70px 0px -70% 0px" });
    heads.forEach((h) => io.observe(h));
    return {
      destroy() {
        node.removeEventListener("click", onClick);
        io.disconnect();
        widgets.forEach((w) => unmount(w));
      },
    };
  }
</script>

<svelte:head><title>{data ? `${data.title} · KKU HPC` : t("site_title")}</title></svelte:head>

<div class="wrap">
  {#if data}
    <article>
      <div class="crumb"><a href="/">{t("home")}</a><Icon name="chevron" size={14} /><span>{data.group}</span></div>
      <h1>{data.title}</h1>
      {#if data.description}<p class="lead">{data.description}</p>{/if}
      {#key data.slug + lang.v}
        <div class="prose" use:enhance>{@html data.html}</div>
      {/key}
      <nav class="pn" aria-label={t("prevnext")}>
        {#if data.prev}<a class="prev" href={"/" + data.prev.slug}><small>{t("prev")}</small><span><Icon name="left" size={16} /> {data.prev.title}</span></a>{:else}<span></span>{/if}
        {#if data.next}<a class="next" href={"/" + data.next.slug}><small>{t("next")}</small><span>{data.next.title} <Icon name="right" size={16} /></span></a>{/if}
      </nav>
    </article>
    {#if data.toc.length > 0}
      <aside class="toc" aria-label={t("on_page")}>
        <div class="toc-title">{t("on_page")}</div>
        {#each data.toc as h (h.id)}
          <a href={"#" + h.id} class:sub={h.depth === 3} class:on={activeId === h.id} onclick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView(); history.replaceState(null, "", "#" + h.id); activeId = h.id; }}>{h.text}</a>
        {/each}
      </aside>
    {/if}
  {:else if missing}
    <div class="state"><h1>{t("notfound_h")}</h1><p>{t("notfound_p")}</p><a href="/">{t("back_home")}</a></div>
  {:else if failed}
    <div class="state"><h1>{t("failed_h")}</h1><p>{t("failed_p")}</p></div>
  {:else}
    <div class="state muted">{t("loading")}</div>
  {/if}
</div>

<style>
  .wrap { display: flex; gap: 2.5rem; max-width: 1180px; margin: 0 auto; padding: 2rem 2rem 4rem; }
  article { flex: 1; min-width: 0; max-width: 820px; }
  .crumb { display: flex; align-items: center; gap: 0.3rem; font-size: 0.85rem; color: var(--muted); }
  .crumb a { color: var(--muted); }
  h1 { font-size: 2.1rem; line-height: 1.35; margin: 0.4rem 0 0.4rem; }
  .lead { color: var(--muted); font-size: 1.05rem; margin: 0 0 1.4rem; padding-bottom: 1.2rem; border-bottom: 1px solid var(--border); }

  .pn { display: flex; gap: 1rem; margin-top: 3rem; }
  .pn a { flex: 1; display: flex; flex-direction: column; gap: 0.15rem; padding: 0.9rem 1.1rem; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); text-decoration: none; color: var(--text); box-shadow: var(--shadow); }
  .pn a:hover { border-color: var(--accent); }
  .pn small { color: var(--muted); font-size: 0.78rem; }
  .pn a span { font-weight: 600; display: flex; align-items: center; gap: 0.4rem; }
  .next { text-align: right; }
  .next span { justify-content: flex-end; }

  .toc { width: 220px; flex: none; position: sticky; top: 84px; align-self: flex-start; max-height: calc(100vh - 100px); overflow-y: auto; font-size: 0.85rem; border-left: 2px solid var(--border); padding-left: 0.9rem; }
  .toc-title { font-weight: 700; margin-bottom: 0.5rem; }
  .toc a { display: block; padding: 0.22rem 0; color: var(--muted); text-decoration: none; line-height: 1.45; }
  .toc a.sub { padding-left: 0.9rem; }
  .toc a:hover, .toc a.on { color: var(--accent); }
  .toc a.on { font-weight: 600; }

  .state { padding: 4rem 1rem; text-align: center; margin: 0 auto; }
  .muted { color: var(--muted); }

  @media (max-width: 1279px) { .toc { display: none; } }
  @media (max-width: 640px) { .wrap { padding: 1.2rem 1rem 3rem; } h1 { font-size: 1.6rem; } .pn { flex-direction: column; } }
</style>
