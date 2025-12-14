import {
    pgTable, text, bigint,
} from "drizzle-orm/pg-core"
import * as t from "drizzle-orm/pg-core"

import { STREAK_RESULT, STREAK_RESULT_VALUES } from "../constants/streak.constants.js"
import { addBaseEntityFields } from "../utils/db-helpers.js"

export const streaks = pgTable("streaks", {
    ...addBaseEntityFields(),
    userId: text("user_id").notNull(),
    dateTimeEpoch: bigint("date_time_epoch", { mode: "number" }).notNull(),
    result: text("result", { enum: STREAK_RESULT_VALUES }).notNull()
        .default(STREAK_RESULT.FAILURE),
}, (table) => [
    t.index("streak_user_id_idx").on(table.userId),
    t.index("streak_date_time_epoch_idx").on(table.dateTimeEpoch),
    t.index("streak_result_idx").on(table.result),
])
