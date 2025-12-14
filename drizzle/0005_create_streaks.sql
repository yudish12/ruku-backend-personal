CREATE TABLE IF NOT EXISTS "streaks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text DEFAULT 'system' NOT NULL,
	"updated_by" text DEFAULT 'system' NOT NULL,
	"user_id" text NOT NULL,
	"date_time_epoch" bigint NOT NULL,
	"result" text DEFAULT 'failure' NOT NULL
);
CREATE INDEX "streak_user_id_idx" ON "streaks" USING btree ("user_id");
CREATE INDEX "streak_date_time_epoch_idx" ON "streaks" USING btree ("date_time_epoch");
CREATE INDEX "streak_result_idx" ON "streaks" USING btree ("result");
CREATE UNIQUE INDEX "streak_user_id_date_time_epoch_unique" ON "streaks" USING btree ("user_id", "date_time_epoch");