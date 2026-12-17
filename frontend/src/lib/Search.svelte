<script>
  import { goto } from "$app/navigation";
  import Icon from "#lib/Icon.svelte";
  import { lang, t } from "#lib/i18n.svelte.js";
  import { getJson, ui } from "#lib/store.svelte.js";

  let q = $state("");
  let hits = $state([]);
  let sel = $state(0);
  let input = $state();
  let timer;

  $effect(() => {
    if (ui.search) queueMicrotask(() => input?.focus());
    else {
      q = "";
      hits = [];
    }
  });

  function onInput() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (!q.trim()) {
        hits = [];
        return;
      }
      try {
        hits = await getJson(`/api/search?lang=${lang.v}&q=` + encodeURIComponent(q.trim()));
        sel = 0;
      } catch {
        hits = [];
      }
    }, 150);
  }

  function open(h) {
    ui.search = false;
    goto("/" + h.slug);
  }

  function key(e) {
    if (e.key === "Escape") ui.search = false;
    else if (e.key === "ArrowDown") (e.preventDefault(), (sel = Math.min(sel + 1, hits.length - 1)));
    else if (e.key === "ArrowUp") (e.preventDefault(), (sel = Math.max(sel - 1, 0)));
    else if (e.key === "Enter" && hits[sel]) open(hits[sel]);
  }
</script>

{#if ui.search}
  <div class="overlay" role="presentation" onmousedown={(e) => e.target === e.currentTarget && (ui.search = false)}>
    <div class="box" role="dialog" aria-modal="true" aria-label={t("search")}>
      <div class="field">
        <Icon name="search" size={20} />
        <input bind:this={input} bind:value={q} oninput={onInput} onkeydown={key} placeholder={t("search_ph")} aria-label={t("search_label")} />
        <button class="esc" onclick={() => (ui.search = false)}>Esc</button>
      </div>
      <ul>
        {#each hits as h, i (h.slug)}
          <li><button class:on={i === sel} onmouseenter={() => (sel = i)} onclick={() => open(h)}><b>{h.title}</b><span>{h.snippet}</span></button></li>
        {/each}
        {#if q.trim() && hits.length === 0}<li class="none">{t("search_none")} "{q}"</li>{/if}
        {#if !q.trim()}<li class="none">{t("search_hint")}</li>{/if}
      </ul>
    </div>
  </div>
{/if}

<style>
  .overlay { position: fixed; inset: 0; z-index: 90; background: rgba(10, 16, 28, 0.55); display: flex; justify-content: center; align-items: flex-start; padding: 12vh 1rem 1rem; }
  .box { width: min(640px, 100%); background: var(--surface); border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35); overflow: hidden; border: 1px solid var(--border); }
  .field { display: flex; align-items: center; gap: 0.7rem; padding: 0.9rem 1rem; border-bottom: 1px solid var(--border); color: var(--muted); }
  input { flex: 1; border: 0; background: none; color: var(--text); font: inherit; font-size: 1.05rem; outline: none; }
  .esc { font-family: var(--mono); font-size: 0.7rem; background: var(--surface-2); color: var(--muted); border: 0; border-radius: 6px; padding: 0.2rem 0.5rem; cursor: pointer; }
  ul { list-style: none; margin: 0; padding: 0.4rem; max-height: 55vh; overflow-y: auto; }
  li button { width: 100%; text-align: left; background: none; border: 0; border-radius: 10px; padding: 0.6rem 0.8rem; cursor: pointer; color: var(--text); display: flex; flex-direction: column; gap: 0.15rem; }
  li button.on { background: var(--accent-soft); }
  li b { font-size: 0.95rem; }
  li span { font-size: 0.82rem; color: var(--muted); line-height: 1.5; }
  .none { padding: 1rem; color: var(--muted); text-align: center; }
</style>
