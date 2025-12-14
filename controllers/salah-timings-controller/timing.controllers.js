import axios from "axios"

import { ALADHAN_CONFIG } from "../../config/aladha.config.js"
import { catchAsync } from "../../utils/catch-async.js"

export const getTimings = catchAsync(async (req, res, next) => {
    const {
        lat, lng, date,
    } = req.query

    const timings = await axios.get(`${ALADHAN_CONFIG.BASE_URL}/timings/${date}?latitude=${lat}&longitude=${lng}`)
    res.json({
        success: true,
        data: timings.data.data.timings,
    })
})
