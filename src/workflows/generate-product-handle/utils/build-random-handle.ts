import { randomInt } from "node:crypto"
import { toHandle } from "@medusajs/framework/utils"

const SUFFIX_LENGTH = 6
const SUFFIX_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789"
// Used when the title has no latin characters to slugify (e.g. an Arabic title)
const FALLBACK_SLUG = "produit"

function buildRandomSuffix(): string {
  return Array.from({ length: SUFFIX_LENGTH }, () => SUFFIX_ALPHABET[randomInt(SUFFIX_ALPHABET.length)]).join("")
}

// Readable slug from the title plus a random suffix, e.g. "nike-air-max-90-7f3k2q"
export function buildRandomHandle(title: string): string {
  const slug = toHandle(title).replace(/^-+|-+$/g, "") || FALLBACK_SLUG
  return `${slug}-${buildRandomSuffix()}`
}
