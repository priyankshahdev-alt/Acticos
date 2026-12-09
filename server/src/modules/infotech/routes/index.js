import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { isSmtpConfigured } from '../config/env.js';
import { storageConfigured } from '../config/storage.js';
import { realtime } from '../realtime.js';
import demoRoutes from './demo.routes.js';
import contactRoutes from './contact.routes.js';
import careerRoutes from './career.routes.js';
import adminRoutes from './admin.routes.js';
import { AdminController } from '../controllers/admin.controller.js';
import { MediaController } from '../controllers/media.controller.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    database: getDbMode(),
    realtime: Boolean(realtime),
    objectStorage: storageConfigured,
    smtpConfigured: isSmtpConfigured(),
    timestamp: new Date().toISOString(),
  });
});

router.get('/media/*splat', MediaController.get);
router.use('/demos', demoRoutes);
router.use('/contacts', contactRoutes);
router.use('/careers', careerRoutes);
router.use('/admin', adminRoutes);
router.get('/public/cms', AdminController.publicCms);
router.get('/public/live/cms', AdminController.publicCmsLive);

export default router;

