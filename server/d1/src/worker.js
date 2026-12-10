import { env as cfEnv } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";

import { setRuntimeBindings } from "../modules/infotech/config/env.js";
import { createHostApp } from "./app.js";

setRuntimeBindings(cfEnv);

const app = createHostApp();
app.listen(3000);

const expressHandler = httpServerHandler({ port: 3000 });

const SPORTS_ORIGIN = "https://seven295sports-api.digitalmrk990.workers.dev/api/";

async function proxySports(request) {
  const url = new URL(request.url);
  const target = new URL(SPORTS_ORIGIN + url.pathname.slice("/api/sports/".length));
  target.search = url.search;

  const headers = new Headers(request.headers);
  for (const name of [
    "host",
    "cf-connecting-ip",
    "cf-ipcountry",
    "cf-ray",
    "cf-visitor",
    "cdn-loop",
    "x-forwarded-for",
    "x-forwarded-proto",
  ]) {
    headers.delete(name);
  }

  const init = { method: request.method, headers, redirect: "follow" };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  const response = await fetch(target.toString(), init);
  const outHeaders = new Headers(response.headers);
  outHeaders.delete("access-control-allow-origin");
  outHeaders.delete("access-control-allow-credentials");
  return new Response(response.body, { status: response.status, headers: outHeaders });
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/sports" || pathname.startsWith("/api/sports/")) {
      if (String(env.ENABLE_SPORTS ?? "true").toLowerCase() === "false") {
        const origin = request.headers.get("Origin");
        const headers = { "Content-Type": "application/json" };
        if (origin) {
          headers["Access-Control-Allow-Origin"] = origin;
          headers["Access-Control-Allow-Credentials"] = "true";
          headers["Vary"] = "Origin";
        }
        return new Response(
          JSON.stringify({
            success: false,
            error: {
              code: "MODULE_DISABLED",
              message: "Sports API is temporarily disabled.",
            },
          }),
          { status: 503, headers },
        );
      }
      return proxySports(request);
    }
    return expressHandler.fetch(request, env, ctx);
  },
};
