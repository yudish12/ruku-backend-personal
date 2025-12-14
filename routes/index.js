import aladhanRouter from "./aladhan/timings.routes.js"
import appSettingsRouter from "./app-settings/app-settings.routes.js"
import userAuthRouter from "./auth-routes/user.routes.js"
import streaksRouter from "./streaks/streaks.routes.js"

export const ROUTES = {
    USER_AUTH_ROUTER: userAuthRouter,
    ALADHAN_ROUTER: aladhanRouter,
    STREAKS_ROUTER: streaksRouter,
    APP_SETTINGS_ROUTER: appSettingsRouter,
}
