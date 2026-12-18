import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { SETTINGS_MODULE } from "../../modules/settings"
import { SettingValues } from "../../modules/settings/constants"
import SettingsModuleService from "../../modules/settings/service"

const pickKeys = (values: SettingValues, keys: string[]): SettingValues =>
  Object.fromEntries(keys.map((key) => [key, values[key as keyof SettingValues] ?? ""]))

const updateSettingsStep = createStep(
  "update-settings",
  async (values: SettingValues, { container }) => {
    const settings = container.resolve<SettingsModuleService>(SETTINGS_MODULE)
    const previousValues = pickKeys(await settings.getValues(), Object.keys(values))

    await settings.setValues(values)
    return new StepResponse(await settings.getValues(), previousValues)
  },
  async (previousValues, { container }) => {
    if (previousValues) {
      await container.resolve<SettingsModuleService>(SETTINGS_MODULE).setValues(previousValues)
    }
  }
)

export const updateSettingsWorkflow = createWorkflow("update-settings", (values: SettingValues) => {
  const settings = updateSettingsStep(values)
  return new WorkflowResponse(settings)
})
