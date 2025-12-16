import "dotenv/config"
import { URL } from "url"

import { Client } from "pg"

import logger from "../utils/logger.js"

const createDatabase = async () => {
    // Parse DATABASE_URL to get connection details
    const databaseUrl = process.env.DATABASE_URL

    if (! databaseUrl) {
        logger.error("DATABASE_URL is not set in .env file")
        process.exit(1)
    }

    // Parse the database URL to extract database name
    const url = new URL(databaseUrl.replace("postgres://", "http://"))
    const dbName = url.pathname.slice(1) // Remove leading '/'

    // Create connection to default 'postgres' database to create our target database
    const adminUrl = databaseUrl.replace(`/${dbName}`, "/postgres")

    const client = new Client({
        connectionString: adminUrl,
        ssl: true,
    })

    try {
        await client.connect()
        logger.info("Connected to PostgreSQL server")

        // Check if database exists
        const checkDbQuery = `
      SELECT 1 FROM pg_database WHERE datname = $1
    `
        const dbExists = await client.query(checkDbQuery, [dbName])

        if (dbExists.rows.length > 0) {
            logger.info(`Database "${dbName}" already exists`)
            await client.end()
            return
        }

        // Create the database
        await client.query(`CREATE DATABASE ${dbName}`)
        logger.info(`Database "${dbName}" created successfully`)

        await client.end()
    } catch (error) {
        logger.error(`Error creating database:`, error.message)
        await client.end()
        process.exit(1)
    }
}

createDatabase()
