import { escapeHtml } from "../../../utils/escape-html"
import { BRAND_NAME, COLORS, CONTACT, DISPLAY_FONT, REASSURANCES } from "./brand"
import { formatMoney, formatOrderDate } from "../../utils/order-summary/format"
import { OrderSummaryAddress, OrderSummaryItem } from "../../utils/order-summary/types"
import { OrderConfirmation } from "./types"

const THUMBNAIL_SIZE = 64

const heading = (text: string, size: number): string =>
  `<div style="font-family:${DISPLAY_FONT};font-size:${size}px;font-weight:700;line-height:1.05;text-transform:uppercase;letter-spacing:0.5px;color:${COLORS.ink};">${text}</div>`

const label = (text: string): string =>
  `<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;color:${COLORS.inkMuted};padding-bottom:6px;">${text}</div>`

export const renderHeader = (): string => `
  <tr><td style="background:${COLORS.ink};padding:22px 32px;">
    <span style="font-family:${DISPLAY_FONT};font-size:28px;font-weight:700;text-transform:uppercase;color:${COLORS.white};">${BRAND_NAME}<span style="color:${COLORS.lime};">.</span></span>
  </td></tr>`

export const renderHero = (order: OrderConfirmation): string => {
  const greeting = order.firstName ? `Merci ${escapeHtml(order.firstName)} !` : "Merci pour votre commande !"
  return `
  <tr><td style="padding:32px 32px 8px;">
    <span style="display:inline-block;background:${COLORS.lime};color:${COLORS.limeInk};font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 10px;border-radius:4px;">Commande confirmée</span>
    <div style="height:16px;"></div>
    ${heading(greeting, 34)}
    <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:${COLORS.inkMuted};">Nous avons bien reçu votre commande et nous la préparons avec soin. Vous serez contacté(e) avant la livraison.</p>
  </td></tr>
  <tr><td style="padding:20px 32px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.panel};border-radius:8px;">
      <tr>
        <td style="padding:14px 16px;">${label("Commande")}<div style="font-size:15px;font-weight:600;">#${escapeHtml(order.orderNumber)}</div></td>
        <td style="padding:14px 16px;" align="right">${label("Date")}<div style="font-size:15px;font-weight:600;">${formatOrderDate(order.placedAt)}</div></td>
      </tr>
    </table>
  </td></tr>`
}

const renderThumbnail = (item: OrderSummaryItem): string =>
  item.thumbnail
    ? `<img src="${escapeHtml(item.thumbnail)}" width="${THUMBNAIL_SIZE}" height="${THUMBNAIL_SIZE}" alt="${escapeHtml(item.title)}" style="display:block;width:${THUMBNAIL_SIZE}px;height:${THUMBNAIL_SIZE}px;object-fit:cover;border-radius:6px;background:${COLORS.panel};" />`
    : `<div style="width:${THUMBNAIL_SIZE}px;height:${THUMBNAIL_SIZE}px;border-radius:6px;background:${COLORS.panel};"></div>`

const renderItem = (item: OrderSummaryItem, currencyCode: string): string => `
  <tr>
    <td width="${THUMBNAIL_SIZE + 16}" style="padding:12px 0;border-bottom:1px solid ${COLORS.border};">${renderThumbnail(item)}</td>
    <td style="padding:12px 0;border-bottom:1px solid ${COLORS.border};">
      <div style="font-size:15px;font-weight:600;color:${COLORS.ink};">${escapeHtml(item.title)}</div>
      ${item.variantTitle ? `<div style="font-size:13px;color:${COLORS.inkMuted};padding-top:2px;">${escapeHtml(item.variantTitle)}</div>` : ""}
      <div style="font-size:13px;color:${COLORS.inkMuted};padding-top:2px;">Quantité : ${item.quantity}</div>
    </td>
    <td align="right" style="padding:12px 0;border-bottom:1px solid ${COLORS.border};font-size:15px;font-weight:600;white-space:nowrap;">${formatMoney(item.total, currencyCode)}</td>
  </tr>`

