# E-commerce Mueblería Hermanos Jota

Aplicación web de e-commerce para la mueblería **Hermanos Jota**. El proyecto
permite explorar el catálogo de productos con búsqueda, filtros y paginación,
consultar el detalle de cada pieza, armar un carrito, completar la compra con
datos de envío y consultar el historial de órdenes. Incluye un panel de
administración para gestionar productos y órdenes, un asistente virtual y una
sección de contacto.

## Integrantes

- Munné Lautaro
- Fabricio Ibarra
- Ariadna Luz Chiapin
- Guido Sut

## Funcionalidades

- **Catálogo:** listado paginado (12, 15 o 20 por página), búsqueda por nombre,
  filtro por rango de precio y leyendas de **"Lo más elegido"** y **"Agotado"**.
- **Productos destacados:** el Home muestra los 4 productos más vendidos según
  las órdenes reales.
- **Carrito:** persistente, con límite de cantidad según el stock, cupones de
  descuento, costo de envío y recomendaciones.
- **Checkout en pasos:** carrito → datos de envío → resumen y pago →
  confirmación. La orden se crea en el backend y descuenta el stock.
- **Mi perfil y mis órdenes:** desde el usuario del header se entra al perfil,
  con los datos de la cuenta y el acceso al historial de compras con el detalle
  de cada orden.
- **Autenticación:** registro e inicio de sesión con email y contraseña o con
  Google. Al iniciar sesión se vuelve a la página de origen.
- **Panel de administración:** alta, edición y desactivación de productos,
  filtros por estado, nombre o SKU, y listado de órdenes con filtros por
  estado, fecha y comprador. Requiere un usuario con rol `admin`.
- **Asistente virtual:** chatbot integrado con n8n.
- **Contacto:** formulario de consultas que se guardan en MongoDB.

## Tecnologías

### Cliente

- React 19
- Vite
- React Router
- Tailwind CSS
- React Hook Form y Yup
- React Toastify
- Lucide React
- Google OAuth (`@react-oauth/google`)

### Servidor

- Node.js
- Express 5
- MongoDB con Mongoose
- JWT, bcrypt y Google OAuth
- Yup
- CORS y rate limiting

### Tests y calidad

- Vitest
- Testing Library y MSW en el cliente
- Supertest y `mongodb-memory-server` en el servidor
- GitHub Actions
- SonarCloud

### Chatbot

- n8n
- Docker
- MongoDB Atlas para persistir los mensajes del workflow

## Requisitos previos

- Node.js 20.19 o superior (en CI se usa Node 24).
- npm.
- Docker Desktop, para ejecutar n8n. Intentamos desplegar n8n, pero los planes
  gratuitos de Render no lo soportaban bien, por lo que se ejecuta localmente.
- Una base de datos MongoDB Atlas.

## Instalación

Clonar el repositorio y acceder a su carpeta raíz:

```bash
git clone https://github.com/MunneLautaro/E-commerce-Muebleria-Hermanos-Jota.git
cd E-commerce-Muebleria-Hermanos-Jota
```

Instalar las dependencias del servidor:

```bash
cd backend
npm install
```

En otra terminal, instalar las dependencias del cliente:

```bash
cd client
npm install
```

### Cargar los productos iniciales

