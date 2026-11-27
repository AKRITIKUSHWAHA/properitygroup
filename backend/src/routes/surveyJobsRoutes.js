import { Router } from 'express';
import {
  getSurveyJobs,
  getSurveyJobsMetrics,
  getSurveyJobById,
  createSurveyJob,
  deleteSurveyJob,
  updateJobStage,
  assignSurveyor,
  allocateSurveyorToJob,
  rescheduleSurveyJob,
  triggerBookingReminders,
} from '../controllers/surveyJobsController.js';
import { verifyJWT, authorizeRoles } from '../middlewares/authMiddleware.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getStageModelMeta } from '../utils/jobStages.js';

const router = Router();

router.use(verifyJWT);
// Allow ADMIN, SURVEYOR, and CUSTOMER with automatic role-based scoping
router.use(authorizeRoles('ADMIN', 'SURVEYOR', 'CUSTOMER'));

// Menu 6: Survey Jobs Endpoints
router.get('/stage-model', (req, res) => ApiResponse.success(res, getStageModelMeta()));
router.get('/', getSurveyJobs);
router.get('/metrics', getSurveyJobsMetrics);
router.post('/reminders/run', authorizeRoles('ADMIN'), triggerBookingReminders);
router.get('/:id', getSurveyJobById);
router.post('/', authorizeRoles('ADMIN', 'CUSTOMER'), createSurveyJob);
router.delete('/:id', authorizeRoles('ADMIN'), deleteSurveyJob);
router.patch('/:id/stage', updateJobStage);
router.patch('/:id/assign-surveyor', authorizeRoles('ADMIN'), assignSurveyor);
router.post('/:id/allocate', authorizeRoles('ADMIN'), allocateSurveyorToJob);
router.patch('/:id/reschedule', rescheduleSurveyJob);
router.post('/:id/reschedule', rescheduleSurveyJob);

export default router;
