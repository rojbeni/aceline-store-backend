import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { generateProductHandleWorkflow } from "../../../../../workflows/generate-product-handle"

export async function POST(req: MedusaRequest, res: MedusaResponse): Promise<void> {
  const { result } = await generateProductHandleWorkflow(req.scope).run({
    input: { productId: req.params.id },
  })

  res.json({ product: { id: req.params.id, handle: result.handle } })
}
