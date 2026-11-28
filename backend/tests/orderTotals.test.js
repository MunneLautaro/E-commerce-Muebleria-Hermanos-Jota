import { describe, expect, it } from "vitest"
import {
  COUPONS,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "../src/config/checkout.js"
import {
  calculateOrderTotals,
  findCoupon,
  normalizeCouponCode,
} from "../src/utils/orderTotals.js"

describe("normalizeCouponCode", () => {
  it("quita espacios y pasa a mayúsculas", () => {
    expect(normalizeCouponCode("  jota10 ")).toBe("JOTA10")
    expect(normalizeCouponCode(undefined)).toBe("")
  })
})

describe("findCoupon", () => {
  it("encuentra un cupón sin compra mínima", () => {
    expect(findCoupon("jota10", 1)).toEqual({ coupon: COUPONS.JOTA10, error: "" })
  })

  it("rechaza un código inexistente", () => {
    expect(findCoupon("NOEXISTE", 1000)).toEqual({
      coupon: null,
      error: "El cupón ingresado no es válido",
    })
  })

  it("exige superar la compra mínima", () => {
    expect(findCoupon("JOTA15", 300000).error).toBe(
      "JOTA15 requiere una compra superior a $300.000",
    )
    expect(findCoupon("JOTA15", 300001).coupon).toBe(COUPONS.JOTA15)
  })
})

describe("calculateOrderTotals", () => {
  it("suma el envío por debajo del umbral", () => {
    expect(calculateOrderTotals(FREE_SHIPPING_THRESHOLD - 1)).toEqual({
      subtotal: FREE_SHIPPING_THRESHOLD - 1,
      descuento: 0,
      costoEnvio: STANDARD_SHIPPING_COST,
      total: FREE_SHIPPING_THRESHOLD - 1 + STANDARD_SHIPPING_COST,
    })
  })

  it("no cobra envío desde el umbral", () => {
    expect(calculateOrderTotals(FREE_SHIPPING_THRESHOLD).costoEnvio).toBe(0)
  })

  it("no cobra envío si no hay subtotal", () => {
    expect(calculateOrderTotals(0)).toEqual({
      subtotal: 0,
      descuento: 0,
      costoEnvio: 0,
      total: 0,
    })
  })

  it("aplica el descuento redondeado y calcula el envío sobre el subtotal", () => {
    expect(calculateOrderTotals(199995, COUPONS.JOTA10)).toEqual({
      subtotal: 199995,
      descuento: 20000,
      costoEnvio: STANDARD_SHIPPING_COST,
      total: 199995 - 20000 + STANDARD_SHIPPING_COST,
    })
  })
})
