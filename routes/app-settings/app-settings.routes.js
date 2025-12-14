import express from "express"

import { getAppSettings, updateAppSettings } from "../../controllers/app-settings/app-settings.controller.js"
import { adminAuth, authenticate } from "../../middlewares/auth.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import { appSettingsSchema } from "../../schemas/common.js"

const router = express.Router()

router.get("/", getAppSettings)
router.patch("/:id", authenticate, adminAuth, validate(appSettingsSchema), updateAppSettings)

export default router
