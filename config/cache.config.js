// In-memory cache store
// Structure: { key: { value: any, expiresAt: timestamp, createdAt: timestamp } }
export const cacheStore = new Map()

// Cache duration constants (in milliseconds)
export const CACHE_DURATION = {
    DEFAULT: 10 * 60 * 1000, // 10 minutes
    SHORT: 5 * 60 * 1000, // 5 minutes
    MEDIUM: 30 * 60 * 1000, // 30 minutes
    LONG: 60 * 60 * 1000, // 1 hour
    EXTRA_LONG: 24 * 60 * 60 * 1000, // 24 hours
}
