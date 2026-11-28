export const FREE_SHIPPING_THRESHOLD = 200000
export const STANDARD_SHIPPING_COST = 15000

export const COUPONS = Object.freeze({
  JOTA10: Object.freeze({ codigo: "JOTA10", porcentaje: 0.1, compraMinima: 0 }),
  JOTA15: Object.freeze({
    codigo: "JOTA15",
    porcentaje: 0.15,
    compraMinima: 300000,
  }),
  BIENVENIDO: Object.freeze({
    codigo: "BIENVENIDO",
    porcentaje: 0.05,
    compraMinima: 0,
  }),
})
