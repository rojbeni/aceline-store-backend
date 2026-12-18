import { model } from "@medusajs/framework/utils"

// Key/value store for settings admins can change without a redeploy. Never store secrets here:
// values are plain text, readable by every admin user and included in database backups.
const Setting = model.define("setting", {
  id: model.id().primaryKey(),
  key: model.text().unique(),
  value: model.text(),
})

export default Setting
