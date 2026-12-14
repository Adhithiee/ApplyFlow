import { asyncHandler } from '../utils/asyncHandler.js';
import * as applicationService from '../services/applicationService.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await applicationService.getApplicationStats();
  res.json({ success: true, data: stats });
});

export const listApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.listApplications(req.validatedQuery);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.body);
  res.status(201).json({ success: true, data: application });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(req.params.id);
  res.json({ success: true, data: application });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(req.params.id, req.body);
  res.json({ success: true, data: application });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  await applicationService.deleteApplication(req.params.id);
  res.json({ success: true, message: 'Application deleted successfully' });
});

export const addInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.addInterview(req.params.id, req.body);
  res.status(201).json({ success: true, data: application });
});

export const updateInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.updateInterview(
    req.params.id,
    req.params.interviewId,
    req.body
  );
  res.json({ success: true, data: application });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const application = await applicationService.deleteInterview(
    req.params.id,
    req.params.interviewId
  );
  res.json({ success: true, data: application });
});
