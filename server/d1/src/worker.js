import { httpServerHandler } from "cloudflare:node";

import { createHostApp } from "./app.js";

const app = createHostApp();
app.listen(3000);

const expressHandler = httpServerHandler({ port: 3000 });

export default {
  async fetch(request, env, ctx) {
    return expressHandler.fetch(request, env, ctx);
  },
};
