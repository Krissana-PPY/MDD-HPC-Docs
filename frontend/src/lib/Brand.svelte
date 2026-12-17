<script>
  // The name set like the portal's logo: heavy italic, "KKU" in the surrounding text colour, "HPC" in the brand orange.
  let { size = 20 } = $props();
</script>

<span class="wm" style="font-size:{size}px">KKU<span class="hpc">HPC</span></span>

<style>
  .wm { font-weight: 800; font-style: italic; line-height: 1.1; letter-spacing: 0.01em; white-space: nowrap; }
  .hpc { color: #fe8200; margin-left: 0.24em; }
</style>
