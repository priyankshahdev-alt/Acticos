function firstHeader(value) {
  return Array.isArray(value) ? value[0] : value;
}

function toWebRequest(req) {
  const host = firstHeader(req.headers["x-forwarded-host"]) ?? req.get("host") ?? "localhost";
  const proto = firstHeader(req.headers["x-forwarded-proto"]) ?? req.protocol ?? "http";
  const url = new URL(req.url, `${proto}://${host}`);

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (value !== undefined) {
      headers.set(key, value);
    }
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody && Buffer.isBuffer(req.body) && req.body.length > 0 ? req.body : undefined;

  return new Request(url, { method: req.method, headers, body, duplex: "half" });
}

async function sendWebResponse(res, response) {
  res.status(response.status);
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "content-length") res.setHeader(key, value);
  });

  if (response.status === 204 || response.status === 304) {
    res.end();
    return;
  }

  res.send(Buffer.from(await response.arrayBuffer()));
}

export function honoAdapter(app, getBindings) {
  return async (req, res, next) => {
    try {
      const request = toWebRequest(req);
      const context = {
        waitUntil: () => undefined,
        passThroughOnException: () => undefined,
      };
      const response = await app.fetch(request, getBindings(), context);
      await sendWebResponse(res, response);
    } catch (error) {
      next(error);
    }
  };
}
