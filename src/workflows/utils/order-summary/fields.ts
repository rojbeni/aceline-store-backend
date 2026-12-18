// The order module computes totals from line items and shipping methods, but only from the fields
// selected on them: selecting e.g. "items.title" alone drops "unit_price" and every total comes out 0.
// So the relations are loaded in full.
export const ORDER_SUMMARY_FIELDS = [
  "id",
  "display_id",
  "email",
  "created_at",
  "currency_code",
  // Not "subtotal": since Medusa 2.x it includes shipping, which is listed on its own line
  "item_subtotal",
  "shipping_total",
  "discount_total",
  "total",
  "shipping_address.*",
  "items.*",
  "items.tax_lines.*",
  "items.adjustments.*",
  "shipping_methods.*",
  "shipping_methods.tax_lines.*",
  "shipping_methods.adjustments.*",
]
