import Joi from "joi"

import { ADMIN_BLOCK_APPS_OPTIONS } from "../constants/app-settings.constants.js"
import { PAGINATION_RULES } from "../constants/constants.js"

export const paginationSchema = Joi.object({
    page: Joi.number().integer()
        .min(1)
        .default(1),
    limit: Joi.number().integer()
        .min(1)
        .max(PAGINATION_RULES.PAGE_SIZE_MAX)
        .default(PAGINATION_RULES.DEFAULT_PAGE_SIZE),
    query: Joi.string().trim()
        .optional()
        .allow("")
        .max(255),
})

export const appSettingsSchema = Joi.object({
    appsBlockCountForFreeUsers: Joi.number().integer()
        .optional(),
    preSalahBlockingOffsetInMinutes: Joi.number().integer()
        .optional(),
    postSalahBlockingOffsetInMinutes: Joi.number().integer()
        .optional(),
    defaultAppsBlocked: Joi.array()
        .items(Joi.string().valid(...ADMIN_BLOCK_APPS_OPTIONS))
        .optional(),
    isByPassModeEnabled: Joi.boolean().optional(),
    blockingStartNotificationTitle: Joi.string().optional(),
    blockingStartNotificationBody: Joi.string().optional(),
    prayerStartedNotificationTitle: Joi.string().optional(),
    prayerStartedNotificationBody: Joi.string().optional(),
}).min(1)
    .required()
