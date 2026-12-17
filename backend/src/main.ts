import { buildApp } from "./app.js";

const env = process.env;
const app = buildApp(env.CONTENT_DIR ?? "content", {
  sshHost: env.SSH_HOST ?? "odt-hpc-cn.kku.ac.th",
  portal: env.PORTAL_URL ?? "https://mdd-hpc.kku.ac.th",
  rstudio: env.RSTUDIO_URL ?? "https://rstudio.example.org",
  requestAccount: "https://kku.world/4rql5x",
  requestMore: "https://kku.world/sbqzt4",
});

await app.listen({ host: "0.0.0.0", port: Number(env.PORT ?? 3000) });
console.log("docs backend listening");
