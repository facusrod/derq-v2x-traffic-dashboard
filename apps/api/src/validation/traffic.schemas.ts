import { z } from 'zod';

const vehicleTypeSchema = z.enum(['CAR', 'TRUCK', 'BUS', 'MOTORCYCLE', 'BICYCLE', 'PEDESTRIAN']);

export const createDetectionSchema = z.object({
  country: z.string().min(1).max(100),
  countryCode: z.string().length(2),
  city: z.string().max(100).optional(),
  intersectionId: z.string().max(50).optional(),
  vehicleType: vehicleTypeSchema,
  speedKph: z.number().min(0).max(400).optional(),
  confidence: z.number().min(0).max(1),
  detectedAt: z.coerce.date().optional(),
});

export const updateDetectionSchema = createDetectionSchema.partial();

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  country: z.string().optional(),
  vehicleType: vehicleTypeSchema.optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export type CreateDetectionInput = z.infer<typeof createDetectionSchema>;
export type UpdateDetectionInput = z.infer<typeof updateDetectionSchema>;
export type ListQueryInput = z.infer<typeof listQuerySchema>;
