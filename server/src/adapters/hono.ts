import type { Request as ExpressRequest, RequestHandler, Response as ExpressResponse } from "express";
import type { Hono } from "hono";

type Bindings = Record<string, unknown>;

function firstHeader(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toWebRequest(req: ExpressRequest): Request {
  const host = firstHeader(req.headers["x-forwarded-host"]) ?? req.get("host") ?? "localhost";
  const proto = firstHeader(req.headers["x-forwarded-proto"]) ?? req.protocol ?? "http";
  // `req.url` is relative to the mount point, which is exactly what the
  // namespaced Hono sub-app expects.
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
  const body =
    hasBody && Buffer.isBuffer(req.body) && req.body.length > 0 ? req.body : undefined;

  return new Request(url, {
    method: req.method,
    headers,
    body,
    duplex: "half",
  } as RequestInit);
}

async function sendWebResponse(res: ExpressResponse, response: Response): Promise<void> {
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

/**
 * Adapts a Hono app so it can be mounted inside the merged Express host.
 * The Hono app sees paths relative to its mount point.
 */
export function honoAdapter(app: Hono<any>, getBindings: () => Bindings): RequestHandler {
  return async (req, res, next) => {
    try {
      const request = toWebRequest(req);
      const context = {
        waitUntil: () => undefined,
        passThroughOnException: () => undefined,
      };
      const response = await app.fetch(request, getBindings() as never, context as never);
      await sendWebResponse(res, response);
    } catch (error) {
      next(error);
    }
  };
}
