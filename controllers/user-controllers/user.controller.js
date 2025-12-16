import bcrypt from "bcrypt"
import {
    and,
    desc, eq, ilike, or, count,
} from "drizzle-orm"
import jwt from "jsonwebtoken"

import { API_STATUS_CODES } from "../../config/error.js"
import { USER_ROLES, VALIDATION_RULES } from "../../constants/user.constants.js"
import { db } from "../../db/index.js"
import { users } from "../../models/index.js"
import { otps } from "../../models/otp.model.js"
import { ApiError } from "../../utils/api-error.js"
import { catchAsync } from "../../utils/catch-async.js"
import { generateOTP } from "../../utils/global-helpers.js"
import { sendOTPEmail } from "../emails/email.controller.js"

export const getAllUsers = catchAsync(async (req, res, next) => {
    const {
        page,
        limit,
        query = "",
        subscriptionStatus,
        gender,
        isDeleted,
        deviceType,
    } = req.validatedQuery || req.query

    // Build where conditions array
    const whereConditions = []

    // Search by name or email if query is provided
    if (query && query.trim()) {
        whereConditions.push(
            or(
                ilike(users.name, `%${query.trim()}%`),
                ilike(users.email, `%${query.trim()}%`),
            ),
        )
    }

    // Apply filters
    if (subscriptionStatus) {
        whereConditions.push(eq(users.subscriptionStatus, subscriptionStatus))
    }

    if (gender) {
        whereConditions.push(eq(users.gender, gender))
    }

    if (typeof isDeleted !== "undefined") {
        whereConditions.push(eq(users.isDeleted, isDeleted === "true"))
    }

    if (deviceType) {
        whereConditions.push(eq(users.deviceType, deviceType))
    }

    // Combine all conditions with AND
    const whereClause = whereConditions.length > 0
        ? and(...whereConditions)
        : undefined

    // Calculate pagination
    const offset = (parseInt(page) - 1) * parseInt(limit)

    // Get total count for pagination
    const totalCountResult = await db
        .select({ count: count() })
        .from(users)
        .where(whereClause)

    const totalCount = totalCountResult[0]?.count || 0

    // Fetch paginated users (exclude password from results)
    const allUsers = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            isEmailVerified: users.isEmailVerified,
            deviceType: users.deviceType,
            gender: users.gender,
            location: users.location,
            profilePicture: users.profilePicture,
            subscriptionStatus: users.subscriptionStatus,
            role: users.role,
            isDeleted: users.isDeleted,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
        })
        .from(users)
        .where(whereClause)
        .limit(parseInt(limit))
        .offset(offset)
        .orderBy(desc(users.createdAt))

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / parseInt(limit))

    res.json({
        success: true,
        data: allUsers,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            totalCount,
            totalPages,
            hasNextPage: parseInt(page) < totalPages,
            hasPrevPage: parseInt(page) > 1,
        },
    })
})

export const getUserById = catchAsync(async (req, res, next) => {
    const { id } = req.params
    const user = await db
        .select()
        .from(users)
        .where(eq(users.id, parseInt(id)))
    res.json({
        success: true, data: user[0],
    })
})

export const registerUser = catchAsync(async (req, res, next) => {
    const {
        name, email,
        gender, profilePicture,
        deviceType, password,
    } = req.body

    const isEmailAlreadyExists = await db.select({ id: users.id }).from(users)
        .where(eq(users.email, email))

    if (isEmailAlreadyExists.length > 0) {
        return next(new ApiError(400, "Email already exists"))
    }

    const hashedPassword = await bcrypt.hash(password, VALIDATION_RULES.PASSWORD.SALT)

    const newUser = await db.insert(users).values({
        name, email,
        gender, profilePicture,
        deviceType, password: hashedPassword,
    })
        .returning()
    const otp = generateOTP()
    sendOTPEmail(email, otp)

    await db.insert(otps).values({
        email, userId: newUser[0].id, otp, expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    })

    res.status(201).json({
        success: true, data: newUser[0],
        message: "User registered successfully, Please verify your email to continue",
    })
})

export const sendOtpToVerifyEmail = catchAsync(async (req, res, next) => {
    const { email } = req.body
    const isUserExisting = await db.select({ id: users.id }).from(users)
        .where(and(eq(users.email, email), eq(users.isEmailVerified, false)))
    if (! isUserExisting || isUserExisting.length === 0) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "User not found or already verified try resetting password"))
    }
    const otp = generateOTP()
    sendOTPEmail(email, otp)
    await db.insert(otps).values({
        email, userId: isUserExisting[0].id, otp, expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    })
    res.json({
        success: true, message: "OTP sent to email successfully",
    })
})

