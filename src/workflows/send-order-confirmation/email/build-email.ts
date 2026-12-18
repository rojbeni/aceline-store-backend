import { NotificationContent } from "@medusajs/framework/types"
import { BODY_FONT, BRAND_NAME, COLORS, CONTACT, FONTS_STYLESHEET_URL } from "./brand"
import { formatMoney } from "../../utils/order-summary/format"
import {
  renderCallToAction,
  renderDelivery,
  renderFooter,
  renderHeader,
  renderHero,
  renderItems,
  renderReassurance,
  renderTotals,
} from "./sections"
import { OrderConfirmation } from "./types"

const EMAIL_WIDTH = 600

// Table layout with inline styles: Gmail strips most <style> rules and Outlook ignores flexbox
const wrapInLayout = (title: string, rows: string): string => `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <link href="${FONTS_STYLESHEET_URL}" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background:${COLORS.page};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page};">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:${EMAIL_WIDTH}px;background:${COLORS.card};border-radius:12px;overflow:hidden;font-family:${BODY_FONT};color:${COLORS.ink};">
        ${rows}
      </table>
    </td></tr>
  </table>
</body>
</html>`

function buildHtml(order: OrderConfirmation, subject: string): string {
  return wrapInLayout(
    subject,
    [
      renderHeader(),
      renderHero(order),
      renderItems(order),
      renderTotals(order),
      renderDelivery(order),
      renderCallToAction(order.orderUrl),
      renderReassurance(),
      renderFooter(),
    ].join("")
  )
}

// Plain-text part for clients that block HTML; sending both also helps with spam filters
function buildText(order: OrderConfirmation): string {
  const money = (amount: number) => formatMoney(amount, order.currencyCode)
  return [
    order.firstName ? `Merci ${order.firstName} !` : "Merci pour votre commande !",
    `Commande #${order.orderNumber} confirmée.`,
    "",
    ...order.items.map((item) => `- ${item.quantity} × ${item.title} : ${money(item.total)}`),
    "",
    `Livraison : ${order.shippingTotal > 0 ? money(order.shippingTotal) : "offerte"}`,
    `Total : ${money(order.total)}`,
    "",
    `Voir ma commande : ${order.orderUrl}`,
    `Une question ? ${CONTACT.phoneLabel} · WhatsApp ${CONTACT.whatsappUrl}`,
  ].join("\n")
}

export function buildOrderConfirmationEmail(order: OrderConfirmation): NotificationContent {
  const subject = `${BRAND_NAME} · Commande #${order.orderNumber} confirmée`
  return { subject, html: buildHtml(order, subject), text: buildText(order) }
}
