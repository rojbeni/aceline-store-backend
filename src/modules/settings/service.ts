import { MedusaService } from "@medusajs/framework/utils"
import { SettingKey, SettingValues } from "./constants"
import Setting from "./models/setting"

export default class SettingsModuleService extends MedusaService({ Setting }) {
  async getValues(): Promise<SettingValues> {
    const settings = await this.listSettings()
    return Object.fromEntries(settings.map((setting) => [setting.key, setting.value]))
  }

  // Empty values count as unset, so clearing a field in the admin disables the feature
  async getValue(key: SettingKey): Promise<string | undefined> {
    const [setting] = await this.listSettings({ key })
    return setting?.value || undefined
  }

  async setValues(values: SettingValues): Promise<void> {
    const existing = await this.listSettings({ key: Object.keys(values) })
    const idByKey = new Map(existing.map((setting) => [setting.key, setting.id]))
    const entries = Object.entries(values).map(([key, value]) => ({ key, value: value ?? "" }))

    const newEntries = entries.filter(({ key }) => !idByKey.has(key))
    const updatedEntries = entries
      .filter(({ key }) => idByKey.has(key))
      .map(({ key, value }) => ({ id: idByKey.get(key) as string, value }))

    await this.createSettings(newEntries)
    await this.updateSettings(updatedEntries)
  }
}
