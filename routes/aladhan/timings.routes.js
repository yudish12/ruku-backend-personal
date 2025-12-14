import express from "express"

import { getTimings } from "../../controllers/salah-timings-controller/timing.controllers.js"

const router = express.Router()

router.get("/timings", getTimings)

export default router
