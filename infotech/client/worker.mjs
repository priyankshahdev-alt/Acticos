const CANONICAL_HOST = "acticosinfotech.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // www -> apex (single canonical URL for SEO)
    if (url.hostname === `www.${CANONICAL_HOST}`) {
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    // http -> https
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    // Everything else is served from the Vite build in ./dist
    return env.ASSETS.fetch(request);
  }
};