export const renderItems = (order: OrderConfirmation): string => `
  <tr><td style="padding:24px 32px 0;">
    ${heading("Votre commande", 22)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
      ${order.items.map((item) => renderItem(item, order.currencyCode)).join("")}
    </table>
  </td></tr>`

const totalRow = (name: string, value: string, isGrandTotal = false): string => {
  const style = isGrandTotal
    ? `font-family:${DISPLAY_FONT};font-size:22px;font-weight:700;text-transform:uppercase;color:${COLORS.ink};padding-top:12px;`
    : `font-size:14px;color:${COLORS.inkMuted};padding-top:6px;`
  return `<tr><td style="${style}">${name}</td><td align="right" style="${style}">${value}</td></tr>`
}

export const renderTotals = (order: OrderConfirmation): string => {
  const money = (amount: number) => formatMoney(amount, order.currencyCode)
  const shipping = order.shippingTotal > 0 ? money(order.shippingTotal) : "Offerte"
  return `
  <tr><td style="padding:12px 32px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${totalRow("Sous-total", money(order.subtotal))}
      ${totalRow("Livraison", shipping)}
      ${order.discountTotal > 0 ? totalRow("Réduction", `− ${money(order.discountTotal)}`) : ""}
      ${totalRow("Total", money(order.total), true)}
    </table>
  </td></tr>`
}

const renderAddress = (address: OrderSummaryAddress): string =>
  [address.fullName, ...address.lines, address.phone]
    .filter((line): line is string => !!line)
    .map(escapeHtml)
    .join("<br />")

export const renderDelivery = (order: OrderConfirmation): string => {
  if (!order.shippingAddress && !order.shippingMethod) {
    return ""
  }
  return `
  <tr><td style="padding:28px 32px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.panel};border-radius:8px;">
      <tr><td style="padding:16px;font-size:14px;line-height:1.6;color:${COLORS.ink};">
        ${label("Livraison")}
        ${order.shippingAddress ? renderAddress(order.shippingAddress) : ""}
        ${order.shippingMethod ? `<div style="padding-top:8px;color:${COLORS.inkMuted};">${escapeHtml(order.shippingMethod)}</div>` : ""}
      </td></tr>
    </table>
  </td></tr>`
}

export const renderCallToAction = (orderUrl: string): string => `
  <tr><td align="center" style="padding:32px 32px 8px;">
    <a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:${COLORS.ink};color:${COLORS.white};font-family:${DISPLAY_FONT};font-size:17px;font-weight:700;text-transform:uppercase;letter-spacing:1px;text-decoration:none;padding:14px 32px;border-radius:6px;">Voir ma commande</a>
  </td></tr>`

export const renderReassurance = (): string => `
  <tr><td style="padding:24px 32px 32px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${COLORS.border};">
      <tr>${REASSURANCES.map((text) => `<td align="center" style="padding-top:20px;font-size:12px;font-weight:600;color:${COLORS.ink};"><span style="color:${COLORS.limeInk};">✓</span> ${text}</td>`).join("")}</tr>
    </table>
  </td></tr>`

export const renderFooter = (): string => `
  <tr><td style="background:${COLORS.ink};padding:24px 32px;font-size:13px;line-height:1.7;color:${COLORS.footerText};" align="center">
    Une question ? Nous sommes là pour vous aider.<br />
    <a href="${CONTACT.phoneUrl}" style="color:${COLORS.white};text-decoration:none;">${CONTACT.phoneLabel}</a>
    &nbsp;·&nbsp;<a href="${CONTACT.whatsappUrl}" style="color:${COLORS.lime};text-decoration:none;">WhatsApp</a>
    &nbsp;·&nbsp;<a href="${CONTACT.facebookUrl}" style="color:${COLORS.lime};text-decoration:none;">Facebook</a>
    <div style="padding-top:12px;font-size:11px;color:${COLORS.footerMuted};">© ${new Date().getFullYear()} ${BRAND_NAME}. Tous droits réservés.</div>
  </td></tr>`
