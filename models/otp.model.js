import {
    pgTable, text,
} from "drizzle-orm/pg-core"
import * as t from "drizzle-orm/pg-core"

import { addBaseEntityFields } from "../utils/db-helpers.js"

import { users } from "./user.model.js"

export const otps = pgTable("otps", {
    ...addBaseEntityFields(),
    email: t.varchar("email", { length: 255 }).notNull(),
    userId: t.uuid("user_id").references(() => users.id),
    otp: text("otp").notNull(),
    expiresAt: t.timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [
    t.index("otp_email_idx").on(table.userId),
    t.foreignKey({
        columns: [table.userId],
        foreignColumns: [users.id],
    }),
])
