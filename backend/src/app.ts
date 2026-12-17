import Fastify from "fastify";
import { LANGS, loadContent, search, type Addresses, type Content } from "./content.js";
import type { Lang } from "./render.js";

const langSchema = { type: "string", enum: LANGS, default: "th" } as const;

export function buildApp(contentDir: string, addresses: Addresses) {
  const content = Object.fromEntries(LANGS.map((l) => [l, loadContent(contentDir, l, addresses)])) as Record<Lang, Content>;
  const app = Fastify({ logger: false });

  app.get("/healthz", async () => ({ ok: true, pages: content.th.pages.size }));
  app.get("/api/config", async () => addresses);

  app.get("/api/nav", { schema: { querystring: { type: "object", additionalProperties: false, properties: { lang: langSchema } } } }, async (req) => {
    const { lang = "th" } = req.query as { lang?: Lang };
    return content[lang].nav;
  });

  app.get("/api/page", { schema: { querystring: { type: "object", required: ["slug"], additionalProperties: false, properties: { lang: langSchema, slug: { type: "string", maxLength: 100, pattern: "^[a-z0-9/-]+$" } } } } }, async (req, reply) => {
    const { slug, lang = "th" } = req.query as { slug: string; lang?: Lang };
    const c = content[lang];
    const page = c.pages.get(slug);
    if (!page) return reply.code(404).send({ error: "not_found" });
    const i = c.order.indexOf(slug);
    const near = (s: string | undefined) => (s ? { slug: s, title: c.pages.get(s)!.title } : null);
    const group = c.nav.find((g) => g.items.some((it) => it.slug === slug))?.label ?? "";
    return { slug, title: page.title, description: page.description, html: page.html, toc: page.toc, group, prev: near(c.order[i - 1]), next: near(c.order[i + 1]) };
  });

  app.get("/api/search", { schema: { querystring: { type: "object", additionalProperties: false, properties: { lang: langSchema, q: { type: "string", maxLength: 80 } } } } }, async (req) => {
    const { q = "", lang = "th" } = req.query as { q?: string; lang?: Lang };
    return search(content[lang], q);
  });

  return app;
}
