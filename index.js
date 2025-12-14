// Load environment variables first, before any other imports
import "dotenv/config"

import { server } from "./app.js"
import { config } from "./config/index.js"
import { connectDB, closeDB } from "./db/index.js"
import logger from "./utils/logger.js"

connectDB()
    .then(() => {
        server.listen(config.PORT || 8000, () => {
            logger.info(`⚙️ Server is running at port : ${config.PORT}`)
            logger.info(`Environment: ${config.NODE_ENV}`)
            logger.info(`Log Level: ${config.LOG_LEVEL}`)
        })
    })
    .catch((err) => {
        logger.error("Database connection failed !!!", {
            error: err.message, stack: err.stack,
        })
        process.exit(1)
    })

// Graceful shutdown
process.on("SIGTERM", async () => {
    logger.info("SIGTERM signal received: closing HTTP server")
    server.close(async () => {
        await closeDB()
        logger.info("Server closed gracefully")
        process.exit(0)
    })
})

process.on("SIGINT", async () => {
    logger.info("SIGINT signal received: closing HTTP server")
    server.close(async () => {
        await closeDB()
        logger.info("Server closed gracefully")
        process.exit(0)
    })
})

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    logger.error("Unhandled Rejection at Promise", {
        promise,
        reason,
        stack: reason?.stack,
    })
})

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
    logger.error("Uncaught Exception", {
        error: error.message,
        stack: error.stack,
    })
    process.exit(1)
})
