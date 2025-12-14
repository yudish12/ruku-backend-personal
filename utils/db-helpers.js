import { sql } from "drizzle-orm"
import {
    boolean, timestamp, text, uuid,
} from "drizzle-orm/pg-core"

import { USER_ROLES } from "../constants/user.constants.js"

export const idField = {
    id: uuid("id")
        .default(sql`gen_random_uuid()`)
        .primaryKey(),
}

const isDeletedField = {
    isDeleted: boolean("is_deleted").default(false)
        .notNull(),
}

export const baseEntityFields = {
    ...idField,
    ...isDeletedField,
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow()
        .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow()
        .notNull(),
    createdBy: text("created_by").default(USER_ROLES.SYSTEM)
        .notNull(),
    updatedBy: text("updated_by").default(USER_ROLES.SYSTEM)
        .notNull(),
}

/**
 * Add base entity fields (ID + audit fields) to a schema table
 *
 * @returns Object containing base entity field definitions
 */
export const addBaseEntityFields = () => baseEntityFields
