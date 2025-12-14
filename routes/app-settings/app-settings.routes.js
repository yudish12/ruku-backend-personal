import express from "express"

import { getAppSettings, updateAppSettings } from "../../controllers/app-settings/app-settings.controller"
import { adminAuth, authenticate } from "../../middlewares/auth.middleware"
import { validate } from "../../middlewares/validate.middleware"
import { appSettingsSchema } from "../../schemas/common"

const router = express.Router()

router.get("/", getAppSettings)
router.patch("/:id", authenticate, adminAuth, validate(appSettingsSchema), updateAppSettings)

export default router
