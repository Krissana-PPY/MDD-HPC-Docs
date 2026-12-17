import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

// SvelteKit 3: the options live here. A single-page app: every address is answered with index.html and the page is
// filled in from the backend (/api), so adding a page is adding a Markdown file, not rebuilding the frontend.
export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({ pages: "build", assets: "build", fallback: "index.html", strict: false }),
    }),
  ],
});
