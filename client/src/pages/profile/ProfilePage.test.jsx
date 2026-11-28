import { screen } from "@testing-library/react"
import { Route, Routes, useLocation } from "react-router-dom"
import { renderWithProviders } from "../../test/renderWithProviders"
import ProfilePage from "./ProfilePage"

const cliente = {
  id: "usuario-1",
  email: "ana@example.com",
  name: "Ana Pérez",
  role: "user",
  authProvider: "local",
  phone: "11 5555-1234",
  address: "Av. Siempre Viva 742",
}

const LoginProbe = () => {
  const location = useLocation()
  return <p data-testid="login-state">{JSON.stringify(location.state)}</p>
}

const renderPage = (auth = { user: cliente, isAuthenticated: true }) =>
  renderWithProviders(
    <Routes>
      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="/mis-ordenes" element={<h1>Mis órdenes</h1>} />
      <Route path="/login" element={<LoginProbe />} />
    </Routes>,
    { route: "/perfil", auth },
  )

describe("ProfilePage", () => {
  test("sin sesión redirige al login y guarda la vuelta a /perfil", async () => {
    renderPage({ user: null, isAuthenticated: false })

    expect(await screen.findByTestId("login-state")).toHaveTextContent(
      JSON.stringify({ from: "/perfil" }),
    )
    expect(
      screen.queryByRole("heading", { level: 1, name: "Mi perfil" }),
    ).not.toBeInTheDocument()
  })

  test("mientras verifica la sesión muestra un aviso de carga", () => {
    renderPage({ user: null, isAuthenticated: false, loading: true })

    expect(screen.getByText("Verificando tu sesión...")).toBeInTheDocument()
    expect(screen.queryByTestId("login-state")).not.toBeInTheDocument()
  })

  test("muestra los datos del usuario", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Mi perfil" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { level: 2, name: "Ana Pérez" }),
    ).toBeInTheDocument()
    expect(screen.getAllByText("ana@example.com").length).toBeGreaterThan(0)
    expect(screen.getByText("11 5555-1234")).toBeInTheDocument()
    expect(screen.getByText("Av. Siempre Viva 742")).toBeInTheDocument()
    expect(screen.getByText("Email y contraseña")).toBeInTheDocument()
  })

  test("marca los datos que faltan como sin completar", () => {
    renderPage({
      user: { id: "usuario-2", email: "beto@example.com", role: "user", authProvider: "google" },
      isAuthenticated: true,
    })

    expect(
      screen.getByRole("heading", { level: 2, name: "beto@example.com" }),
    ).toBeInTheDocument()
    expect(screen.getAllByText("Sin completar")).toHaveLength(3)
    expect(screen.getByText("Google")).toBeInTheDocument()
  })

  test("lleva a Mis órdenes desde el perfil", async () => {
    const { user } = renderPage()

    const link = screen.getByRole("link", { name: "Ver mis órdenes" })
    expect(link).toHaveAttribute("href", "/mis-ordenes")

    await user.click(link)

    expect(
      await screen.findByRole("heading", { level: 1, name: "Mis órdenes" }),
    ).toBeInTheDocument()
  })

  test("se marca como privada para los buscadores", () => {
    renderPage()

    expect(document.title).toBe("Mi perfil | Mueblería Hermanos Jota")
    expect(
      document.head.querySelector('meta[name="robots"]'),
    ).toHaveAttribute("content", "noindex, nofollow")
  })
})
