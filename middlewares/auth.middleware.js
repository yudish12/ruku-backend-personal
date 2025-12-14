import { eq } from "drizzle-orm"
import jwt from "jsonwebtoken"

import { API_STATUS_CODES } from "../config/error.js"
import { USER_ROLES } from "../constants/user.constants.js"
import { db } from "../db/index.js"
import { users } from "../models/index.js"
import { ApiError } from "../utils/api-error.js"
import { catchAsync } from "../utils/catch-async.js"

export const authenticate = catchAsync(async (req, res, next) => {
    // Get token from header
    const authHeader = req.headers.authorization

    if (! authHeader || ! authHeader.startsWith("Bearer ")) {
        return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "Access token is required"))
    }

    const token = authHeader.split(" ")[1]

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Get user from database
        const user = await db.select().from(users)
            .where(eq(users.id, decoded.userId))

        if (! user || user.length === 0) {
            return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "User not found"))
        }

        if (! user[0].isEmailVerified) {
            return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "Email not verified"))
        }

        // Attach user to request object
        req.user = user[0]
        next()
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "Access token expired"))
        }
        if (error.name === "JsonWebTokenError") {
            return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "Invalid access token"))
        }
        return next(new ApiError(API_STATUS_CODES.UNAUTHORIZED, "Authentication failed"))
    }
})

export const adminAuth = catchAsync(async (req, res, next) => {
    const user = req.user
    if (user.role !== USER_ROLES.ADMIN) {
        return next(new ApiError(API_STATUS_CODES.FORBIDDEN, "Only admins can access this resource"))
    }
    next()
})
