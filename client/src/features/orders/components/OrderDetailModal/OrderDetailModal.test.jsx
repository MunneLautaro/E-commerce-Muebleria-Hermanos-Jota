import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { buildOrder } from "../../../../test/msw/handlers"
import { OrderDetailModal } from "./OrderDetailModal"

const renderModal = (props = {}) => {
  const onClose = vi.fn()
  render(<OrderDetailModal order={buildOrder()} onClose={onClose} {...props} />)
  return { onClose, user: userEvent.setup() }
}

const normalize = (text) => text.replace(/\s/g, " ")

describe("OrderDetailModal", () => {
  test("muestra el número de orden, el estado, el envío y el total", () => {
    renderModal()

    const dialog = screen.getByRole("dialog", {
      name: "Orden N° 64b7f0c2a1b2c3d4e5f60001",
    })
    expect(within(dialog).getByText("Pago confirmado")).toBeInTheDocument()
    expect(within(dialog).getByText("Av. Corrientes 1234")).toBeInTheDocument()
    expect(within(dialog).getByText("Buenos Aires (1043)")).toBeInTheDocument()
    expect(normalize(within(dialog).getByText(/385\.000/).textContent)).toBe(
      "$ 385.000",
    )
  })

  test("calcula el precio unitario con subtotal / cantidad y no con el precio actual", () => {
    renderModal()

    const item = screen.getByText("Mesa Roble").closest("li")
    expect(within(item).getByRole("img", { name: "Mesa Roble" })).toBeInTheDocument()
    expect(normalize(item.textContent)).toContain("Precio unitario$ 150.000")
    expect(normalize(item.textContent)).toContain("Subtotal$ 300.000")
    expect(item.textContent).not.toMatch(/999\.999/)
  })

  test("indica cuando el producto ya no está disponible", () => {
    renderModal()

    const item = screen.getByText("Producto no disponible").closest("li")
    expect(within(item).queryByRole("img")).not.toBeInTheDocument()
    expect(normalize(item.textContent)).toContain("Precio unitario$ 85.000")
  })

  test("muestra los datos del comprador solo con showBuyer", () => {
    const { unmount } = render(
      <OrderDetailModal order={buildOrder()} onClose={vi.fn()} />,
    )
    expect(screen.queryByRole("heading", { name: "Comprador" })).not.toBeInTheDocument()
    unmount()

    renderModal({ showBuyer: true })

    const buyer = screen.getByRole("region", { name: "Comprador" })
    expect(within(buyer).getByText("Ana Pérez")).toBeInTheDocument()
    expect(within(buyer).getByText("ana@example.com")).toBeInTheDocument()
  })

  test("muestra el desglose con el cupón aplicado y el envío", () => {
    renderModal({
      order: buildOrder({
        subtotal: 385000,
        descuento: 38500,
        costoEnvio: 0,
        cupon: "JOTA10",
        total: 346500,
      }),
    })

    const summary = screen.getByRole("region", { name: "Resumen" })
    const text = normalize(summary.textContent)
    expect(text).toContain("Subtotal$ 385.000")
    expect(text).toContain("Descuento (JOTA10)−$ 38.500")
    expect(text).toContain("EnvíoGratis")
  })

  test("muestra el costo de envío y oculta el descuento si no hay cupón", () => {
    renderModal({
      order: buildOrder({ subtotal: 100000, descuento: 0, costoEnvio: 15000, total: 115000 }),
    })

    const text = normalize(screen.getByRole("region", { name: "Resumen" }).textContent)
    expect(text).toContain("Envío$ 15.000")
    expect(text).not.toContain("Descuento")
  })

  test("no muestra el desglose en órdenes anteriores a los cupones", () => {
    renderModal()

    expect(screen.queryByRole("region", { name: "Resumen" })).not.toBeInTheDocument()
  })

  test("se cierra con el botón de cerrar", async () => {
    const { onClose, user } = renderModal()

    await user.click(screen.getByRole("button", { name: "Cerrar detalle de la orden" }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
