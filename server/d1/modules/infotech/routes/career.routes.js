import { Router } from 'express';
import { CareerController } from '../controllers/career.controller.js';

const router = Router();

router.post('/', CareerController.create);
router.get('/', CareerController.list);

export default router;
