import { Router } from 'express';
import { DemoController } from '../controllers/demo.controller.js';

const router = Router();

router.post('/', DemoController.create);
router.get('/', DemoController.list);

export default router;
