CREATE TABLE "app_settings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "is_deleted" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_by" text DEFAULT 'system' NOT NULL,
  "updated_by" text DEFAULT 'system' NOT NULL,
  "apps_block_count_for_free_users" integer NOT NULL DEFAULT 3,
  "pre_salah_blocking_offset_in_minutes" integer NOT NULL DEFAULT 5,
  "post_salah_blocking_offset_in_minutes" integer NOT NULL DEFAULT 5,
  "default_apps_blocked" jsonb NOT NULL DEFAULT '[]',
  "is_by_pass_mode_enabled" boolean NOT NULL DEFAULT true,
  "blocking_start_notification_title" text NOT NULL,
  "blocking_start_notification_body" text NOT NULL,
  "prayer_started_notification_title" text NOT NULL,
  "prayer_started_notification_body" text NOT NULL
);

INSERT INTO "app_settings" (
  "apps_block_count_for_free_users",
  "pre_salah_blocking_offset_in_minutes",
  "post_salah_blocking_offset_in_minutes",
  "default_apps_blocked",
  "is_by_pass_mode_enabled",
  "blocking_start_notification_title",
  "blocking_start_notification_body",
  "prayer_started_notification_title",
  "prayer_started_notification_body"
) VALUES (
  3,
  5,
  5,
  '[]',
  true,
  'Blocking Started',
  'Blocking Started',
  'Prayer Started',
  'Prayer Started'
);
