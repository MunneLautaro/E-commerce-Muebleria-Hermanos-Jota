import { Package, UserRound } from "lucide-react"
import { Link, Navigate } from "react-router-dom"
import { PageMeta } from "../../components/PageMeta/PageMeta"
import { useAuth } from "../../features/auth"
import { profileStyles as s } from "./ProfilePageStyles"

const profileMeta = { title: "Mi perfil", noIndex: true }
const LOGIN_REDIRECT_STATE = { from: "/perfil" }

const authProviderLabels = {
  local: "Email y contraseña",
  google: "Google",
}

const DetailRow = ({ label, value }) => (
  <div className={s.detailRow}>
    <dt className={s.detailLabel}>{label}</dt>
    <dd className={value ? s.detailValue : s.detailEmpty}>
      {value || "Sin completar"}
    </dd>
  </div>
)

export default function ProfilePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <section className={s.section} aria-busy="true">
        <PageMeta {...profileMeta} />
        <p className={s.loading}>Verificando tu sesión...</p>
      </section>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={LOGIN_REDIRECT_STATE} />
  }

  const displayName = user.name || user.email

  return (
    <section className={s.section} aria-labelledby="profile-title">
      <PageMeta {...profileMeta} />
      <p className={s.eyebrow}>Tu cuenta</p>
      <h1 id="profile-title" className={s.title}>
        Mi perfil
      </h1>
      <p className={s.intro}>
        Acá ves los datos de tu cuenta y podés revisar tus compras.
      </p>

      <div className={s.grid}>
        <article className={s.card} aria-labelledby="profile-name">
          <div className={s.cardHeader}>
            {user.picture ? (
              <img src={user.picture} alt="" aria-hidden="true" className={s.avatar} />
            ) : (
              <span className={s.avatarFallback} aria-hidden="true">
                <UserRound className={s.avatarIcon} />
              </span>
            )}
            <div className="min-w-0">
              <h2 id="profile-name" className={s.cardTitle}>
                {displayName}
              </h2>
              {user.name && <p className={s.cardSubtitle}>{user.email}</p>}
            </div>
          </div>

          <dl className={s.details}>
            <DetailRow label="Nombre" value={user.name} />
            <DetailRow label="Email" value={user.email} />
            <DetailRow label="Teléfono" value={user.phone} />
            <DetailRow label="Dirección" value={user.address} />
            <DetailRow
              label="Ingreso con"
              value={authProviderLabels[user.authProvider] ?? authProviderLabels.local}
            />
          </dl>
        </article>

        <aside className={s.actionsCard} aria-labelledby="profile-orders-title">
          <h2 id="profile-orders-title" className={s.actionsTitle}>
            Mis órdenes
          </h2>
          <p className={s.actionsText}>
            Revisá el historial de tus compras, su estado y el detalle de cada una.
          </p>
          <Link to="/mis-ordenes" className={s.primaryLink}>
            <Package className={s.linkIcon} aria-hidden="true" />
            Ver mis órdenes
          </Link>
        </aside>
      </div>
    </section>
  )
}
