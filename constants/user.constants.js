export const USER_ROLES = {
    ADMIN: "admin",
    USER: "user",
    SYSTEM: "system",
}

export const USER_GENDERS = {
    MALE: "male",
    FEMALE: "female",
    OTHER: "other",
}

export const VALIDATION_RULES = {
    PASSWORD: {
        SALT: 10,
        REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        MIN: 8,
    },
    EMAIL: {
        REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    NAME: {
        MIN: 3,
        MAX: 30,
    },
    OTP: {
        LENGTH: 6,
        MIN: 100000,
        MAX: 999999,
    },
}

export const USER_DEVICE_TYPES = {
    IPAD: "ipad",
    IPHONE: "iphone",
    ANDROID: "android",
    WINDOWS: "windows",
    MAC: "mac",
    LINUX: "linux",
    OTHER: "other",
}
