import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SETTINGS_MODULE } from "../../../modules/settings"
import SettingsModuleService from "../../../modules/settings/service"
import { updateSettingsWorkflow } from "../../../workflows/update-settings"
import { UpdateSettingsBody } from "./validators"

export async function GET(req: MedusaRequest, res: MedusaResponse): Promise<void> {
  const settings = await req.scope.resolve<SettingsModuleService>(SETTINGS_MODULE).getValues()
  res.json({ settings })
}

export async function POST(req: MedusaRequest<UpdateSettingsBody>, res: MedusaResponse): Promise<void> {
  const { result: settings } = await updateSettingsWorkflow(req.scope).run({ input: req.validatedBody })
  res.json({ settings })
}
