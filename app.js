import http from "http"

import cors from "cors"
import express from "express"

import { corsConfig } from "./config/cors.config.js"
import { API_PREFIXES } from "./config/index.js"
import globalErrorHandler from "./middlewares/error.middleware.js"
import { requestLogger } from "./middlewares/logger.middleware.js"
import {
    apiLimiter,
    authLimiter,
    helmetConfig,
    hppProtection,
    xssProtection,
} from "./middlewares/security.middleware.js"
import { ROUTES } from "./routes/index.js"
import { ApiError } from "./utils/api-error.js"

const app = express()
const server = http.createServer(app)

// Security middleware - should be early in the chain
app.use(helmetConfig) // Set security headers
app.use(cors(corsConfig))

// Body parsers
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({
    extended: true, limit: "16kb",
}))

// Security: XSS & HPP protection (after body parsers)
app.use(xssProtection) // Sanitize user input (custom middleware compatible with Express 5)
app.use(hppProtection) // Prevent HTTP Parameter Pollution

// Rate limiting (after body parsers)
app.use(apiLimiter) // Global rate limiting

// Logging
app.use(requestLogger)

app.get("/health", (req, res) => {
    res.send("OK")
})

// Apply stricter rate limiting to auth routes
app.use(`${API_PREFIXES.V1}/aladhan`, ROUTES.ALADHAN_ROUTER)
app.use(`${API_PREFIXES.V1}/users`, authLimiter, ROUTES.USER_AUTH_ROUTER)
app.use(`${API_PREFIXES.V1}/streaks`, authLimiter, ROUTES.STREAKS_ROUTER)
app.use(`${API_PREFIXES.V1}/app-settings`, authLimiter, ROUTES.APP_SETTINGS_ROUTER)

// 404 handler for unmatched routes (must be before error handler)
app.use((req, res, next) => {
    const error = new ApiError(
        404,
        `Route ${req.originalUrl} not found on this server`,
    )
    next(error)
})

// Global error handler (must be last)
app.use(globalErrorHandler)

export { app, server }
