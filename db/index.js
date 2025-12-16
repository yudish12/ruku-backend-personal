import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { config } from "../config/index.js"
import logger from "../utils/logger.js"

// Create a connection pool
const pool = new Pool({
    connectionString: config.DATABASE_URL,
    ssl: true,
})

// Create Drizzle instance
export const db = drizzle(pool)

// Connection function to test the database connection
export const connectDB = async () => {
    try {
    // Test the connection
        const client = await pool.connect()
        logger.info("Database connected successfully")
        client.release()
        return db
    } catch (error) {
        logger.error("Database connection failed:", error)
        throw error
    }
}

// Graceful shutdown
export const closeDB = async () => {
    await pool.end()
    logger.info("Database connection closed")
}
