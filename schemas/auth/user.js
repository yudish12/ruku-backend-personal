import Joi from "joi"

import { SUBSCRIPTION_STATUSES } from "../../constants/subscriptions.constants.js"
import {
    VALIDATION_RULES, USER_DEVICE_TYPES, USER_GENDERS,
} from "../../constants/user.constants.js"
import { paginationSchema } from "../common.js"

export const signupSchema = Joi.object({
    name: Joi.string().alphanum()
        .min(VALIDATION_RULES.NAME.MIN)
        .max(VALIDATION_RULES.NAME.MAX)
        .required(),
    email: Joi.string().email()
        .required(),
    password: Joi.string().pattern(VALIDATION_RULES.PASSWORD.REGEX),
    gender: Joi.string().valid(...Object.values(USER_GENDERS))
        .optional(),
    profilePicture: Joi.string().uri()
        .optional(),
    deviceType: Joi.string().valid(...Object.values(USER_DEVICE_TYPES)),
})

export const otpSendingSchema = Joi.object({
    email: Joi.string().email()
        .required(),
})

export const verifyEmailSchema = Joi.object({
    email: Joi.string().email()
        .required(),
    otp: Joi.string().length(VALIDATION_RULES.OTP.LENGTH)
        .required(),
})

export const loginSchema = Joi.object({
    email: Joi.string().email()
        .required(),
    password: Joi.string().pattern(VALIDATION_RULES.PASSWORD.REGEX)
        .required(),
})

export const getAllUsersSchema = Joi.object({
    // Pagination and search from common schema
    page: paginationSchema.extract("page"),
    limit: paginationSchema.extract("limit"),
    query: paginationSchema.extract("query"),
    // Quick filters
    subscriptionStatus: Joi.string().valid(...Object.values(SUBSCRIPTION_STATUSES))
        .optional(),
    gender: Joi.string().valid(...Object.values(USER_GENDERS))
        .optional(),
    isDeleted: Joi.boolean().optional(),
    deviceType: Joi.string().valid(...Object.values(USER_DEVICE_TYPES))
        .optional(),
})
