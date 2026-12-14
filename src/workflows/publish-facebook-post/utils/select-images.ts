import { PostProduct } from "../types"

// Product gallery first, then the thumbnail
export function selectPostImages(product: PostProduct): string[] {
  const productImages = (product.images ?? []).map((image) => image.url).filter((url): url is string => !!url)
  if (productImages.length > 0) {
    return productImages
  }
  return product.thumbnail ? [product.thumbnail] : []
}
