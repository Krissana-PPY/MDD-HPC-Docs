import { describe, expect, it } from "vitest";
import { HOME } from "#lib/home-texts.js";

// $state needs the Svelte compiler, which vitest does not run for .svelte.js here; read the tables from the source instead
import fs from "node:fs";
const src = fs.readFileSync(new URL("../src/lib/i18n.svelte.js", import.meta.url), "utf8");
const keysOf = (lang) => {
  const block = new RegExp(`\\n  ${lang}: \\{([\\s\\S]*?)\\n  \\},`).exec(src)[1];
  return [...block.matchAll(/^\s{4}(\w+):/gm)].map((m) => m[1]);
};

const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);

describe("two languages", () => {
  it("the interface tables have the same keys", () => {
    const th = keysOf("th");
    const en = keysOf("en");
    expect(th.length).toBeGreaterThan(30);
    expect(en).toEqual(th);
  });
  it("the home page texts have the same shape in Thai and English", () => {
    expect(shape(HOME.en)).toEqual(shape(HOME.th));
  });
  it("the English home page has no Thai text", () => {
    expect(JSON.stringify(HOME.en)).not.toMatch(/[฀-๿]/);
  });
});
