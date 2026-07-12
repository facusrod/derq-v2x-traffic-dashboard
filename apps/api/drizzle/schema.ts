import {
  pgTable,
  uuid,
  varchar,
  char,
  doublePrecision,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core';

export const vehicleTypeEnum = pgEnum('vehicle_type', [
  'CAR',
  'TRUCK',
  'BUS',
  'MOTORCYCLE',
  'BICYCLE',
  'PEDESTRIAN',
]);

export const detections = pgTable(
  'detections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    country: varchar('country', { length: 100 }).notNull(),
    countryCode: char('country_code', { length: 2 }).notNull(),
    city: varchar('city', { length: 100 }),
    intersectionId: varchar('intersection_id', { length: 50 }),
    vehicleType: vehicleTypeEnum('vehicle_type').notNull(),
    speedKph: doublePrecision('speed_kph'),
    confidence: doublePrecision('confidence').notNull(),
    detectedAt: timestamp('detected_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    countryIdx: index('country_idx').on(table.country),
    vehicleTypeIdx: index('vehicle_type_idx').on(table.vehicleType),
    detectedAtIdx: index('detected_at_idx').on(table.detectedAt),
  }),
);

export type Detection = typeof detections.$inferSelect;
export type NewDetection = typeof detections.$inferInsert;
