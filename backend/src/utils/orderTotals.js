import {
  COUPONS,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "../config/checkout.js"

const formatARS = (value) => `$${value.toLocaleString("es-AR")}`

export const normalizeCouponCode = (code) =>
  String(code ?? "").trim().toUpperCase()

export const findCoupon = (code, subtotal) => {
  const coupon = COUPONS[normalizeCouponCode(code)]

  if (!coupon) {
    return { coupon: null, error: "El cupón ingresado no es válido" }
  }

  if (coupon.compraMinima && subtotal <= coupon.compraMinima) {
    return {
      coupon: null,
      error: `${coupon.codigo} requiere una compra superior a ${formatARS(coupon.compraMinima)}`,
    }
  }

  return { coupon, error: "" }
}

export const calculateOrderTotals = (subtotal, coupon = null) => {
  const descuento = coupon
    ? Math.min(Math.round(subtotal * coupon.porcentaje), subtotal)
    : 0
  const costoEnvio =
    subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD
      ? STANDARD_SHIPPING_COST
      : 0

  return {
    subtotal,
    descuento,
    costoEnvio,
    total: subtotal - descuento + costoEnvio,
  }
}
