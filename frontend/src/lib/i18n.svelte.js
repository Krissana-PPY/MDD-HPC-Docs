// Interface texts in Thai (default) and English. The Markdown pages come from the backend per language (?lang=); the words of the
// frame around them (menu, buttons, home page) are here. Adding a word means adding it to BOTH tables (tests/i18n.test.js checks they match).
export const lang = $state({ v: "th" });

export const T = {
  th: {
    skip: "ข้ามไปเนื้อหา",
    brand_sub: "คู่มือการใช้งาน · มหาวิทยาลัยขอนแก่น",
    menu: "เมนู",
    close_menu: "ปิดเมนู",
    search: "ค้นหาในคู่มือ",
    search_ph: "ค้นหา เช่น โควตา, sbatch, GPU",
    search_none: "ไม่พบ",
    search_hint: "พิมพ์คำที่ต้องการหา ค้นได้ทั้งหัวข้อและเนื้อหา",
    search_label: "คำค้น",
    theme_dark: "โหมดมืด",
    theme_light: "โหมดสว่าง",
    language: "ภาษา",
    req_label: "ลิงก์ขอบริการ",
    req_account: "ขอใช้บริการ HPC Server",
    req_more: "ขอเพิ่มพื้นที่ / โปรแกรม",
    access_label: "เข้าใช้งานระบบ",
    portal: "พอร์ทัลเว็บ",
    ssh: "SSH (เทอร์มินัล)",
    menu_failed: "โหลดเมนูไม่ได้ ลองรีเฟรชหน้า",
    home: "หน้าแรก",
    prev: "ก่อนหน้า",
    next: "ถัดไป",
    prevnext: "หน้าก่อนหน้าและถัดไป",
    on_page: "ในหน้านี้",
    loading: "กำลังโหลด…",
    notfound_h: "ไม่พบหน้านี้",
    notfound_p: "ที่อยู่อาจพิมพ์ผิด หรือหน้านี้ถูกย้ายแล้ว",
    back_home: "กลับหน้าแรก",
    failed_h: "โหลดหน้าไม่สำเร็จ",
    failed_p: "ลองรีเฟรชหน้า ถ้ายังไม่ได้ ให้แจ้งผู้ดูแล",
    site_title: "KKU HPC · คู่มือการใช้งาน",
    // job-script builder
    b_name: "ชื่องาน (--job-name)",
    b_part: "พาร์ติชัน (--partition)",
    b_short: "short (ทดสอบ สูงสุด 2 ชั่วโมง)",
    b_cpu: "cpu (ทั่วไป สูงสุด 7 วัน)",
    b_gpu: "gpu (ใช้ GPU สูงสุด 4 วัน)",
    b_cores: "จำนวน CPU core (--cpus-per-task)",
    b_mem: "หน่วยความจำ GB (--mem)",
    b_time: "เวลาสูงสุด ชั่วโมง:นาที (--time)",
    b_ngpu: "จำนวน GPU (--gres=gpu:N)",
    b_cmd: "คำสั่งที่จะรัน",
    b_copy: "คัดลอกสคริปต์",
    b_copied: "คัดลอกแล้ว",
    b_copyfail: "คัดลอกไม่ได้ ให้เลือกข้อความเอง",
  },
  en: {
    skip: "Skip to content",
    brand_sub: "User guide · Khon Kaen University",
    menu: "Menu",
    close_menu: "Close menu",
    search: "Search the guide",
    search_ph: "Search, e.g. quota, sbatch, GPU",
    search_none: "Nothing found for",
    search_hint: "Type a word to search titles and page text",
    search_label: "Search words",
    theme_dark: "Dark mode",
    theme_light: "Light mode",
    language: "Language",
    req_label: "Request links",
    req_account: "Request HPC Server access",
    req_more: "Request storage / software",
    access_label: "Access",
    portal: "Web portal",
    ssh: "SSH (terminal)",
    menu_failed: "Could not load the menu. Try reloading the page.",
    home: "Home",
    prev: "Previous",
    next: "Next",
    prevnext: "Previous and next page",
    on_page: "On this page",
    loading: "Loading…",
    notfound_h: "Page not found",
    notfound_p: "The address may be mistyped, or the page may have moved.",
    back_home: "Back to the home page",
    failed_h: "Could not load the page",
    failed_p: "Try reloading the page. If it still fails, contact the administrators.",
    site_title: "KKU HPC · User guide",
    b_name: "Job name (--job-name)",
    b_part: "Partition (--partition)",
    b_short: "short (testing, up to 2 hours)",
    b_cpu: "cpu (general, up to 7 days)",
    b_gpu: "gpu (with GPU, up to 4 days)",
    b_cores: "CPU cores (--cpus-per-task)",
    b_mem: "Memory in GB (--mem)",
    b_time: "Time limit hours:minutes (--time)",
    b_ngpu: "Number of GPUs (--gres=gpu:N)",
    b_cmd: "Command to run",
    b_copy: "Copy script",
    b_copied: "Copied",
    b_copyfail: "Could not copy. Select the text manually.",
  },
};

export const t = (key) => T[lang.v][key] ?? T.th[key] ?? key;

export function initLang() {
  let stored = null;
  try {
    stored = localStorage.getItem("kku.docs.lang");
  } catch {
    /* storage blocked: Thai applies */
  }
  setLang(stored === "en" ? "en" : "th", false);
}

export function setLang(l, remember = true) {
  lang.v = l;
  document.documentElement.setAttribute("lang", l);
  if (remember) {
    try {
      localStorage.setItem("kku.docs.lang", l);
    } catch {
      /* the choice lasts until the page is closed */
    }
  }
}
