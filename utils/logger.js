import winston from "winston"
import DailyRotateFile from "winston-daily-rotate-file"

const {
    combine, timestamp, printf, colorize, errors, json,
} = winston.format

// Define log levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
}

// Define colors for each level
const colors = {
    error: "red",
    warn: "yellow",
    info: "green",
    http: "magenta",
    debug: "blue",
}

// Tell winston to use colors
winston.addColors(colors)

// Determine log level based on environment
const getLogLevel = () => {
    const env = process.env.NODE_ENV || "development"
    const logLevel = process.env.LOG_LEVEL || (env === "production" ? "info" : "debug")
    return logLevel
}

// Custom format for console (colored)
const JSON_INDENT_SPACES = 2
const consoleFormat = printf(({
    level, message, timestamp, stack, ...meta
}) => {
    const metaString = Object.keys(meta).length
        ? JSON.stringify(meta, null, JSON_INDENT_SPACES)
        : ""
    return `${timestamp} [${level}]: ${stack || message} ${metaString}`
})

// Custom format for file (JSON)
const fileFormat = combine(
    timestamp(),
    errors({ stack: true }),
    json(),
)

// Create transports array
const transports = []

// Console transport (always enabled, colored in development)
if (process.env.NODE_ENV !== "production") {
    transports.push(
        new winston.transports.Console({
            format: combine(
                colorize({ all: true }),
                timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
                consoleFormat,
            ),
        }),
    )
} else {
    // Production console (no colors, JSON format)
    transports.push(
        new winston.transports.Console({
            format: combine(
                timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
                json(),
            ),
        }),
    )
}

// File transports (only in production or if LOG_TO_FILE is enabled)
if (process.env.NODE_ENV === "production" || process.env.LOG_TO_FILE === "true") {
    // Error log file
    transports.push(
        new DailyRotateFile({
            filename: "logs/error-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            level: "error",
            format: fileFormat,
            maxSize: "20m",
            maxFiles: "14d",
            zippedArchive: true,
        }),
    )

    // Combined log file (all levels)
    transports.push(
        new DailyRotateFile({
            filename: "logs/combined-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            format: fileFormat,
            maxSize: "20m",
            maxFiles: "14d",
            zippedArchive: true,
        }),
    )
}

// Create the logger
const logger = winston.createLogger({
    level: getLogLevel(),
    levels,
    format: combine(
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        errors({ stack: true }),
    ),
    transports,
    // Don't exit on handled exceptions
    exitOnError: false,
})

// Create a stream object for Morgan HTTP logger (if needed in future)
logger.stream = {
    write: (message) => {
        logger.http(message.trim())
    },
}

export default logger
