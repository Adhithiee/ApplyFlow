import { Router } from 'express';
import * as controller from '../controllers/applicationController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createApplicationSchema,
  createInterviewSchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
  updateInterviewSchema,
} from '../validators/applicationValidators.js';

const router = Router();

router.get('/stats', controller.getStats);

router
  .route('/')
  .get(validateRequest({ query: listApplicationsQuerySchema }), controller.listApplications)
  .post(validateRequest({ body: createApplicationSchema }), controller.createApplication);

router
  .route('/:id')
  .get(validateObjectId('id'), controller.getApplication)
  .patch(
    validateObjectId('id'),
    validateRequest({ body: updateApplicationSchema }),
    controller.updateApplication
  )
  .delete(validateObjectId('id'), controller.deleteApplication);

router.post(
  '/:id/interviews',
  validateObjectId('id'),
  validateRequest({ body: createInterviewSchema }),
  controller.addInterview
);

router
  .route('/:id/interviews/:interviewId')
  .patch(
    validateObjectId('id', 'interviewId'),
    validateRequest({ body: updateInterviewSchema }),
    controller.updateInterview
  )
  .delete(validateObjectId('id', 'interviewId'), controller.deleteInterview);

export default router;
