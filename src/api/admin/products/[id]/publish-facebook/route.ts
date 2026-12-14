import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { publishFacebookPostWorkflow } from "../../../../../workflows/publish-facebook-post"

export async function POST(req: MedusaRequest, res: MedusaResponse): Promise<void> {
  const { result } = await publishFacebookPostWorkflow(req.scope).run({
    input: { productId: req.params.id },
  })

  res.status(201).json({ post: { id: result.postId } })
}
