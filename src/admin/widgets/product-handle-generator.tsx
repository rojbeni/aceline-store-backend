import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { Button, Container, Heading, Text, toast } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"

const generateProductHandle = async (productId: string): Promise<string> => {
  const response = await fetch(`/admin/products/${productId}/generate-handle`, {
    method: "POST",
    credentials: "include",
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.message ?? "Erreur lors de la génération du handle")
  }
  return body.product.handle
}

const ProductHandleGenerator = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const queryClient = useQueryClient()

  const generate = useMutation({
    mutationFn: () => generateProductHandle(product.id),
    onSuccess: (handle) => {
      toast.success("Handle mis à jour", { description: `/${handle}` })
      // Reloads the product so the new handle is shown
      queryClient.invalidateQueries()
    },
    onError: (error: Error) => toast.error("Erreur", { description: error.message }),
  })

  return (
    <Container className="space-y-3 px-6 py-4">
      <div>
        <Heading level="h2">Handle</Heading>
        <Text size="small" className="text-ui-fg-subtle break-all">/{product.handle}</Text>
      </div>
      <Text size="xsmall" className="text-ui-fg-muted">
        Les anciens liens vers ce produit (Facebook, partages) ne fonctionneront plus.
      </Text>
      <Button variant="secondary" size="small" isLoading={generate.isPending} onClick={() => generate.mutate()}>
        Générer un handle aléatoire
      </Button>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.side.after",
})

export default ProductHandleGenerator
