<script>
  import { buildScript, checkScript } from "#lib/builder.js";
  import { lang, t } from "#lib/i18n.svelte.js";

  let f = $state({ name: "my-first-job", part: "short", cpu: 1, mem: 2, time: "00:10", gpu: 0, cmd: "python3 my_script.py" });
  let copied = $state("");
  const out = $derived(buildScript(f, lang.v));
  const warns = $derived(checkScript(f, lang.v));

  async function copy() {
    try {
      await navigator.clipboard.writeText(out);
      copied = t("b_copied");
    } catch {
      copied = t("b_copyfail");
    }
    setTimeout(() => (copied = ""), 2000);
  }
</script>

<div class="builder">
  <div class="fields">
    <label>{t("b_name")}<input bind:value={f.name} /></label>
    <label>{t("b_part")}
      <select bind:value={f.part}>
        <option value="short">{t("b_short")}</option>
        <option value="cpu">{t("b_cpu")}</option>
        <option value="gpu">{t("b_gpu")}</option>
      </select>
    </label>
    <label>{t("b_cores")}<input type="number" min="1" max="128" bind:value={f.cpu} /></label>
    <label>{t("b_mem")}<input type="number" min="1" max="500" bind:value={f.mem} /></label>
    <label>{t("b_time")}<input bind:value={f.time} placeholder="02:00" /></label>
    <label>{t("b_ngpu")}<input type="number" min="0" max="2" bind:value={f.gpu} /></label>
    <label>{t("b_cmd")}<input bind:value={f.cmd} /></label>
  </div>
  <div>{#each warns as w (w)}<div class="warn">{w}</div>{/each}</div>
  <div class="code"><div class="code-head"><span>bash</span></div><pre><code>{out}</code></pre></div>
  <button type="button" class="primary" onclick={copy}>{copied || t("b_copy")}</button>
</div>
