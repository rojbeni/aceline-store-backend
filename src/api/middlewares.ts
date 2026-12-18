import { defineMiddlewares, validateAndTransformBody } from "@medusajs/framework/http"
import { UpdateSettingsSchema } from "./admin/settings/validators"
import { recordHttpMetrics } from "./metrics/http-middlewares"

export default defineMiddlewares({
  routes: [
    {
      matcher: "/*",
      middlewares: [recordHttpMetrics],
    },
    {
      matcher: "/admin/settings",
      method: "POST",
      middlewares: [validateAndTransformBody(UpdateSettingsSchema)],
    },
  ],
})
