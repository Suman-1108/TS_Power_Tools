import type { Request, Response } from 'express';
import { fetchDashboardOverview } from '../services';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getDashboardOverview = asyncHandler(
  async (_req: Request, res: Response) => {
    const overview = await fetchDashboardOverview();
    return sendSuccess(
      res,
      200,
      'Dashboard overview retrieved successfully',
      overview
    );
  }
);
