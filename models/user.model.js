import { sql } from "drizzle-orm"
import {
    pgTable, varchar, text,
    json,
} from "drizzle-orm/pg-core"
import * as t from "drizzle-orm/pg-core"

import { SUBSCRIPTION_STATUSES } from "../constants/subscriptions.constants.js"
import {
    USER_DEVICE_TYPES,
    USER_GENDERS, USER_ROLES, VALIDATION_RULES,
} from "../constants/user.constants.js"
import { addBaseEntityFields } from "../utils/db-helpers.js"

export const users = pgTable("users", {
    ...addBaseEntityFields(),
    name: varchar("name", { length: VALIDATION_RULES.NAME.MAX }).notNull(),
    email: varchar("email", { length: 255 }).notNull()
        .unique(),
    isEmailVerified: t.boolean("is_email_verified").notNull()
        .default(false),
    deviceType: text("device_type", { enum: Object.values(USER_DEVICE_TYPES) }),
    gender: text("gender", { enum: Object.values(USER_GENDERS) }),
    location: json("location"),
    password: text("password").notNull(),
    profilePicture: text("profile_picture"),
    subscriptionStatus: text("subscription_status", { enum: Object.values(SUBSCRIPTION_STATUSES) })
        .default(SUBSCRIPTION_STATUSES.FREE),
    role: text("role", { enum: Object.values(USER_ROLES) })
        .default(USER_ROLES.USER),
}, (table) => [
    t.uniqueIndex("email_idx").on(table.email),
    t.index("user_role_idx").on(table.role),
    t.index("user_subscription_status_idx").on(table.subscriptionStatus),
    t.index("user_is_email_verified_idx").on(table.isEmailVerified),
    t.index("user_gender_idx").on(table.gender),
    t.index("user_device_type_idx").on(table.deviceType),
    t.index("user_is_deleted_idx").on(table.isDeleted),
    // Trigram indexes for performant ILIKE searches on name and email
    t.index("user_name_trgm_idx").using("gin", sql`${table.name} gin_trgm_ops`),
    t.index("user_email_trgm_idx").using("gin", sql`${table.email} gin_trgm_ops`),
],
)
