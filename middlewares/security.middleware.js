import rateLimit from "express-rate-limit"
import helmet from "helmet"
import hpp from "hpp"

// Rate limiting middleware
export const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
})

// Stricter rate limiting for authentication routes
export const authLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: "Too many authentication attempts, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false, // Count successful requests too
})

// API rate limiter (more permissive)
export const apiLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 200, // Limit each IP to 200 requests per windowMs
    message: "Too many API requests, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
})

// Helmet for security headers
export const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
})

// XSS protection middleware (compatible with Express 5)
// Note: Only sanitizes req.body as req.query and req.params are read-only in Express 5
// Query and params are protected by Helmet XSS headers and Joi validation
export const xssProtection = (req, res, next) => {
    // Sanitize request body (writable in Express)
    if (req.body && typeof req.body === "object") {
        req.body = sanitizeObject(req.body)
    }

    next()
}

// Recursively sanitize objects and strings (returns new object)
const sanitizeObject = (obj) => {
    if (typeof obj === "string") {
        return sanitizeString(obj)
    }

    if (Array.isArray(obj)) {
        return obj.map(item => sanitizeObject(item))
    }

    if (obj && typeof obj === "object") {
        const sanitized = {}
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                sanitized[key] = sanitizeObject(obj[key])
            }
        }
        return sanitized
    }

    return obj
}

// Sanitize string to prevent XSS attacks
const sanitizeString = (str) => {
    if (typeof str !== "string") return str

    return str
        .replace(/[<>]/g, "") // Remove < and >
        .replace(/javascript:/gi, "") // Remove javascript: protocol
        .replace(/on\w+=/gi, "") // Remove event handlers like onclick=
        .trim()
}

// HTTP Parameter Pollution protection
export const hppProtection = hpp()

// Input sanitization helper (for manual sanitization if needed)
export const sanitizeInput = (input) => {
    if (typeof input === "string") {
        // Remove any potential SQL injection patterns (additional layer)
        return input.replace(/[<>'"`;()]/g, "")
    }
    return input
}
