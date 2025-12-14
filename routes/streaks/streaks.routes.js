import express from "express"

import { getStreak, updateStreakStatus } from "../../controllers/streak-controllers/streak.controllers.js"
import { authenticate } from "../../middlewares/auth.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import { updateStreakStatusSchema } from "../../schemas/streak/streak.js"

const router = express.Router()

router.use(authenticate)

router.get("/", authenticate, getStreak)
router.patch("/", authenticate, validate(updateStreakStatusSchema), updateStreakStatus)

export default router
