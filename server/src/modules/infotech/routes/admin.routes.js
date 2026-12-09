import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = Router();

router.post('/login', AdminController.login);

router.use(requireAdminAuth);

router.get('/overview', AdminController.overview);
router.get('/realtime/live-activity', AdminController.liveActivity);
router.post('/uploads', AdminController.uploadImage);

router.delete('/bookings/:id', AdminController.deleteBooking);
router.delete('/contacts/:id', AdminController.deleteContact);
router.delete('/careers/:id', AdminController.deleteCareer);

router.post('/team', AdminController.createTeam);
router.put('/team/:id', AdminController.updateTeam);
router.delete('/team/:id', AdminController.deleteTeam);

router.put('/services/:slug', AdminController.upsertService);
router.put('/seo/:pageKey', AdminController.upsertSeo);
router.put('/images/:slotKey', AdminController.upsertImage);
router.delete('/images/:id', AdminController.deleteImage);
router.put('/settings', AdminController.updateSettings);

export default router;
