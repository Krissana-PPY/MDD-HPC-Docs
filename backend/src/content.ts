import fs from "node:fs";
import path from "node:path";
import { plainText, renderMarkdown, tocOf, type Lang } from "./render.js";

export const LANGS: Lang[] = ["th", "en"];

export interface Addresses {
  sshHost: string;
  portal: string;
  rstudio: string;
  requestAccount: string;
  requestMore: string;
}

export interface Page {
  slug: string;
  title: string;
  description: string;
  html: string;
  toc: { depth: number; id: string; text: string }[];
  text: string;
}

interface NavFile {
  groups: { label: string; label_en: string; icon: string; items: { slug: string; icon: string }[] }[];
}

export interface Content {
  nav: { label: string; icon: string; items: { slug: string; title: string; icon: string }[] }[];
  pages: Map<string, Page>;
  order: string[];
}

function frontMatter(src: string): { meta: Record<string, string>; body: string } {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(src);
  if (!m) return { meta: {}, body: src };
  const meta: Record<string, string> = {};
  for (const line of m[1]!.split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]!] = kv[2]!.trim();
  }
  return { meta, body: src.slice(m[0].length) };
}

/** The address without "https://", for showing it as link text. */
const host = (u: string): string => u.replace(/^https?:\/\//i, "").replace(/\/$/, "");

/** Reads content/nav.json and, for one language, every page it lists from content/<lang>/. A page that is missing, or a file the nav
 *  forgets, is an error at start-up: a language can never silently lack a page. */
export function loadContent(dir: string, lang: Lang, a: Addresses): Content {
  const nav = JSON.parse(fs.readFileSync(path.join(dir, "nav.json"), "utf8")) as NavFile;
  const langDir = path.join(dir, lang);
  const tokens: Record<string, string> = {
    "%SSH_HOST%": a.sshHost, "%PORTAL%": a.portal, "%PORTAL_HOST%": host(a.portal), "%RSTUDIO%": a.rstudio, "%RSTUDIO_HOST%": host(a.rstudio),
    "%REQUEST_ACCOUNT%": a.requestAccount, "%REQUEST_MORE%": a.requestMore,
  };
  const pages = new Map<string, Page>();
  const order: string[] = [];
  const navOut: Content["nav"] = [];
  for (const g of nav.groups) {
    const items: Content["nav"][number]["items"] = [];
    for (const it of g.items) {
      const file = path.join(langDir, `${it.slug}.md`);
      const { meta, body } = frontMatter(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
      let md = body;
      for (const [k, v] of Object.entries(tokens)) md = md.replaceAll(k, v);
      const html = renderMarkdown(md, lang);
      pages.set(it.slug, { slug: it.slug, title: meta.title ?? it.slug, description: meta.description ?? "", html, toc: tocOf(html), text: plainText(html) });
      items.push({ slug: it.slug, title: meta.title ?? it.slug, icon: it.icon });
      order.push(it.slug);
    }
    navOut.push({ label: lang === "en" ? g.label_en : g.label, icon: g.icon, items });
  }
  const listed = new Set(order);
  for (const f of fs.readdirSync(langDir, { recursive: true, encoding: "utf8" })) {
    const slug = f.replaceAll("\\", "/").replace(/\.md$/, "");
    if (f.endsWith(".md") && !listed.has(slug)) throw new Error(`content/${lang}/${f} is not listed in nav.json`);
  }
  return { nav: navOut, pages, order };
}

export interface Hit { slug: string; title: string; snippet: string }

export function search(c: Content, q: string): Hit[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const hits: (Hit & { score: number })[] = [];
  for (const p of c.pages.values()) {
    const title = p.title.toLowerCase();
    const text = p.text.toLowerCase();
    if (!terms.every((t) => title.includes(t) || text.includes(t))) continue;
    const first = text.indexOf(terms.find((t) => text.includes(t)) ?? terms[0]!);
    const start = Math.max(0, first - 40);
    const snippet = (start > 0 ? "…" : "") + p.text.slice(start, start + 140) + (start + 140 < p.text.length ? "…" : "");
    const score = terms.reduce((s, t) => s + (title.includes(t) ? 10 : 0) + text.split(t).length - 1, 0);
    hits.push({ slug: p.slug, title: p.title, snippet, score });
  }
  return hits.sort((x, y) => y.score - x.score).slice(0, 12).map(({ score: _s, ...h }) => h);
}
