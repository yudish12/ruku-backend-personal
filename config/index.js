// dotenv is configured in index.js before this module is imported

export const API_PREFIXES = {
    V1: "/api/v1",
}

// Validate required environment variables
const requiredEnvVars = ["DATABASE_URL"]

for (const envVar of requiredEnvVars) {
    if (! process.env[envVar] || process.env[envVar].trim() === "") {
        // Use console.error here because logger might not be initialized yet
        console.error(
            `❌ Error: ${envVar} is not set or is empty in your .env file`,
        )
        console.error(
            `Please set ${envVar} in your .env file.\n` +
                `Example for DATABASE_URL: DATABASE_URL=postgresql://user:password@localhost:5432/dbname`,
        )
        process.exit(1)
    }
}

const DEFAULT_PORT = 8000

export const config = {
    PORT: process.env.PORT || DEFAULT_PORT,
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV || "development",
    LOG_LEVEL: process.env.LOG_LEVEL || (process.env.NODE_ENV === "production" ? "info" : "debug"),
}
