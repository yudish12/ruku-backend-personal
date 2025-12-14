import {
    API_STATUS_CODES, API_GENERIC_MESSAGES,
} from "../config/error.js"

/**
 * Validation middleware factory
 * @param {Joi.Schema} schema - Joi validation schema
 * @param {string} source - Where to validate from: 'body', 'query', 'params'
 * @returns {Function} Express middleware
 */
export const validate = (schema, source = "body") => {
    return (req, res, next) => {
        const dataToValidate = req[source]
        const {
            error, value,
        } = schema.validate(dataToValidate, {
            abortEarly: false, // Return all errors, not just the first one
            stripUnknown: true, // Remove unknown fields
            convert: true, // Convert types (e.g., string to number)
        })

        if (error) {
            const errorMessages = error.details.map((detail) => detail.message)

            return res.status(API_STATUS_CODES.BAD_REQUEST).json({
                success: false,
                message: API_GENERIC_MESSAGES.VALIDATION_ERROR,
                errors: errorMessages,
            })
        }

        // Replace the request data with validated and sanitized data
        // For 'query', store in a separate property since req.query is read-only in Express 5
        if (source === "query") {
            req.validatedQuery = value
        } else {
            req[source] = value
        }
        next()
    }
}
