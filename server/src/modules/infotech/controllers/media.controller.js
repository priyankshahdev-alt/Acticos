import { getObject } from '../config/storage.js';

export const MediaController = {
  async get(req, res, next) {
    try {
      const key = Array.isArray(req.params.splat)
        ? req.params.splat.join('/')
        : String(req.params.splat ?? req.params[0] ?? '');
      if (!key) {
        return res.status(400).json({ success: false, message: 'Missing object key.' });
      }
      const object = await getObject(key);
      res.setHeader('Content-Type', object.contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      if (object.contentLength) {
        res.setHeader('Content-Length', String(object.contentLength));
      }
      object.body.pipe(res);
    } catch (err) {
      if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) {
        return res.status(404).json({ success: false, message: 'Object not found.' });
      }
      next(err);
    }
  },
};
