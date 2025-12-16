import "dotenv/config"
import pkg from "pg"

const { Client } = pkg

async function enablePgTrgm() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: true,
    })

    try {
        await client.connect()
        console.log("Connected to database...")

        // Enable pg_trgm extension
        await client.query("CREATE EXTENSION IF NOT EXISTS pg_trgm;")
        console.log("✅ pg_trgm extension enabled successfully!")
    } catch (error) {
        console.error("❌ Error enabling pg_trgm extension:", error)
        process.exit(1)
    } finally {
        await client.end()
    }
}

enablePgTrgm()
