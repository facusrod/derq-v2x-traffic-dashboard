import { desc, eq, sql, and, type SQL } from 'drizzle-orm';
import { db } from '../db/client';
import { detections } from '../../drizzle/schema';
import type {
  CreateDetectionInput,
  ListQueryInput,
  UpdateDetectionInput,
} from '../validation/traffic.schemas';
import { AppError } from '../middleware/errorHandler';

export async function getByCountry() {
  return db
    .select({
      country: detections.country,
      countryCode: detections.countryCode,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(detections)
    .groupBy(detections.country, detections.countryCode)
    .orderBy(desc(sql`count(*)`));
}

export async function getByVehicleType() {
  return db
    .select({
      vehicleType: detections.vehicleType,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(detections)
    .groupBy(detections.vehicleType)
    .orderBy(desc(sql`count(*)`));
}

export async function listDetections(query: ListQueryInput) {
  const filters: SQL[] = [];
  if (query.country) filters.push(eq(detections.country, query.country));
  if (query.vehicleType) filters.push(eq(detections.vehicleType, query.vehicleType));
  const where = filters.length > 0 ? and(...filters) : undefined;

  const offset = (query.page - 1) * query.pageSize;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(detections)
      .where(where)
      .orderBy(desc(detections.detectedAt))
      .limit(query.pageSize)
      .offset(offset),
    db
      .select({ total: sql<number>`count(*)`.mapWith(Number) })
      .from(detections)
      .where(where),
  ]);

  return {
    data: rows,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function createDetection(input: CreateDetectionInput) {
  const [row] = await db
    .insert(detections)
    .values({
      ...input,
      detectedAt: input.detectedAt ?? new Date(),
    })
    .returning();

  return row;
}

export async function updateDetection(id: string, input: UpdateDetectionInput) {
  const [row] = await db
    .update(detections)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(detections.id, id))
    .returning();

  if (!row) {
    throw new AppError(404, `Detection ${id} not found`);
  }

  return row;
}
