import Joi from "joi"

import { STREAK_RESULT_VALUES } from "../../constants/streak.constants.js"

export const updateStreakStatusSchema = Joi.object({
    status: Joi.string()
        .valid(...STREAK_RESULT_VALUES)
        .required()
        .messages({
            "any.only": `Status must be one of: ${STREAK_RESULT_VALUES.join(", ")}`,
            "any.required": "Status is required",
        }),
})