Con `MONGODB_URI` configurada (ver [Configuración](#configuración)), se puede
cargar el catálogo inicial de productos en la base de datos:

```bash
cd backend
npm run seed:products
```

## Configuración

Tanto `backend/` como `client/` incluyen un archivo `.env.example` con todas
las variables. Para empezar, copiarlo como `.env` en cada carpeta y completar
los valores.

Los archivos `.env` no deben subirse al repositorio porque pueden contener
credenciales y configuración específica del entorno.

### Variables del servidor

| Variable               | Valor predeterminado                          | Descripción                                                                                  |
| ---------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `PORT`                 | `3000`                                        | Puerto en el que se inicia la API.                                                           |
| `NODE_ENV`             | —                                             | Entorno de ejecución. En `production` no se configuran los servidores DNS de MongoDB.        |
| `CORS_WHITELIST`       | `http://localhost:5173,http://localhost:5174` | Orígenes permitidos para realizar peticiones a la API, separados por comas.                  |
| `MONGODB_URI`          | —                                             | Cadena de conexión de MongoDB para usuarios, productos, órdenes y consultas de contacto.     |
| `MONGODB_DNS_SERVERS`  | `1.1.1.1,8.8.8.8`                             | Servidores DNS utilizados para resolver la conexión a MongoDB Atlas.                         |
| `JWT_SECRET`           | —                                             | Clave secreta utilizada para firmar los tokens JWT.                                          |
| `JWT_EXPIRES_IN`       | `1d`                                          | Tiempo de expiración de los tokens JWT.                                                      |
| `GOOGLE_CLIENT_ID`     | —                                             | Client ID utilizado por el backend para validar el inicio de sesión con Google.              |
| `N8N_CHAT_WEBHOOK_URL` | —                                             | URL del webhook de chat de n8n utilizado por el asistente.                                   |

Ejemplo de `backend/.env`:

```env
PORT=3000
NODE_ENV=development
CORS_WHITELIST=http://localhost:5173,http://localhost:5174
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>/<base-de-datos>
MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8
JWT_SECRET=una-clave-secreta-larga-y-segura
JWT_EXPIRES_IN=1d
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
N8N_CHAT_WEBHOOK_URL=http://localhost:5678/webhook/tu-webhook/chat
```

### Variables del cliente

| Variable                | Valor predeterminado        | Descripción                                                              |
| ----------------------- | --------------------------- | ------------------------------------------------------------------------ |
| `VITE_API_URL`          | `http://localhost:3000/api` | URL base de la API, incluyendo `/api`.                                   |
| `VITE_GOOGLE_CLIENT_ID` | —                           | Client ID de Google. Debe ser el mismo valor que `GOOGLE_CLIENT_ID`.     |

Ejemplo de `client/.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
```

## Ejecución en desarrollo

Se deben ejecutar ambos servidores en terminales separadas.

### Servidor backend

```bash
cd backend
npm run dev
```

La API quedará disponible en `http://localhost:3000`.

También se puede iniciar sin el modo de recarga automática:

```bash
npm start
```

### Cliente frontend

```bash
cd client
npm run dev
```

Vite mostrará en la terminal la URL local, normalmente
`http://localhost:5173`.

### Crear un usuario administrador

Las rutas de administración requieren un usuario autenticado con rol `admin`.
Para crear uno, registrar primero el usuario desde la aplicación y luego
asignarle el rol directamente en MongoDB:

```js
db.users.updateOne({ email: "admin@ejemplo.com" }, { $set: { role: "admin" } })
```

Después, iniciar sesión con ese usuario y acceder a `/admin`.

## Flujo de compra

1. **Carrito (`/carrito`):** se ajustan las cantidades (limitadas al stock
   disponible), se aplica un cupón y se ve el resumen con subtotal, descuento,
   envío y total.
2. **Envío:** se completan nombre completo, teléfono, dirección, altura, ciudad
   y código postal. Para avanzar es necesario haber iniciado sesión.
3. **Pago:** se muestra el resumen final de productos, importes y datos de
   entrega. El pago es simulado: no se procesa ningún cobro real.
4. **Confirmación (`/compra-confirmada`):** al confirmar se crea la orden en el
   backend con el cupón aplicado. El backend toma los precios de la base de
   datos, vuelve a validar el cupón, recalcula descuento, envío y total, y
   descuenta el stock en una transacción. La pantalla muestra el número de la
   orden, y en "Mis órdenes" se ve el detalle con el desglose de importes.

Reglas de cupones y envío:

- Envío gratis para compras desde $200.000; por debajo, el envío cuesta
  $15.000. El envío se calcula sobre el subtotal, antes del descuento.
- Se puede aplicar un cupón por compra. El descuento se calcula sobre el
  subtotal de los productos.

| Cupón        | Descuento | Condición                  |
| ------------ | --------- | -------------------------- |
| `JOTA10`     | 10 %      | —                          |
| `JOTA15`     | 15 %      | Compra de más de $300.000  |
| `BIENVENIDO` | 5 %       | —                          |

Las reglas están definidas en `backend/src/config/checkout.js`, que es la
fuente de verdad, y replicadas en
`client/src/features/cart/constants/cartBusinessRules.js` para mostrar el
resumen antes de comprar. Si se cambia un cupón, hay que actualizar ambos
archivos.

## Chatbot con n8n en Docker

El cliente muestra el asistente de Hermanos Jota y envía los mensajes al
endpoint `POST /api/chat` del backend. El backend valida el mensaje y lo
reenvía al webhook de n8n mediante `N8N_CHAT_WEBHOOK_URL`. El workflow de n8n
procesa la consulta y guarda los mensajes en MongoDB Atlas.

### 1. Iniciar n8n con Docker Compose

Crear una carpeta para n8n y guardar el siguiente contenido como
`docker-compose.yml`:

```yaml
version: "3.8"

volumes:
  n8n_data:

services:
  n8n:
    image: docker.io/n8nio/n8n:latest
    restart: always
    ports:
      - "5678:5678"
    environment:
      - N8N_HOST=localhost
      - WEBHOOK_URL=http://localhost:5678/
      - GENERIC_TIMEZONE=America/Argentina/Buenos_Aires
    volumes:
      - n8n_data:/home/node/.n8n
```

Iniciar el contenedor:

```bash
docker compose up -d
```

Abrir n8n en `http://localhost:5678` y crear el usuario administrador cuando
la instalación lo solicite. El volumen `n8n_data` conserva las credenciales,
workflows y configuración aunque se reinicie el contenedor.

### 2. Importar y configurar el workflow

1. Abrir n8n y seleccionar **Import from File**.
2. Seleccionar el workflow del chatbot, incluido en
   `backend/chabotLocal/My workflow.json`.
3. Configurar en n8n las credenciales y la conexión a MongoDB Atlas que utilice
   el workflow para persistir los mensajes.
4. Verificar que el workflow tenga un Webhook de producción y que esté activo.
5. Copiar la URL de producción del webhook en `backend/.env`:

```env
N8N_CHAT_WEBHOOK_URL=http://localhost:5678/webhook/tu-webhook/chat
```

El backend local puede acceder a n8n mediante `localhost` porque el puerto
`5678` se publica desde Docker. Si el backend también se ejecuta dentro de un
contenedor, se debe reemplazar `localhost` por el nombre del servicio de n8n
en la red de Docker.

### 3. Probar el chatbot

Con n8n y el backend iniciados, se puede probar directamente la API:

```powershell
Invoke-RestMethod -Method Post http://localhost:3000/api/chat `
  -ContentType "application/json" `
  -Body '{"message":"¿Qué productos tienen disponibles?","sessionId":"prueba-local"}'
```

El endpoint acepta mensajes de hasta 2000 caracteres y limita el uso a 20
solicitudes por cada 10 minutos. El `sessionId` permite que el workflow
identifique la conversación y gestione su historial.

Para detener n8n sin eliminar los datos:

```bash
docker compose stop
```

Para detenerlo y eliminar el contenedor, conservando el volumen:

```bash
docker compose down
```

## Deploy

- **Frontend:** [E-commerce Mueblería Hermanos Jota](https://e-commerce-muebleria-hermanos-jota-alpha.vercel.app/)
- **Backend/API:** [API de productos](https://e-commerce-muebleria-hermanos-jota-virid.vercel.app/api/productos)

## Tests y calidad

Ambas aplicaciones usan Vitest. Los tests del backend levantan MongoDB en
memoria como replica set (con `mongodb-memory-server`), por lo que no necesitan
una base de datos real y permiten probar las transacciones de las órdenes. Los
tests del cliente usan Testing Library y MSW para simular la API.

```bash
# Backend
cd backend
npm test
npm run test:coverage

# Cliente
cd client
npm test
npm run test:coverage
```

También está disponible `npm run test:watch` en ambas carpetas.

En GitHub Actions se ejecutan dos workflows en cada push y pull request a
`main` y `dev`:

- **Tests:** corre los tests del backend y del cliente, solo para la parte del
  proyecto que cambió.
- **SonarCloud:** genera el coverage de ambas aplicaciones y lo envía a
  SonarCloud para el análisis de calidad.

## Otros comandos del cliente

Crear una compilación de producción:

```bash
cd client
npm run build
```

Previsualizar la compilación de producción:

```bash
npm run preview
```

Ejecutar el linter:

```bash
npm run lint
```

## API disponible

La API utiliza el prefijo `/api`. Las rutas de productos responden tanto en
`/api/productos` como en `/api/products`. Las rutas protegidas requieren el
header `Authorization: Bearer <token>`.

Los listados paginados devuelven `{ items, pagination }`, donde `pagination`
incluye `page`, `limit`, `total` y `totalPages`. El parámetro `limit` acepta
12, 15 o 20.

### Productos

| Método   | Ruta                        | Acceso  | Descripción                                                                                                                                                                                                                                              |
| -------- | --------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/productos`            | Público | Lista los productos activos ordenados por nombre. Acepta `page`, `limit`, `q` (busca por nombre), `minPrice` y `maxPrice`. Cada producto incluye `masVendido`, que es `true` para los 3 más vendidos.                                                     |
| `GET`    | `/api/productos/destacados` | Público | Devuelve los 4 productos activos más vendidos según las órdenes aceptadas, ordenados por unidades vendidas. Si hay menos de 4 con ventas, completa con otros productos activos por nombre. Los 3 primeros vienen con `masVendido: true`. Lo usa el Home. |
| `GET`    | `/api/productos/admin`      | Admin   | Lista todos los productos, activos e inactivos, con la misma paginación que el catálogo. Acepta `estado` (`todos`, `activos` o `inactivos`; por defecto `todos`) y `q`, que busca por nombre o SKU.                                                       |
| `GET`    | `/api/productos/admin/:id`  | Admin   | Devuelve un producto por su identificador, aunque esté inactivo. Lo usa el formulario de edición.                                                                                                                                                        |
| `GET`    | `/api/productos/:id`        | Público | Devuelve un producto activo por su identificador.                                                                                                                                                                                                        |
| `POST`   | `/api/productos`            | Admin   | Crea un producto con nombre, precio, stock, descripción, medidas, URL de imagen y atributos personalizados. El SKU se genera automáticamente con prefijo `HJ-`.                                                                                           |
| `PUT`    | `/api/productos/:id`        | Admin   | Actualiza un producto.                                                                                                                                                                                                                                   |
| `DELETE` | `/api/productos/:id`        | Admin   | Desactiva un producto del catálogo sin eliminar sus datos.                                                                                                                                                                                               |

Los precios aceptan puntos como separadores de miles (`500.000`) y coma para
centavos (`500.000,50`). También se acepta el formato decimal técnico
(`500.50`).

### Órdenes de compra

| Método | Ruta                                | Acceso                   | Descripción                                                                                                                                                                                                                                                                                                                                |
| ------ | ----------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/api/ordenes`                      | Usuario activo           | Crea una orden con `{ productos: [{ producto, cantidad }], envio: { nombreCompleto, telefono, direccion, altura, ciudad, codigoPostal }, cupon? }`. Todos los datos de envío son obligatorios y quedan guardados en la orden. Toma los precios de la base, valida el cupón opcional, calcula `subtotal`, `descuento`, `costoEnvio` y `total`, y descuenta el stock en una transacción: si un producto no está disponible, no tiene stock o el cupón no es válido, responde `400` y no se descuenta nada. Los montos que envíe el cliente se ignoran. |
| `GET`  | `/api/ordenes`                      | Admin                    | Lista todas las órdenes, de la más nueva a la más vieja, con comprador y productos populados. Acepta `page`, `limit` y los filtros opcionales y combinables `estado` (`pendiente`, `aceptada` o `rechazada`), `desde` y `hasta` (`AAAA-MM-DD`, en la hora de Argentina; `hasta` incluye el día completo) y `q`, que busca por número de orden exacto o por nombre o email del comprador. |
| `GET`  | `/api/ordenes/usuario/:compradorId` | Dueño de las órdenes o admin | Lista las órdenes de un usuario con la misma paginación, de la más nueva a la más vieja y sin filtros. Cada usuario ve solo las suyas; un admin puede ver las de cualquiera.                                                                                                                                                           |

### Autenticación

| Método | Ruta                 | Acceso      | Descripción                                                                                                                    |
| ------ | -------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/api/auth/register` | Público     | Registra un usuario y devuelve sus datos públicos. No inicia sesión: el cliente debe autenticarse luego con `/api/auth/login`. |
| `POST` | `/api/auth/login`    | Público     | Autentica un usuario y devuelve un JWT en el cuerpo de la respuesta. El cliente lo guarda en `localStorage`.                   |
| `POST` | `/api/auth/google`   | Público     | Recibe el `credential` de Google, lo valida con `GOOGLE_CLIENT_ID`, crea el usuario si no existe y devuelve un JWT.            |
| `GET`  | `/api/auth/me`       | Autenticado | Devuelve el usuario autenticado.                                                                                               |
| `POST` | `/api/auth/logout`   | Público     | Confirma el cierre de sesión. La sesión es stateless: el cliente elimina el token de `localStorage`.                           |

### Otros

| Método | Ruta            | Descripción                                                                  |
| ------ | --------------- | ---------------------------------------------------------------------------- |
| `POST` | `/api/contacto` | Valida y guarda una consulta de contacto en MongoDB.                         |
| `POST` | `/api/chat`     | Envía un mensaje al workflow de n8n y devuelve la respuesta del asistente.   |
| `GET`  | `/health`       | Indica que el servidor está en ejecución.                                    |
| `GET`  | `/ready`        | Indica si el servidor está conectado a MongoDB (`200`) o no (`503`).         |

### Límites de uso

| Endpoints                                   | Límite                       |
| ------------------------------------------- | ---------------------------- |
| Registro, login y login con Google          | 10 solicitudes cada 15 min   |
| Alta, edición y desactivación de productos  | 30 solicitudes cada 15 min   |
| Creación de órdenes                         | 20 solicitudes cada 15 min   |
| Chat                                        | 20 solicitudes cada 10 min   |
| Contacto                                    | 5 solicitudes por hora       |

Al superar un límite, la API responde `429` con un mensaje de error.

### Colección de Postman

En `backend/postman/Hermanos-Jota-Auth.postman_collection.json` hay una
colección con ejemplos de autenticación, login de admin y órdenes de compra.

Ejemplo:

```bash
curl http://localhost:3000/api/productos
```

## Arquitectura

El proyecto está dividido en dos aplicaciones independientes:

```text
.
├── .github/workflows/     # CI: tests y SonarCloud
├── backend/
│   ├── chabotLocal/       # Workflow de n8n para importar
│   ├── postman/           # Colección de Postman
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── seeders/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── db.js
│   │   ├── index.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
└── client/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── features/
    │   ├── hooks/
    │   ├── pages/
    │   ├── services/
    │   ├── styles/
    │   ├── test/
    │   └── utils/
    └── package.json
```

### Backend

El backend sigue una separación por responsabilidades:

- **Routes** define las rutas HTTP, aplica los middlewares y delega el
  procesamiento.
- **Controllers** recibe las peticiones, devuelve las respuestas y gestiona
  los códigos de error.
- **Services** concentra la lógica de negocio y las integraciones externas.
- **Models** define los documentos persistidos en MongoDB mediante Mongoose.
- **Schemas** valida con Yup el body y los parámetros de consulta antes de
  ejecutar la lógica de negocio.
- **Middlewares** centraliza autenticación, autorización por rol y por dueño
  del recurso, validación, rate limiting, registro de peticiones y manejo de
  errores.
- **Config** contiene la configuración de CORS y las reglas de cupones y
  envío.
- **Seeders** carga los productos iniciales en la base de datos.
- **Utils** reúne funciones compartidas, como el escape de expresiones
  regulares para las búsquedas y el cálculo de los importes de una orden.

MongoDB Atlas almacena usuarios, productos, órdenes de compra y consultas de
contacto. El chatbot se integra mediante n8n; la persistencia de sus mensajes
la realiza el workflow en MongoDB Atlas.

### Frontend

El frontend utiliza una arquitectura basada en páginas, componentes y
features:

- **`app/`** configura los proveedores globales y las rutas. Las páginas,
  salvo el Home, se cargan en diferido.
- **`pages/`** representa las vistas asociadas a cada ruta.
- **`components/`** contiene componentes reutilizables, como el layout,
  header, footer, modales, paginación y metadatos de SEO.
- **`features/`** agrupa la lógica propia de cada dominio: productos, carrito,
  órdenes, autenticación, administración, chat y contacto.
- El estado del carrito y de la sesión se gestiona con **React Context**, para
  compartirlo de forma clara y consistente entre los componentes que lo
  necesitan. Lo integramos de esta forma ya que todos contamos con los
  conocimientos para hacerlo.
- **`hooks/`** contiene hooks compartidos, como el de peticiones a la API.
- **`services/`** centraliza las peticiones HTTP a la API y el manejo del
  token.
- **`styles/`** contiene estilos globales y ajustes de terceros.
- **`utils/`** reúne funciones compartidas, como el formato de precios.
- **`test/`** contiene la configuración de los tests y los handlers de MSW.

Las rutas principales son:

- `/` — Inicio con los productos más vendidos.
- `/productos` — Catálogo.
- `/productos/:id` — Detalle de producto.
- `/carrito` — Carrito y checkout.
- `/compra-confirmada` — Confirmación de la compra.
- `/perfil` — Datos de la cuenta y acceso a "Mis órdenes". Requiere sesión.
- `/mis-ordenes` — Historial de órdenes del usuario (se entra desde el perfil). Requiere sesión.
- `/login` y `/register` — Inicio de sesión y registro.
- `/contacto` — Formulario de contacto.
- `/admin` — Redirige a `/admin/productos`.
- `/admin/productos` — Listado de productos con filtros. Solo admin.
- `/admin/ordenes` — Listado de órdenes con filtros. Solo admin.
- `/admin/crear-producto` — Formulario para cargar productos y atributos
  personalizados. Solo admin.
- `/admin/editar-producto/:id` — Edición de un producto. Solo admin.

## Decisiones tomadas

- **Separación frontend/backend:** permite desarrollar, probar y desplegar la
  interfaz y la API de forma independiente.
- **React Router:** centraliza la navegación del cliente y permite mantener un
  layout compartido entre las páginas.
- **Organización por features:** mantiene juntas la UI, el estado y la lógica
  de cada dominio, facilitando el mantenimiento y la ampliación del proyecto.
- **Context API para el carrito y la sesión:** el carrito y el usuario deben
  estar disponibles desde distintos componentes, por lo que se comparten
  mediante providers sin incorporar una librería de estado global adicional.
- **Capa de servicios en ambos lados:** desacopla las páginas y controladores
  de la forma concreta en que se obtienen los datos.
- **MongoDB Atlas y Mongoose:** centralizan la persistencia de usuarios,
  productos, órdenes y consultas de contacto, manteniendo los modelos y las
  reglas de validación en el backend.
- **Autenticación con JWT y Google OAuth:** permite autenticación local y
  federada, con roles para distinguir usuarios administradores.
- **Control de acceso por rol y por dueño:** las operaciones de administración
  requieren el rol `admin`, y cada usuario solo puede ver sus propias órdenes.
  El cliente también protege las páginas de admin y de órdenes, pero la
  validación definitiva la hace siempre el backend.
- **Órdenes con transacciones:** la creación de una orden y el descuento del
  stock se hacen en una misma transacción de MongoDB, para que no queden
  órdenes sin stock descontado ni stock descontado sin orden. Los precios se
  toman siempre de la base de datos y no del cliente.
- **El backend calcula los importes:** el cliente calcula el resumen del
  carrito para mostrarlo, pero al crear la orden solo envía los productos y el
  código del cupón. El backend valida el cupón y calcula descuento, envío y
  total, por lo que un cliente modificado no puede alterar lo que se cobra.
  Por ahora los cupones son constantes en el código; un modelo en MongoDB con
  vencimiento y límite de usos queda para una próxima entrega.
- **Más vendidos calculados con agregaciones:** los destacados del Home y la
  leyenda "Lo más elegido" se calculan a partir de las unidades vendidas en
  las órdenes aceptadas, en lugar de marcarse a mano.
- **Filtros en la URL:** los filtros y la página actual de los listados del
  panel de administración se guardan en la URL, para poder recargar o
  compartir una búsqueda sin perderla.
- **Arquitectura por capas en el backend:** routes, controllers, services,
  models y schemas separan responsabilidades y facilitan el mantenimiento.
- **Controles de seguridad en el backend:** se combinan CORS explícito,
  validación de entradas, autenticación con JWT por header `Authorization`,
  rate limiting y un manejo centralizado de errores.
- **Integración del chatbot mediante n8n:** el backend funciona como frontera
  de la API y no expone públicamente la URL del workflow al cliente. n8n
  procesa el mensaje y persiste el historial en MongoDB Atlas.
- **Variables de entorno:** permiten cambiar puertos, orígenes CORS y la URL
  de la API sin modificar el código fuente.
- **CORS explícito:** restringe los orígenes que pueden comunicarse con el
  backend y conserva habilitados los puertos locales utilizados durante el
  desarrollo.
- **Tailwind CSS y tokens de marca:** centraliza la identidad visual,
  tipografías, colores, espaciados y utilidades reutilizables.
- **Rendimiento del cliente:** carga diferida de rutas e imágenes, imágenes de
  productos comprimidas, fuentes locales con Fontsource y skeletons mientras
  cargan los productos.
- **Tests automatizados e integración continua:** los tests corren en cada
  push y pull request, y SonarCloud controla la calidad y el coverage del
  código.
