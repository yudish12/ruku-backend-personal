import { eq } from "drizzle-orm"

import { CACHE_DURATION } from "../../config/cache.config.js"
import { db } from "../../db/index.js"
import { appSettings } from "../../models/app.settings.model.js"
import { ApiError } from "../../utils/api-error.js"
import { catchAsync } from "../../utils/catch-async.js"
import { getCache, setCache } from "../cache/cache.controllers.js"

const APP_SETTINGS_CACHE_KEY = "app_settings"

export const getAppSettings = catchAsync(async (req, res, next) => {
    // Try to get from cache first
    const cachedResult = getCache(APP_SETTINGS_CACHE_KEY)

    if (cachedResult) {
        return res.json({
            success: true,
            data: cachedResult,
            cached: true,
        })
    }

    // If not in cache, fetch from database
    const result = await db.select().from(appSettings)

    // Cache the result for 30 minutes
    if (result && result.length > 0) {
        setCache(APP_SETTINGS_CACHE_KEY, result[0], CACHE_DURATION.MEDIUM)
    }

    res.json({
        success: true,
        data: result[0],
        cached: false,
    })
})

export const updateAppSettings = catchAsync(async (req, res, next) => {
    const { id } = req.params
    const body = req.body

    const updatedAppSettings = await db.update(appSettings).set(body)
        .where(eq(appSettings.id, id))
        .returning()

    if (updatedAppSettings.length === 0) {
        return next(new ApiError(404, "App settings not found"))
    }

    res.json({
        success: true, data: updatedAppSettings[0],
    })
})
