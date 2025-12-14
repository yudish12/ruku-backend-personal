import {
    eq, and, gte, desc, lte,
} from "drizzle-orm"

import { STREAK_RESULT } from "../../constants/streak.constants.js"
import { db } from "../../db/index.js"
import { streaks } from "../../models/streak.model.js"
import { catchAsync } from "../../utils/catch-async.js"

// Time constants
const HOURS_PER_DAY = 24
const MINUTES_PER_HOUR = 60
const SECONDS_PER_MINUTE = 60
const MILLISECONDS_PER_SECOND = 1000
const MILLISECONDS_PER_DAY = HOURS_PER_DAY *
    MINUTES_PER_HOUR *
    SECONDS_PER_MINUTE *
    MILLISECONDS_PER_SECOND
const DAYS_TO_FETCH = 7

/**
 * Get the start of day (midnight) timestamp in milliseconds
 * @param {number} timestamp - Optional timestamp, defaults to now
 * @returns {number} Start of day timestamp
 */
const getStartOfDay = (timestamp = Date.now()) => {
    const date = new Date(timestamp)
    date.setHours(0, 0, 0, 0)
    return date.getTime()
}

export const getStreak = catchAsync(async (req, res, next) => {
    const userId = req.user.id

    // Calculate start of day for 7 days ago
    const sevenDaysAgoStart = getStartOfDay(Date.now() - (DAYS_TO_FETCH * MILLISECONDS_PER_DAY))
    const todayStart = getStartOfDay()

    // Fetch streak data for the last 7 days
    const userStreaks = await db
        .select({
            id: streaks.id,
            userId: streaks.userId,
            dateTimeEpoch: streaks.dateTimeEpoch,
            result: streaks.result,
            createdAt: streaks.createdAt,
        })
        .from(streaks)
        .where(
            and(
                eq(streaks.userId, userId),
                gte(streaks.dateTimeEpoch, sevenDaysAgoStart),
                lte(streaks.dateTimeEpoch, todayStart),
            ),
        )
        .orderBy(desc(streaks.dateTimeEpoch))

    // Calculate current streak count (consecutive success days from most recent)
    let currentStreak = 0
    for (const streak of userStreaks) {
        if (streak.result === STREAK_RESULT.SUCCESS) {
            currentStreak++
        } else {
            break
        }
    }

    res.json({
        success: true,
        data: {
            streaks: userStreaks,
            currentStreak,
            totalDays: userStreaks.length,
            successDays: userStreaks.filter((s) => s.result === STREAK_RESULT.SUCCESS).length,
        },
    })
})

export const updateStreakStatus = catchAsync(async (req, res, next) => {
    const userId = req.user.id
    const { status } = req.body

    // Get start of today (midnight) for comparison
    const todayStart = getStartOfDay()

    // Find or create streak for today
    const existingStreak = await db
        .select()
        .from(streaks)
        .where(
            and(
                eq(streaks.userId, userId),
                eq(streaks.dateTimeEpoch, todayStart),
            ),
        )
        .limit(1)

    if (! existingStreak || existingStreak.length === 0) {
        // Create new streak for today
        const newStreak = await db
            .insert(streaks)
            .values({
                userId,
                dateTimeEpoch: todayStart,
                result: status,
                createdBy: userId,
                updatedBy: userId,
            })
            .returning()

        return res.json({
            success: true,
            data: newStreak[0],
            message: "Streak created successfully",
        })
    }

    // Update existing streak
    const updatedStreak = await db
        .update(streaks)
        .set({
            result: status,
            updatedAt: new Date(),
            updatedBy: userId,
        })
        .where(eq(streaks.id, existingStreak[0].id))
        .returning()

    res.json({
        success: true,
        data: updatedStreak[0],
        message: "Streak status updated successfully",
    })
})