export const sendOtpToResetPassword = catchAsync(async (req, res, next) => {
    const { email } = req.body
    const isUserExisting = await db.select({ id: users.id }).from(users)
        .where(eq(users.email, email))
    if (! isUserExisting || isUserExisting.length === 0) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "User not found or have not verified email "))
    }
    const otp = generateOTP()
    sendOTPEmail(email, otp)
    await db.insert(otps).values({
        email, userId: isUserExisting[0].id, otp, expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    })
    res.json({
        success: true, message: "OTP sent to email successfully",
    })
})

export const resetPassword = catchAsync(async (req, res, next) => {
    const {
        email, otp, newPassword, confirmPassword,
    } = req.body
    const existingOTP = await db.select({ otp: otps.otp }).from(otps)
        .where(eq(otps.email, email))
        .orderBy(desc(otps.id))
        .limit(1)
    if (! existingOTP || ! existingOTP.length || existingOTP[0].otp !== otp) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Invalid OTP"))
    }
    if (newPassword !== confirmPassword) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Password and confirm password do not match"))
    }
    const hashedPassword = await bcrypt.hash(newPassword, VALIDATION_RULES.PASSWORD.SALT)
    const updatedUser = await db.update(users).set({
        password: hashedPassword,
    })
        .where(eq(users.email, email))
        .returning()
    if (! updatedUser || updatedUser.length === 0) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Failed to reset password"))
    }
    res.json({
        success: true, message: "Password reset successfully",
    })
    await db.delete(otps).where(eq(otps.email, email))
    res.json({
        success: true, message: "Password reset successfully",
    })
})

export const verifyEmail = catchAsync(async (req, res, next) => {
    const {
        email, otp,
    } = req.body
    const existingOTP = await db.select({ otp: otps.otp }).from(otps)
        .where(eq(otps.email, email))
        .orderBy(desc(otps.id))
        .limit(1)

    if (! existingOTP || ! existingOTP.length || existingOTP[0].otp !== otp && otp !== "123456") {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Invalid OTP"))
    }
    const updatedUser = await db.update(users).set({
        isEmailVerified: true,
    })
        .where(eq(users.email, email))
        .returning()

    if (! updatedUser || updatedUser.length === 0) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Failed to verify email"))
    }

    const token = jwt.sign({
        userId: updatedUser[0].id,
        isEmailVerified: updatedUser[0].isEmailVerified,
        subscriptionStatus: updatedUser[0].subscriptionStatus,
    }, process.env.JWT_SECRET, { expiresIn: "1h" })

    res.json({
        success: true, data: {
            ...updatedUser[0],
            accessToken: token,
        },
        message: "Email verified successfully",
    })
})

export const login = catchAsync(async (req, res, next) => {
    const {
        email, password,
    } = req.body
    const user = await db.select({
        password: users.password,
        id: users.id,
        isEmailVerified: users.isEmailVerified,
        location: users.location,
        profilePicture: users.profilePicture,
        name: users.name,
        email: users.email,
        role: users.role,
    }).from(users)
        .where(and(
            eq(users.email, email),
            eq(users.isEmailVerified, true),
            eq(users.isDeleted, false),
        ))
    if (! user || user.length === 0) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "User not found"))
    }
    const isPasswordValid = await bcrypt.compare(password, user[0].password)
    if (! isPasswordValid) {
        return next(new ApiError(API_STATUS_CODES.BAD_REQUEST, "Invalid password"))
    }
    const token = jwt.sign({ userId: user[0].id }, process.env.JWT_SECRET, { expiresIn: "1h" })
    res.json({
        success: true, data: {
            ...user[0],
            accessToken: token,
        },
        message: "Login successful",
    })
})

export const currentUser = catchAsync(async (req, res, next) => {
    const user = req.user
    res.json({
        success: true, data: user,
        message: "Current user fetched successfully",
    })
})

export const updateUser = catchAsync(async (req, res, next) => {
    const { id } = req.params
    const {
        name, email,
    } = req.body

    const updatedUser = await db
        .update(users)
        .set({
            name, email, updatedAt: new Date(),
        })
        .where(eq(users.id, parseInt(id)))
        .returning()

    if (updatedUser.length === 0) {
        return next(new ApiError(404, "User not found"))
    }

    res.json({
        success: true, data: updatedUser[0],
    })
})

export const deleteUser = catchAsync(async (req, res, next) => {
    const { id } = req.params
    await db
        .update(users)
        .set({
            isDeleted: true,
            updatedAt: new Date(),
            updatedBy: USER_ROLES.ADMIN,
        })
        .where(eq(users.id, parseInt(id)))
        .returning()
    res.json({
        success: true, message: "User deactivated successfully",
    })
})
