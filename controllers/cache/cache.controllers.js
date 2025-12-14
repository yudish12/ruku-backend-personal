import { cacheStore, CACHE_DURATION } from "../../config/cache.config.js"

/**
 * Set cache with key, value, and optional duration
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} duration - Duration in milliseconds (default: 10 minutes)
 * @returns {object} Cache metadata { key, expiresAt, createdAt, duration }
 */
export const setCache = (key, value, duration = CACHE_DURATION.DEFAULT) => {
    if (! key) {
        throw new Error("Cache key is required")
    }

    if (value === undefined) {
        throw new Error("Cache value is required")
    }

    const now = Date.now()
    const expiresAt = now + duration

    cacheStore.set(key, {
        value,
        expiresAt,
        createdAt: now,
    })

    return {
        key,
        expiresAt,
        createdAt: now,
        duration,
    }
}

/**
 * Get cache by key
 * @param {string} key - Cache key
 * @returns {any|null} Cached value or null if not found/expired
 */
export const getCache = (key) => {
    if (! key) {
        return null
    }

    // Check if cache exists
    if (! cacheStore.has(key)) {
        return null
    }

    const cacheEntry = cacheStore.get(key)

    // Check if cache is expired
    if (Date.now() > cacheEntry.expiresAt) {
        // Remove expired cache
        cacheStore.delete(key)
        return null
    }

    return cacheEntry.value
}

/**
 * Get cache entry with metadata
 * @param {string} key - Cache key
 * @returns {object|null}
 * { value, expiresAt, createdAt, timeRemaining } or null if not found/expired
 */
export const getCacheWithMeta = (key) => {
    if (! key) {
        return null
    }

    if (! cacheStore.has(key)) {
        return null
    }

    const cacheEntry = cacheStore.get(key)
    const now = Date.now()

    // Check if cache is expired
    if (now > cacheEntry.expiresAt) {
        cacheStore.delete(key)
        return null
    }

    return {
        value: cacheEntry.value,
        expiresAt: cacheEntry.expiresAt,
        createdAt: cacheEntry.createdAt,
        timeRemaining: Math.round((cacheEntry.expiresAt - now) / 1000),
    }
}

/**
 * Check if cache exists and is valid
 * @param {string} key - Cache key
 * @returns {boolean} True if cache exists and is not expired
 */
export const hasCache = (key) => {
    if (! key || ! cacheStore.has(key)) {
        return false
    }

    const cacheEntry = cacheStore.get(key)

    if (Date.now() > cacheEntry.expiresAt) {
        cacheStore.delete(key)
        return false
    }

    return true
}

/**
 * Get all cache entries (non-expired only)
 * @returns {object} Object with cache keys and their values
 */
export const getAllCache = () => {
    const allCache = {}
    const now = Date.now()

    for (const [key, entry] of cacheStore.entries()) {
        if (now <= entry.expiresAt) {
            allCache[key] = entry.value
        } else {
            // Clean up expired entry
            cacheStore.delete(key)
        }
    }

    return allCache
}

/**
 * Get all cache entries with metadata
 * @returns {object} Object with cache keys and their full entries
 */
export const getAllCacheWithMeta = () => {
    const allCache = {}
    const now = Date.now()

    for (const [key, entry] of cacheStore.entries()) {
        if (now <= entry.expiresAt) {
            allCache[key] = {
                value: entry.value,
                expiresAt: entry.expiresAt,
                createdAt: entry.createdAt,
                timeRemaining: Math.round((entry.expiresAt - now) / 1000),
            }
        } else {
            cacheStore.delete(key)
        }
    }

    return allCache
}

/**
 * Delete cache by key
 * @param {string} key - Cache key
 * @returns {boolean} True if deleted, false if not found
 */
export const deleteCache = (key) => {
    if (! key) {
        return false
    }

    return cacheStore.delete(key)
}

/**
 * Clear all cache
 * @returns {number} Number of entries cleared
 */
export const clearCache = () => {
    const count = cacheStore.size
    cacheStore.clear()
    return count
}

/**
 * Get cache statistics
 * @returns {object} { totalEntries, expiredEntries, activeEntries, entries[] }
 */
export const getCacheStats = () => {
    const now = Date.now()
    const stats = {
        totalEntries: cacheStore.size,
        expiredEntries: 0,
        activeEntries: 0,
        entries: [],
    }

    for (const [key, entry] of cacheStore.entries()) {
        const isExpired = now > entry.expiresAt

        if (isExpired) {
            stats.expiredEntries++
        } else {
            stats.activeEntries++
        }

        stats.entries.push({
            key,
            createdAt: entry.createdAt,
            expiresAt: entry.expiresAt,
            status: isExpired ? "expired" : "active",
            timeRemaining: isExpired ? 0 : Math.round((entry.expiresAt - now) / 1000),
            size: JSON.stringify(entry.value).length,
        })
    }

    return stats
}

/**
 * Clean expired cache entries
 * @returns {number} Number of entries cleaned
 */
export const cleanExpiredCache = () => {
    const now = Date.now()
    let cleanedCount = 0

    for (const [key, entry] of cacheStore.entries()) {
        if (now > entry.expiresAt) {
            cacheStore.delete(key)
            cleanedCount++
        }
    }

    return cleanedCount
}
