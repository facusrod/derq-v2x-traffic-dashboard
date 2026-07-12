import { Router } from 'express';
import * as trafficController from '../controllers/traffic.controller';
import { validateRequest } from '../middleware/validateRequest';
import { asyncHandler } from '../middleware/errorHandler';
import {
  createDetectionSchema,
  idParamSchema,
  listQuerySchema,
  updateDetectionSchema,
} from '../validation/traffic.schemas';

export const trafficRouter = Router();

trafficRouter.get('/by-country', asyncHandler(trafficController.getByCountry));
trafficRouter.get('/by-vehicle-type', asyncHandler(trafficController.getByVehicleType));

trafficRouter.get(
  '/',
  validateRequest(listQuerySchema, 'query'),
  asyncHandler(trafficController.list),
);

trafficRouter.post(
  '/',
  validateRequest(createDetectionSchema, 'body'),
  asyncHandler(trafficController.create),
);

trafficRouter.patch(
  '/:id',
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateDetectionSchema, 'body'),
  asyncHandler(trafficController.update),
);
