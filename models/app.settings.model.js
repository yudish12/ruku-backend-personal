import {
    boolean,
    integer, json, pgTable,
    text,
} from "drizzle-orm/pg-core"

import { ADMIN_BLOCK_APPS_OPTIONS } from "../constants/app-settings.constants.js"
import { addBaseEntityFields } from "../utils/db-helpers.js"

export const appSettings = pgTable("app_settings", {
    ...addBaseEntityFields(),
    appsBlockCountForFreeUsers: integer("apps_block_count_for_free_users").notNull()
        .default(3),
    preSalahBlockingOffsetInMinutes: integer("pre_salah_blocking_offset_in_minutes").notNull()
        .default(5),
    postSalahBlockingOffsetInMinutes: integer("post_salah_blocking_offset_in_minutes").notNull()
        .default(5),
    defaultAppsBlocked: json("default_apps_blocked").notNull()
        .default(
            ADMIN_BLOCK_APPS_OPTIONS,
        ),
    isByPassModeEnabled: boolean("is_by_pass_mode_enabled").notNull()
        .default(true),
    blockingStartNotificationTitle: text("blocking_start_notification_title").notNull(),
    blockingStartNotificationBody: text("blocking_start_notification_body").notNull(),
    prayerStartedNotificationTitle: text("prayer_started_notification_title").notNull(),
    prayerStartedNotificationBody: text("prayer_started_notification_body").notNull(),
})
