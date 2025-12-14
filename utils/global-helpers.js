import { VALIDATION_RULES } from "../constants/user.constants.js"

export const generateOTP = () => {
    return Math.floor(VALIDATION_RULES.OTP.MIN +
        Math.random() * (VALIDATION_RULES.OTP.MAX - VALIDATION_RULES.OTP.MIN))
}
