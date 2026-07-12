CREATE TYPE "public"."vehicle_type" AS ENUM('CAR', 'TRUCK', 'BUS', 'MOTORCYCLE', 'BICYCLE', 'PEDESTRIAN');--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "detections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"country" varchar(100) NOT NULL,
	"country_code" char(2) NOT NULL,
	"city" varchar(100),
	"intersection_id" varchar(50),
	"vehicle_type" "vehicle_type" NOT NULL,
	"speed_kph" double precision,
	"confidence" double precision NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "country_idx" ON "detections" USING btree ("country");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "vehicle_type_idx" ON "detections" USING btree ("vehicle_type");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "detected_at_idx" ON "detections" USING btree ("detected_at");