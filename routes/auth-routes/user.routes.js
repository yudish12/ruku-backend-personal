import express from "express"

import {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    registerUser,
    login,
    verifyEmail,
    currentUser,
    sendOtpToVerifyEmail,
    sendOtpToResetPassword,
} from "../../controllers/user-controllers/user.controller.js"
import { adminAuth, authenticate } from "../../middlewares/auth.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import {
    loginSchema, signupSchema, verifyEmailSchema,
    otpSendingSchema, getAllUsersSchema,
} from "../../schemas/auth/user.js"

const router = express.Router()

router.post("/register", validate(signupSchema), registerUser)
router.post("/login", validate(loginSchema), login)
router.post("/send-otp-to-verify-email", validate(otpSendingSchema), sendOtpToVerifyEmail)
router.post("/send-otp-to-reset-password", validate(otpSendingSchema), sendOtpToResetPassword)
router.post("/verify-email", validate(verifyEmailSchema), verifyEmail)
router.get("/current-user", authenticate, currentUser)

router.use(authenticate, adminAuth)
router.get("/", validate(getAllUsersSchema, "query"), getAllUsers)
router.get("/:id", getUserById)
router.put("/:id", updateUser)
router.delete("/:id", deleteUser)

export default router
