import { screen, within } from "@testing-library/react"
import { CartProvider } from "../../features/cart"
import { renderWithProviders } from "../../test/renderWithProviders"
import { Header } from "./Header"

const renderHeader = (auth) =>
  renderWithProviders(
    <CartProvider>
      <Header />
    </CartProvider>,
    { auth },
  )

const openMobileMenu = async (user) => {
  await user.click(screen.getByRole("button", { name: "Abrir menú" }))
  return screen.getByRole("navigation", { name: "Principal móvil" })
}

const sesion = {
  user: { id: "usuario-1", email: "ana@example.com", role: "user" },
  isAuthenticated: true,
}

describe("Header", () => {
  test("con sesión iniciada el usuario es un link al perfil en escritorio y en móvil", async () => {
    const { user } = renderHeader(sesion)

    expect(
      screen.getByRole("link", { name: "Mi perfil (ana@example.com)" }),
    ).toHaveAttribute("href", "/perfil")

    const mobile = await openMobileMenu(user)
    expect(
      within(mobile).getByRole("link", { name: "Mi perfil (ana@example.com)" }),
    ).toHaveAttribute("href", "/perfil")
  })

  test("Mis órdenes ya no aparece en la navegación", async () => {
    const { user } = renderHeader(sesion)

    expect(screen.queryByRole("link", { name: "Mis órdenes" })).not.toBeInTheDocument()

    const mobile = await openMobileMenu(user)
    expect(
      within(mobile).queryByRole("link", { name: "Mis órdenes" }),
    ).not.toBeInTheDocument()
  })

  test("sin sesión no muestra el link al perfil", async () => {
    const { user } = renderHeader()

    expect(screen.queryByRole("link", { name: /Mi perfil/ })).not.toBeInTheDocument()

    const mobile = await openMobileMenu(user)
    expect(
      within(mobile).queryByRole("link", { name: /Mi perfil/ }),
    ).not.toBeInTheDocument()
  })
})
