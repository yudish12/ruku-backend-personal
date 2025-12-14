import logger from "../utils/logger.js"

const requestLogger = (req, res, next) => {
    const start = Date.now()

    // Log request details
    const requestInfo = {
        method: req.method,
        url: req.originalUrl || req.url,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get("user-agent"),
    }

    if (Object.keys(req.query).length > 0) {
        requestInfo.query = req.query
    }

    if (req.body && Object.keys(req.body).length > 0) {
        // Don't log sensitive fields
        const sanitizedBody = { ...req.body }
        if (sanitizedBody.password) {
            sanitizedBody.password = "[REDACTED]"
        }
        if (sanitizedBody.token) {
            sanitizedBody.token = "[REDACTED]"
        }
        requestInfo.body = sanitizedBody
    }

    logger.http("Incoming Request", requestInfo)

    // Log response when it finishes
    res.on("finish", () => {
        const duration = Date.now() - start
        const responseInfo = {
            method: req.method,
            url: req.originalUrl || req.url,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
        }

        if (res.statusCode >= 500) {
            logger.error("Request Error", responseInfo)
        } else if (res.statusCode >= 400) {
            logger.warn("Request Warning", responseInfo)
        } else {
            logger.http("Request Completed", responseInfo)
        }
    })

    next()
}

export { requestLogger }
