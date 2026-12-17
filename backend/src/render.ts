import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import python from "highlight.js/lib/languages/python";
import r from "highlight.js/lib/languages/r";
import c from "highlight.js/lib/languages/c";
import groovy from "highlight.js/lib/languages/groovy";
import powershell from "highlight.js/lib/languages/powershell";
import { Marked } from "marked";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("python", python);
hljs.registerLanguage("r", r);
hljs.registerLanguage("c", c);
hljs.registerLanguage("groovy", groovy);
hljs.registerLanguage("powershell", powershell);

export const slugify = (s: string): string =>
  s.toLowerCase().trim().replace(/[^\p{L}\p{N}\p{M}\s-]/gu, "").replace(/\s+/g, "-");

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Lang = "th" | "en";
const COPY: Record<Lang, string> = { th: "คัดลอก", en: "Copy" };
const COPY_CLEAN: Record<Lang, string> = { th: "คัดลอกเฉพาะคำสั่ง", en: "Copy commands only" };
let current: Lang = "th"; // the language of the page being rendered (rendering is synchronous)

const marked = new Marked({
  gfm: true,
  renderer: {
    // ```bash lab  -> language is the first word; the rest is a marker for the test harness
    code({ text, lang }) {
      const name = (lang ?? "").split(/\s+/)[0] ?? "";
      const known = name !== "" && hljs.getLanguage(name) !== undefined;
      const body = known ? hljs.highlight(text, { language: name }).value : esc(text);
      const label = name === "text" || name === "" ? "" : name;
      // a shell block that explains itself with "# comments" also offers a copy without them (the page script does the cleaning)
      const clean = (name === "bash" || name === "sh") && /(^|\s)#(\s|$)/m.test(text)
        ? `<button type="button" class="copy" data-clean="1" data-label="${COPY_CLEAN[current]}">${COPY_CLEAN[current]}</button>`
        : "";
      return `<div class="code"><div class="code-head"><span>${esc(label)}</span><span class="actions">${clean}<button type="button" class="copy" data-label="${COPY[current]}">${COPY[current]}</button></span></div><pre><code>${body}</code></pre></div>\n`;
    },
    // a link to another site opens in a new tab
    link({ href, title, tokens }) {
      const inner = this.parser.parseInline(tokens);
      const ext = /^https?:\/\//i.test(href);
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${inner}</a>`;
    },
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      const id = slugify(inner.replace(/<[^>]+>/g, ""));
      return `<h${depth} id="${esc(id)}">${inner}</h${depth}>\n`;
    },
  },
});

const KINDS = new Set(["note", "tip", "caution", "danger", "tryit", "catalog"]);

/** ":::kind Title" ... ":::" containers and "::builder" become HTML blocks around ordinary Markdown (blank lines keep marked parsing the inside). */
export function containers(md: string, lang: Lang = "th"): string {
  const out: string[] = [];
  const open: string[] = [];
  let fence = "";
  for (const line of md.split("\n")) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (f) fence = fence === "" ? f[1]! : f[1]!.startsWith(fence[0]!) && f[1]!.length >= fence.length ? "" : fence;
    if (fence === "" && !f) {
      const m = /^:::(\w+)(?:\s+(.*))?$/.exec(line);
      if (m && KINDS.has(m[1]!)) {
        const kind = m[1]!;
        const title = (m[2] ?? "").trim();
        if (kind === "catalog") out.push('<div class="catalog">', "");
        else if (kind === "tryit") out.push(`<section class="tryit"><p class="tryit-title">${esc(title)}</p>`, "");
        else out.push(`<aside class="callout ${kind}"><p class="callout-title">${esc(title || defaultTitle(kind, lang))}</p>`, "");
        open.push(kind === "catalog" ? "</div>" : kind === "tryit" ? "</section>" : "</aside>");
        continue;
      }
      if (line.trim() === ":::" && open.length > 0) {
        out.push("", open.pop()!, "");
        continue;
      }
      const w = /^::(builder|jobflow|scratchflow|jobstates|arrayflow|mpiflow)$/.exec(line.trim());
      if (w) {
        out.push(`<div data-widget="${w[1]}"></div>`, "");
        continue;
      }
    }
    out.push(line);
  }
  if (open.length > 0) throw new Error("unclosed ::: container");
  return out.join("\n");
}

function defaultTitle(kind: string, lang: Lang): string {
  const t = lang === "en"
    ? { note: "Note", tip: "Tip", caution: "Caution", danger: "Danger" }
    : { note: "หมายเหตุ", tip: "เคล็ดลับ", caution: "ข้อควรระวัง", danger: "อันตราย" };
  return t[kind as keyof typeof t] ?? "";
}

export function renderMarkdown(md: string, lang: Lang = "th"): string {
  current = lang;
  // tables are wrapped so a wide one scrolls inside the page instead of the whole page
  return marked.parse(containers(md, lang), { async: false }).replaceAll("<table>", '<div class="table-wrap"><table>').replaceAll("</table>", "</table></div>");
}

export function tocOf(html: string): { depth: number; id: string; text: string }[] {
  return [...html.matchAll(/<h([23]) id="([^"]*)">(.*?)<\/h\1>/g)].map((m) => ({
    depth: Number(m[1]),
    id: m[2]!,
    text: m[3]!.replace(/<[^>]+>/g, ""),
  }));
}

export function plainText(html: string): string {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
