# Cinema Espiritu — Laboratorios 09 a 15

Cartelera de cine hecha con React, JSX y Vite para el curso **Desarrollo de Aplicaciones Empresariales** (sección 4-C24-B). El proyecto es acumulativo: el **Lab 09** armó la cartelera con componentes y props; el **Lab 10** le agrega un botón reutilizable, favoritas que se guardan en el navegador y un buscador con retardo; el **Lab 11** (rama `lab11`) añade comunicación entre componentes hermanos, hooks propios, un adaptador de datos, avisos emergentes y una sección de estrenos con estados de carga y de error; el **Lab 12** (rama `lab12`) conecta la app con una API de Django (carpeta `backend/`) mediante Axios, con CORS, listado, alta y borrado; el **Lab 13** (rama `lab13`) agrega la tienda del cine (snacks, bebidas y merchandising): app `catalog` en Django con categorías y productos anidados, y una capa de servicios en React; el **Lab 14** (rama `lab14`) agrega usuarios con token, carrito compartido y persistente, y pedidos que el servidor calcula; el **Lab 15** (rama `lab15`) cambia a JWT con caducidad y refresco, ajusta los permisos de cada recurso y documenta una auditoría de seguridad. Las películas, los afiches SVG y los datos de contacto son ficticios.

**Autor:** Sebastián Espíritu

![Página completa con estrenos, buscador y cartelera](docs/evidence/lab11/02-full-page.png)

## Requisitos

- Node.js 20 o superior (probado con Node v24.15.0 y npm 11.12.1)
- Python 3.12 o superior (solo para el backend del Lab 12)
- Git

## Instalación y ejecución

1. Clonar el repositorio y entrar a la carpeta:

   ```powershell
   git clone https://github.com/SebastianEspiritu/lab09-react-cine-espiritu.git
   cd lab09-react-cine-espiritu
   ```

2. Elegir la rama del laboratorio que se quiere ver:

   | Rama | Contenido |
   | --- | --- |
   | `lab15` | Lab 15: seguridad — JWT, permisos por recurso, variables de entorno y auditoría (ver [Lab 15](#lab-15-seguridad-de-la-tienda)) |
   | `lab14` | Lab 14: ingreso con token, carrito, pedidos y «mis pedidos» (ver [Lab 14](#lab-14-componentes-de-la-tienda-ingreso-carrito-y-pedidos)) |
   | `lab13` | Lab 13: tienda (catálogo con categorías y productos) en Django + capa de servicios en React (ver [Lab 13](#lab-13-estructura-de-comercio-electrónico)) |
   | `lab12` | Lab 12: API de Django en `backend/` + React consumiéndola con Axios (ver [cómo levantar los dos lados](#lab-12-servicios-web-django--react-con-axios)) |
   | `lab11` | Lab 11: estado elevado, hooks propios, adaptador, avisos y estrenos con carga y error |
   | `main` | Labs 09 y 10: cartelera, botón reutilizable, favoritas y buscador |

   ```powershell
   git checkout lab11
   ```

3. Instalar las dependencias y levantar la app:

   ```powershell
   npm install
   npm run dev
   ```

4. Abrir la URL que muestra Vite (normalmente `http://localhost:5173/`). Detener con `Ctrl+C`.

Para ver el **estado de error** de los estrenos (Lab 11): abrir `http://localhost:5173/?fail=1`, o marcar **Simulate network error** y pulsar **Reload premieres**.

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la carpeta `dist/` |
| `npm run lint` | Revisa el código con Oxlint |

## Dependencias

Declaradas en `package.json` y fijadas en `package-lock.json`:

| Paquete | Uso |
| --- | --- |
| `react`, `react-dom` | Biblioteca de interfaz y renderizado en el navegador |
| `axios` | Peticiones HTTP a la API de Django (Lab 12) |
| `react-router-dom` | Rutas de las páginas (Lab 12) |
| `vite`, `@vitejs/plugin-react` | Servidor de desarrollo y compilación con soporte JSX |
| `oxlint` | Linter |
| `@types/react`, `@types/react-dom` | Tipos para el autocompletado del editor |

`.gitignore` excluye `node_modules/`, `dist/`, los archivos `.env`, el entorno virtual y la base de datos SQLite del backend.

El backend usa `Django`, `djangorestframework`, `django-cors-headers`, `python-dotenv` y `Pillow` (imágenes, Lab 13), listados en `backend/requirements.txt`.

## Estructura del proyecto

```text
backend/                  API de Django (Labs 12 y 13)
  config/                 settings.py (lee .env, MEDIA), urls.py (un solo router para /api/)
  movies/                 Lab 12: modelo Movie, serializador, vistas, fixture y pruebas
  catalog/                Lab 13: Category y Product, serializadores anidados, vistas, admin, pruebas
  accounts/               Lab 14: ingreso (login), identidad (me) y salida (logout) con token
  orders/                 Lab 14: Order y OrderItem, creación de pedidos, «mis pedidos», admin, pruebas
    management/commands/seed_catalog.py   Crea 3 categorías y 9 productos con imagen
  media/                  Imágenes subidas (no se sube a Git)
  requirements.txt
  .env.example            Variables de entorno (copiar a .env)
public/
  favicon.svg
  images/movies/          Ocho afiches SVG
src/
  components/
    Button/Button.jsx           Botón reutilizable con variantes; `to` para rutas (Lab 10/12)
    ProductCard/                Tarjeta de producto: imagen, categoría, precio, stock, editar/borrar (Lab 13)
    CategoryFilter/             Filtro por categoría con datos de la API (Lab 13)
    ProductGridSkeleton/        Esqueleto de carga del catálogo (Lab 13)
    ProtectedRoute/             Pantallas que exigen sesión o staff (Lab 14)
    UserMenu/                   Contador del carrito, usuario y "Log out" en la cabecera (Lab 14)
    QuantityStepper/            Control − n + de cantidad (Lab 14)
    FormField/                  Etiqueta + campo + mensaje de error de la API (Lab 12)
    TableSkeleton/              Esqueleto de carga de la tabla (Lab 12)
    ErrorMessage/               Mensaje de error con botón para reintentar (Lab 11)
    LoadingSkeleton/            Esqueleto de carga (Lab 11)
    PremieresCarousel/          Carrusel de estrenos (Lab 11)
    PremieresSection/           Sección de estrenos con sus tres estados (Lab 11)
    Toast/                      Aviso emergente (Lab 11)
    Header/Header.jsx           Marca, navegación y contador de favoritas
    Hero/Hero.jsx               Banner destacado; recibe el buscador por children
    MovieSearch/MovieSearch.jsx Buscador controlado (Lab 10)
    MovieList/MovieList.jsx     Filtra y dibuja la cartelera; estado vacío
    MovieCard/MovieCard.jsx     Tarjeta con botón de favorita
    Footer/Footer.jsx           Contacto e información
  pages/                        Páginas del Lab 12 (rutas)
    HomePage/                   Cartelera desde la API
    MoviesPage/                 Tabla, borrado y tres estados
    MovieFormPage/              Formulario de alta
    NotFoundPage/               Ruta desconocida
    CatalogPage/                Tienda: catálogo, filtro por categoría y borrado (Lab 13)
    ProductDetailPage/          Detalle de producto y "Add to cart" (Lab 14)
    CartPage/                   Carrito con total provisional y "Place order" (Lab 14)
    LoginPage/                  Ingreso con formulario controlado (Lab 14)
    MyOrdersPage/               Mis pedidos (protegida) (Lab 14)
    ProductFormPage/            Alta y edición de producto (Lab 13)
  context/                Lab 14: AuthProvider (identidad) y CartProvider (carrito) encima de las rutas
  services/               Capa de servicios: lo único que habla con la API (Lab 13)
    authService.js        login, me, logout (Lab 14)
    orderService.js       list, get, create (Lab 14)
    apiClient.js          Axios: dirección base, apiRequest, errores y (Lab 15) tokens JWT + interceptores
    productService.js     list, get, create, update, remove
    categoryService.js    list, get, create, update, remove
    movieService.js       list, create, remove (películas del Lab 12)
  hooks/
    useResource.js        Petición por servicio con carga, datos y error (Lab 13)
    useProducts.js / useProduct.js / useCategories.js   Hooks del catálogo (Lab 13)
    useMovies.js          GET de películas con carga, datos y error (Lab 12)
    useScrollToHash.js    Desplazarse a /#seccion con React Router (Lab 12)
    useDebounce.js        Retardo (buscador y tamaño de ventana)
    useWindowSize.js      Tamaño de la ventana (Lab 11)
    usePremieres.js       Petición de estrenos: cargando, con datos o error (Lab 11)
    useToast.js           Aviso que se oculta solo (Lab 11)
  lib/
    adaptMovie.js         Patrón adaptador: datos crudos → modelo de la app (Lab 11)
    api.js                Petición simulada de estrenos (Lab 11)
    cartReducer.js        Lógica pura del carrito: add, setQuantity, remove, clear (Lab 14)
    storage.js            Lectura/escritura segura de localStorage (Lab 14)
    adaptOrder.js / adaptUser.js   Adaptadores de pedidos y usuario (Lab 14)
    adaptProduct.js       Adaptadores de producto y categoría, cuerpo del formulario, precio en S/ (Lab 13)
  data/
    premieres.js          Estrenos en formato crudo de API (Lab 11)
  styles/                 Arquitectura CSS (ver abajo)
  App.jsx                 Composición de la página
  main.jsx                Punto de entrada
docs/
  INFORME-LAB09.md        Informe del Lab 09
  INFORME-LAB10.md        Informe del Lab 10
  INFORME-LAB11.md        Informe del Lab 11
  INFORME-LAB12.md        Informe del Lab 12
  INFORME-LAB13.md        Informe del Lab 13
  diagrams/catalog-er.png Diagrama del catálogo (Lab 13)
  diagrams/orders-er.png  Diagrama de pedidos (Lab 14)
  diagrams/cart-architecture.png  Dónde viven la identidad y el carrito (Lab 14)
  INFORME-LAB14.md        Informe del Lab 14
  AUDITORIA-LAB15.md      Auditoría de seguridad del Lab 15
  lab15-checklist.md      Cumplimiento del Lab 15
  lab09-checklist.md      Cumplimiento del Lab 09
  lab10-checklist.md      Cumplimiento del Lab 10
  lab11-checklist.md      Cumplimiento del Lab 11
  lab12-checklist.md      Cumplimiento del Lab 12
  lab13-checklist.md      Cumplimiento del Lab 13
  lab14-checklist.md      Cumplimiento del Lab 14
  evidence/
    jsx-errors.md         Errores JSX del Lab 09
    screenshots/          Capturas del Lab 09
    lab10/                Capturas del Lab 10
    lab11/                Capturas del Lab 11
```

## Componentes y props

![Recorte de la interfaz en componentes](docs/evidence/screenshots/08-component-breakdown.png)

| Componente | Responsabilidad | Props o datos |
| --- | --- | --- |
| `App` | Adapta los datos, guarda lo compartido (favoritas, búsqueda, aviso) y compone la página | — |
| `Header` | Nombre del cine, navegación y contador de favoritas | `favoritesCount` |
| `Hero` | Banner de la película destacada con el buscador | `movie`, `children` |
| `MovieSearch` | Buscador controlado con botones Search y Clear | `value`, `onChange`, `onSubmit`, `onClear` |
| `PremieresSection` | Estrenos con sus estados de carga, error y datos | usa `usePremieres` |
| `LoadingSkeleton` | Tarjetas grises mientras carga | `count`, `label` |
| `ErrorMessage` | Explica el error y permite reintentar | `title`, `error`, `onRetry` |
| `PremieresCarousel` | Carrusel con anterior/siguiente | `premieres`; usa `useWindowSize` |
| `MovieList` | Filtra la cartelera y la dibuja en columnas según el ancho | `movies`, `searchTerm`, `favoriteIds`, `onToggleFavorite`, `onClearSearch`; usa `useWindowSize` |
| `MovieCard` | Tarjeta con botón de favorita | `movie`, `isFavorite`, `onToggleFavorite` |
| `Toast` | Aviso emergente | `toast`, `onClose` |
| `Button` | Botón o enlace con variante | `children`, `variant`, `href` y cualquier atributo |
| `Footer` | Datos de contacto y derechos | — |

Flujo de datos: `App` es el único componente que importa `movies.js`. Pasa `movies[0]` a `Hero` y el arreglo completo a `MovieList`, que lo filtra, lo recorre con `map` y crea un `MovieCard` por película:

```jsx
{visibleMovies.map((movie) => (
  <MovieCard
    key={movie.id}
    movie={movie}
    isFavorite={favoriteIds.includes(movie.id)}
    onToggleFavorite={onToggleFavorite}
  />
))}
```

Los componentes hijos no saben de dónde vienen los datos; solo usan lo que reciben por props. La `key` usa el `id` de cada película (nunca el índice), y los horarios usan `${id}-${showtime}`.

## Datos

> Desde el Lab 12 la cartelera ya no está en `src/data/movies.js`: llega de la API de Django con el mismo formato y pasa por el mismo adaptador. Los estrenos siguen simulados (Lab 11).

`src/data/movies.js` y `src/data/premieres.js` guardan los registros como los enviaría una API: `movie_id`, `name`, `poster_file`, `overview`, `age_rating`, `score` (0–100) y `show_times` (texto con horas en formato 24 h); los estrenos añaden `release_date`. `adaptMovie()` los convierte al modelo que usan los componentes: `id`, `title`, `image`, `synopsis`, `classification`, `rating` (0–10, o `null` si no hay), `showtimes` (arreglo ordenado) y `releaseDate`.

## Arquitectura CSS

`src/styles/index.css` es la única hoja que se importa (en `main.jsx`) y reúne el resto en orden:

| Archivo | Contenido |
| --- | --- |
| `variables.css` | Colores, tipografía, espaciados, alto de controles y transiciones |
| `base.css` | Reglas globales, tipografía y foco visible |
| `utilities.css` | Clases de utilidad (`visually-hidden`, `stack`, `cluster`, `text-center`) |
| `forms.css` | Etiquetas, campos de texto y buscador |
| `layout.css` | Contenedor y distribución general |
| `typography.css` | Escala tipográfica: etiquetas de sección, títulos, texto pequeño (Lab 11) |
| `button.css` | Componente Button y sus tres variantes |
| `premieres.css` | Estrenos: esqueleto de carga, mensaje de error y carrusel (Lab 11) |
| `toast.css` | Aviso emergente (Lab 11) |
| `header.css`, `hero.css`, `movie-list.css`, `movie-card.css`, `footer.css` | Estilos de cada componente |

La cuadrícula usa `repeat(auto-fit, minmax(...))`, así que pasa de cuatro columnas en escritorio a una en el celular.

## Lab 15: seguridad de la tienda

El trabajo está en la rama **`lab15`**, que parte de `lab14`.

### Qué cambió

| Tema | Antes (Lab 14) | Ahora (Lab 15) |
| --- | --- | --- |
| Token | `authtoken`, **no caducaba** | **JWT**: access de 5 min + refresh de 24 h, con rotación y lista negra |
| Cabecera | `Authorization: Token …` | `Authorization: Bearer …` |
| Permiso por defecto | `AllowAny` | `IsAuthenticated`; lo público se abre de forma explícita |
| Películas (API del Lab 12) | **Cualquiera podía crear y borrar** | Lectura pública; escritura solo staff |
| Token en el navegador | Token en `localStorage` junto al usuario | Access **solo en memoria** dentro de `apiClient.js`; refresh en una sola clave; el contexto guarda solo la identidad |
| Caducidad | 401 → cerrar sesión | 401 → **refresco automático** y reintento → si falla, ir a `/login` |
| Ingreso | Sin límite | 5 intentos por minuto (429) |
| Imágenes | Sin límite de tamaño | Máximo 2 MB |
| Producción | — | Con `DEBUG=False` no arranca con la clave de ejemplo; cabeceras de seguridad y cookies `Secure` |

### Instalar y levantar

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt       # agrega djangorestframework-simplejwt
python manage.py migrate              # tablas de la lista negra de tokens
python manage.py test                 # 46 pruebas (la matriz de permisos agrega 19 casos)
python manage.py runserver
```

Revisa que tu `backend/.env` tenga las variables nuevas de `.env.example`; si no están, se usan valores por defecto seguros. React: `npm run dev`.

### Rutas de autenticación

| Petición | Respuesta |
| --- | --- |
| `POST /api/auth/token/` `{"username","password"}` | **200** `{"access","refresh","user"}` · 401 credenciales incorrectas · 400 faltan campos · 429 demasiados intentos |
| `POST /api/auth/token/refresh/` `{"refresh"}` | **200** `{"access","refresh"}` (el refresh anterior queda en la lista negra) · 401 si caducó o ya se usó |
| `GET /api/auth/me/` con `Bearer` | **200** identidad · 401 sin token, con token caducado o alterado |
| `POST /api/auth/logout/` `{"refresh"}` con `Bearer` | **205**: el refresh entra a la lista negra |

Prueba con un cliente REST (PowerShell):

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/auth/token/ -ContentType "application/json" `
  -Body (@{ username = "<usuario>"; password = "<contraseña>" } | ConvertTo-Json)
# Sin token → 401
Invoke-WebRequest http://127.0.0.1:8000/api/orders/ -SkipHttpErrorCheck | Select-Object StatusCode
# Con token → 200
Invoke-WebRequest http://127.0.0.1:8000/api/orders/ -Headers @{ Authorization = "Bearer $($login.access)" } | Select-Object StatusCode
```

### Permisos por recurso

| Recurso | Anónimo | Cliente con token | Staff |
| --- | --- | --- | --- |
| `GET` productos, categorías y películas | ✅ 200 | ✅ 200 | ✅ 200 |
| `POST/PATCH/DELETE` productos, categorías y películas | ❌ 401 | ❌ **403** | ✅ |
| `GET/POST` pedidos | ❌ 401 | ✅ solo los suyos | ✅ solo los suyos |
| Pedido de otro usuario | ❌ 401 | ❌ **404** | ❌ 404 |
| `PATCH/DELETE` pedidos | ❌ 401 | ❌ 405 | ❌ 405 (se gestionan en el admin) |

La tabla completa se comprueba desde fuera, por HTTP, en `backend/accounts/test_permissions.py`.

### El token en el cliente

- Todo vive en **`src/services/apiClient.js`**: `setSessionTokens`, `clearSessionTokens` y los interceptores. Ningún componente, hook ni contexto lee el token, y nunca se escribe en la consola.
- **El access token está solo en memoria**, así que al recargar se pierde. El refresh está en `localStorage` (`cinema-espiritu:refresh`) para recuperar la sesión. El contexto guarda solo la identidad (`cinema-espiritu:user`), que no es secreta.
- **Interceptor de petición:** agrega `Authorization: Bearer <access>` a todas las peticiones.
- **Interceptor de respuesta:** ante un 401, hace **un solo** `POST /auth/token/refresh/` (compartido si fallan varias peticiones a la vez), guarda el par nuevo y repite la petición. Si el refresh tampoco vale, borra los tokens y `AuthProvider` lleva a `/login` («Your session expired»). Después de ingresar, vuelve a la pantalla donde estaba.
- **Pendiente:** llevar el refresh a una cookie httpOnly (ver la auditoría).

### Variables de entorno

| Dónde | Variable | Para qué |
| --- | --- | --- |
| `backend/.env` | `DJANGO_SECRET_KEY` | Clave de Django (y de firma JWT); con `DEBUG=False` no se acepta la de ejemplo |
| `backend/.env` | `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` | Cambian entre máquinas |
| `backend/.env` | `JWT_ACCESS_MINUTES`, `JWT_REFRESH_HOURS`, `LOGIN_THROTTLE_RATE`, `DJANGO_ADMIN_URL`, `MAX_PRODUCT_IMAGE_MB` | Ajustes de seguridad |
| `.env.local` (React) | `VITE_API_URL` | **Solo la dirección del API.** Todo lo que empieza con `VITE_` se empaqueta en el JavaScript que descarga el navegador: ahí nunca va un secreto |

### Auditoría

La auditoría completa, con **27 comprobaciones**, está en [docs/AUDITORIA-LAB15.md](docs/AUDITORIA-LAB15.md): qué se encontró, qué se corrigió y qué queda pendiente.

## Lab 14: componentes de la tienda (ingreso, carrito y pedidos)

El trabajo está en la rama **`lab14`**, que parte de `lab13`. La tienda ya funciona de punta a punta: **ver productos → agregar al carrito → ingresar → crear el pedido → verlo en «mis pedidos»**.

### Los cuatro componentes

| Componente | Servidor (Django) | Cliente (React) |
| --- | --- | --- |
| **Base de datos** | `Order` (usuario, fecha, estado, total) y `OrderItem` (producto, cantidad, `unit_price` del momento) en la app `orders`; `Token` de `rest_framework.authtoken` | `localStorage`: `cinema-espiritu:session` (token + identidad) y `cinema-espiritu:cart` (carrito) |
| **Rutas** | `/api/auth/login/`, `/api/auth/me/`, `/api/auth/logout/`, `/api/orders/`, `/api/orders/{id}/` | `/shop`, `/shop/products/:id`, `/cart`, `/login`, `/orders` 🔒, `/shop/new` 🔒 staff, `/shop/:id/edit` 🔒 staff |
| **Vistas** | `LoginView`, `MeView`, `LogoutView`, `OrderViewSet` (`IsAuthenticated`), catálogo con `IsStaffOrReadOnly` | `AuthProvider`, `CartProvider`, `ProtectedRoute`, servicios `authService` y `orderService` |
| **Plantillas / pantallas** | Admin: pedido con sus líneas en bloque (`TabularInline`) | `LoginPage`, `ProductDetailPage`, `CartPage`, `MyOrdersPage`, `UserMenu` en la cabecera |

### Cómo levantarlo (después de bajar la rama `lab14`)

```powershell
# Terminal 1: API
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py migrate              # crea authtoken y orders
python manage.py test                 # 37 pruebas (movies, catalog, accounts, orders)
python manage.py runserver
```

Luego, en `http://127.0.0.1:8000/admin/`, crea **dos usuarios de prueba** (Users → Add user) con las credenciales acordadas en clase. Para probar la última unidad, deja un producto con `stock = 1` (por ejemplo *Midnight Train T-Shirt*).

```powershell
# Terminal 2: React
npm run dev                           # http://localhost:5173/shop
```

### Ingreso (punto de entrada de la API)

| Petición | Respuesta |
| --- | --- |
| `POST /api/auth/login/` con `{"username","password"}` correctos | **200** `{"token": "…40 caracteres…", "user": {"id","username","full_name","email","is_staff"}}` |
| Contraseña o usuario incorrectos (o usuario inactivo) | **401** `{"detail": "Invalid username or password."}` |
| Falta un campo | **400** `{"username": ["This field may not be blank."], …}` |
| `GET /api/auth/me/` sin token | **401** `{"detail": "Authentication credentials were not provided."}` |
| `GET /api/auth/me/` con `Authorization: Token <key>` | **200** con la identidad |
| `POST /api/auth/logout/` con token | **204**: el token se borra y deja de servir |

La vista usa `authenticate()` de Django, así que valida contra el mismo sistema que el admin (contraseñas con hash y usuarios activos).

Prueba desde un cliente REST (PowerShell):

```powershell
$body = @{ username = "<usuario>"; password = "<contraseña>" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/auth/login/ -ContentType "application/json" -Body $body
```

### Identidad en el cliente

- `AuthProvider` guarda `{ token, user }` en el estado de React **y** en `localStorage`, así que cualquier pantalla sabe quién está dentro con `useAuth()`, incluso después de recargar.
- `services/session.js` tiene el token en memoria y un interceptor de Axios (`apiClient.js`) lo envía como `Authorization: Token <key>`.
- **La identidad no se vuelve a consultar en cada pantalla:** basta con la respuesta del login. Si el token deja de valer (logout en otra pestaña o borrado en el admin), la primera respuesta 401 cierra la sesión y la pantalla de ingreso avisa «Your session ended».
- La cabecera muestra el nombre del usuario, **My orders** y **Log out**. Salir llama a `/api/auth/logout/` y borra la sesión del navegador.

### Dónde vive el carrito y por qué ahí

![Arquitectura](docs/diagrams/cart-architecture.png)

- **En `CartProvider`, encima de `<Routes>` (en `main.jsx`)**. La cabecera (contador), el catálogo, el detalle y la pantalla del carrito son hermanos; su ancestro común es el proveedor. Al cambiar de ruta se desmonta la página, pero el proveedor no, así que **todas las pantallas leen el mismo carrito**.
- **La lógica está en un reducer puro** (`lib/cartReducer.js`): `add`, `setQuantity`, `remove`, `clear` y `updateStock`. Limita cada cantidad a `1..stock` y junta las líneas repetidas.
- **Persistencia en `localStorage`** (`cinema-espiritu:cart`): el estado inicial se lee del navegador antes del primer render y cada cambio se guarda. **El carrito sobrevive a recargar la página**, y el evento `storage` lo sincroniza entre pestañas.
- **No vive en el servidor** porque se puede armar sin iniciar sesión. El servidor solo lo recibe al crear el pedido.
- **El total del carrito es provisional**: usa el precio que se vio. El total real lo calcula el servidor.

### Pedidos

| Petición | Qué hace |
| --- | --- |
| `POST /api/orders/` con `{"items": [{"product_id", "quantity"}]}` | Junta productos repetidos, toma **el precio de la base de datos** (ignora cualquier precio que mande el cliente), descuenta el stock, calcula el total y responde **201** con el pedido en estado `pending` |
| Stock insuficiente | **409** `{"detail": "Not enough stock for “…” (asked 1, left 0).", "unavailable": [{"product_id","name","requested","available"}]}`; no se descuenta nada |
| `GET /api/orders/` | Solo los pedidos del usuario del token («mis pedidos»); 3 consultas SQL sin importar cuántos haya |
| `GET /api/orders/{id}/` de otro usuario | **404** |
| Cualquiera sin token | **401** (ocultar la pantalla en React no basta: la API también está protegida) |

### Caso de la última unidad

Con *Midnight Train T-Shirt* en `stock = 1`, dos clientes la tienen en el carrito:

1. **Cliente 1** crea el pedido → **201**, el stock queda en 0 y el pedido aparece en «mis pedidos».
2. **Cliente 2** crea el pedido después → **409** «Not enough stock for “Midnight Train T-Shirt” (asked 1, left 0)». La interfaz muestra el aviso rojo, marca la línea con «Sold out: remove it to continue», desactiva **Place order** y **conserva el carrito**.

### ¿Cuándo se descuenta el stock?

**Al crear el pedido**, no al pagarlo. Así nadie puede comprar algo que ya se reservó para otro, y el cliente sabe de inmediato si hay stock. Lo malo es que un pedido abandonado deja unidades reservadas. Cuando llegue la pasarela de pago (semana 16) haría falta **cancelar los pedidos `pending` vencidos** (por ejemplo, después de 30 minutos) y devolver su stock. Descontar al pagar evitaría esas reservas, pero dos clientes podrían pagar la misma última unidad y habría que devolverle el dinero a uno.

**Si dos pedidos llegan a la vez:** leer el stock, compararlo y luego restarlo en Python tiene una carrera (los dos leen 1 y los dos restan). Por eso el descuento es **una sola sentencia condicional en la base de datos**:

```python
updated = Product.objects.filter(pk=product.pk, stock__gte=quantity).update(stock=F('stock') - quantity)
```

Si el otro pedido ya tomó la unidad, el `UPDATE` afecta 0 filas y el pedido falla con 409. Todo va dentro de `transaction.atomic()`, así que si una línea falla se deshacen las anteriores. Con SQLite las escrituras ya se hacen una por una. En PostgreSQL esto también es seguro, porque la fila queda bloqueada durante el `UPDATE`. Además, se podría usar `select_for_update()` o una restricción `CHECK (stock >= 0)`.

Detalle en el [informe del Lab 14](docs/INFORME-LAB14.md) y el [checklist](docs/lab14-checklist.md).

## Lab 13: estructura de comercio electrónico

El trabajo está en la rama **`lab13`**, que parte de `lab12`. La app de cine ahora tiene una **tienda** (*Shop*) con snacks, bebidas y merchandising.

### Reparto entre servidor y cliente

| Lado | Carpeta | Qué hace |
| --- | --- | --- |
| **Servidor** (Django + DRF) | `backend/` | Guarda los datos y las imágenes, valida y expone la API REST. Apps: `movies` (Lab 12) y **`catalog`** (Lab 13), una por responsabilidad. El administrador de Django sirve para dar de alta categorías y productos. |
| **Cliente** (React + Vite) | raíz del repo | Pinta las pantallas. **Solo** la carpeta `src/services/` habla con la API; páginas y hooks llaman a los servicios. |

Orígenes: la API acepta peticiones del navegador solo desde `http://localhost:5173` y `http://127.0.0.1:5173` (CORS). React llama a `http://127.0.0.1:8000/api` (`VITE_API_URL`).

### Diagrama del catálogo

![Diagrama del catálogo](docs/diagrams/catalog-er.png)

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : "has products"
    CATEGORY {
        bigint id PK
        varchar name UK
        varchar slug UK
        varchar description
    }
    PRODUCT {
        bigint id PK
        bigint category_id FK
        varchar name
        text description
        decimal price
        int stock
        varchar image
        datetime created_at
        datetime updated_at
    }
```

### Cómo levantarlo (después de bajar la rama `lab13`)

**Terminal 1: API**

```powershell
cd backend
.\.venv\Scripts\Activate.ps1          # si no existe: python -m venv .venv
pip install -r requirements.txt       # agrega Pillow (imágenes)
python manage.py migrate              # crea las tablas del catálogo
python manage.py seed_catalog         # 3 categorías y 9 productos con imagen
python manage.py createsuperuser      # para entrar a /admin/
python manage.py test                 # pruebas de movies y catalog
python manage.py runserver
```

**Terminal 2: React**

```powershell
npm install
npm run dev
```

Abrir `http://localhost:5173/shop`. Administrador: `http://127.0.0.1:8000/admin/`.

### Tabla de la API

| Recurso | Método | Dirección | Respuesta |
| --- | --- | --- | --- |
| Productos | GET | `/api/products/` | Lista con la **categoría anidada** (`id`, `name`, `slug`, `description`) |
| Productos por categoría | GET | `/api/products/?category=snacks` (slug o id) | Lista filtrada |
| Un producto | GET | `/api/products/{id}/` | Producto con su categoría |
| Crear producto | POST | `/api/products/` | 201. JSON o `multipart/form-data` si lleva imagen; se envía `category_id` |
| Modificar producto | PATCH / PUT | `/api/products/{id}/` | 200 con el producto actualizado |
| Eliminar producto | DELETE | `/api/products/{id}/` | 204 |
| Categorías | GET | `/api/categories/` | Lista con `product_count` |
| Una categoría / crear / modificar | GET, POST, PATCH, PUT | `/api/categories/` y `/api/categories/{id}/` | — |
| Eliminar categoría | DELETE | `/api/categories/{id}/` | 204, o **409** si todavía tiene productos |
| Imágenes | GET | `/media/products/...png` | Solo con `DEBUG=True` |

Ejemplo de un producto (una sola petición trae lo que la tarjeta necesita):

```json
{
  "id": 1,
  "name": "Large Popcorn",
  "description": "Fresh buttered popcorn in a 130 oz bucket.",
  "price": "18.50",
  "stock": 40,
  "is_available": true,
  "image": "http://127.0.0.1:8000/media/products/large-popcorn.png",
  "category": { "id": 3, "name": "Snacks", "slug": "snacks", "description": "Popcorn, nachos and sweets to enjoy during the movie." },
  "created_at": "2026-11-27T22:10:00-05:00",
  "updated_at": "2026-11-27T22:10:00-05:00"
}
```

El serializador anida `CategorySummarySerializer` como solo lectura y recibe la categoría por `category_id`. La vista usa `select_related('category')`, así que el listado completo sale en **una sola consulta SQL** (lo comprueba la prueba `test_product_list_uses_a_single_query`).

### Capa de servicios (cliente)

| Archivo | Qué contiene |
| --- | --- |
| `src/services/apiClient.js` | Instancia de Axios con la **dirección base en un solo sitio**, `apiRequest()` (la única función que ejecuta peticiones) y `toApiError()` (mensajes claros por estado y por campo) |
| `src/services/productService.js` | `list({ categoryId })`, `get(id)`, `create(values)`, `update(id, values)`, `remove(id)` |
| `src/services/categoryService.js` | `list()`, `get(id)`, `create(data)`, `update(id, data)`, `remove(id)` |
| `src/services/movieService.js` | `list()`, `create()`, `remove()` (Lab 12, movido aquí) |

**Ningún componente importa Axios ni escribe una URL.** Se puede comprobar así:

```powershell
Select-String -Path src\components\*\*.jsx, src\pages\*\*.jsx, src\hooks\*.js -Pattern "axios|http://"
```

El comando no devuelve nada.

### Pantallas

| Ruta | Página | Petición al entrar | Qué hace |
| --- | --- | --- | --- |
| `/shop` | `CatalogPage` | `GET /products/` y `GET /categories/` | Tarjetas con imagen, categoría, precio en S/ y stock. Filtro por categoría (chips cargados del API, guardado en `?category=`). Tres estados: esqueleto, tarjetas y error con reintento. Borrar con confirmación. |
| `/shop/new` | `ProductFormPage` | `GET /categories/` | Formulario controlado; categorías del API en la lista desplegable; `POST`; vuelve al catálogo. |
| `/shop/:id/edit` | `ProductFormPage` | `GET /products/{id}/` y `GET /categories/` | El mismo formulario con los datos cargados; `PATCH`; vuelve al catálogo. |

Después de crear, editar o borrar, el catálogo muestra el cambio sin recargar la página: navega con React Router y vuelve a pedir la lista, o, al borrar, refresca la lista y los contadores de cada categoría.

Detalle en el [informe del Lab 13](docs/INFORME-LAB13.md) y el [checklist](docs/lab13-checklist.md).

## Lab 12: servicios web (Django + React con Axios)

El trabajo de este laboratorio está en la rama **`lab12`**. El repositorio tiene los dos lados:

| Lado | Carpeta | Dirección | Origen que espera |
| --- | --- | --- | --- |
| Servidor (API de Django + DRF) | `backend/` | `http://127.0.0.1:8000/api/` | Acepta peticiones del navegador **solo** desde `http://localhost:5173` y `http://127.0.0.1:5173` (variable `CORS_ALLOWED_ORIGINS`). |
| Cliente (React + Vite) | raíz del repo | `http://localhost:5173/` | Llama a la API en `http://127.0.0.1:8000/api` (variable `VITE_API_URL`; ese valor es el predeterminado). |

> Sobre la "API del laboratorio 8": este repositorio no tenía backend, así que en `backend/` se creó la API de películas con los mismos campos que ya usaba el adaptador del Lab 11 (`movie_id`, `name`, `overview`, `poster_file`, `age_rating`, `score`, `show_times`, `release_date`). Gracias a eso los componentes no cambiaron: solo cambió de dónde salen los datos.

### Cómo levantar los dos lados (Windows, PowerShell)

Se necesitan **dos terminales** abiertas a la vez.

**Terminal 1 — API de Django**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py loaddata movies
python manage.py test movies
python manage.py runserver
```

- `loaddata movies` carga las 8 películas de la cartelera (`movies/fixtures/movies.json`).
- Comprobar en el navegador: `http://127.0.0.1:8000/api/` (raíz de la API) y `http://127.0.0.1:8000/api/movies/` (listado).
- Si PowerShell no deja activar el entorno: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y volver a intentarlo.
- La clave secreta, el modo DEBUG, los hosts y los orígenes de CORS se leen de `backend/.env` (no se sube al repositorio); `settings.py` no tiene credenciales escritas.

**Terminal 2 — React**

```powershell
npm install
npm run dev
```

Abrir `http://localhost:5173/`. Vite usa siempre el puerto 5173 (`strictPort`), porque es el origen autorizado en la API. Para apuntar a otra API, copiar `.env.example` a `.env.local` y cambiar `VITE_API_URL`.

### Recursos que se consumen

| Operación | Petición | Dónde se usa |
| --- | --- | --- |
| Listar | `GET /api/movies/` | Inicio (cartelera y banner) y **Manage movies** |
| Crear | `POST /api/movies/` | **Manage movies → + Add movie** |
| Eliminar | `DELETE /api/movies/{id}/` | Botón **Delete → Confirm** de cada fila |

### Cliente de la API

- `src/lib/httpClient.js` (desde el Lab 13: `src/services/apiClient.js`): instancia de Axios con la **dirección base en un solo sitio** (`API_BASE_URL`), tiempo máximo de 8 s y `toApiError()`, que convierte cualquier fallo en un mensaje legible (servidor apagado o CORS, 400 con los mensajes de cada campo, 404, 5xx).
- `src/lib/moviesApi.js` (desde el Lab 13: `src/services/movieService.js` con `list`, `create` y `remove`): `listMovies()`, `createMovie()` y `deleteMovie()`. Ningún componente escribe una URL. Las respuestas pasan por `adaptMovie()` y el formulario se traduce al formato de la API con `toRawMovie()`.
- `src/hooks/useMovies.js`: hace el `GET` dentro de `useEffect` al montar el componente y expone los tres estados (`loading`, `ready`, `error`), `reload()` (vuelve al esqueleto) y `refresh()` (pide otra vez sin quitar la tabla, tras borrar). Cancela la petición con `AbortController` si se sale de la página.

### Pantallas

| Ruta | Página | Qué hace |
| --- | --- | --- |
| `/` | `HomePage` | Cartelera y banner con datos de la API; estrenos del Lab 11 |
| `/manage` | `MoviesPage` | Tabla con las películas; borrar con confirmación |
| `/manage/new` | `MovieFormPage` | Formulario de alta con entradas controladas |

Las rutas usan `react-router-dom`. La navegación tiene el enlace **Manage movies**.

### Los tres estados de la pantalla de listado

| Momento | Petición | Qué se muestra |
| --- | --- | --- |
| Al entrar | `GET /api/movies/` | **Carga:** filas grises con la forma de la tabla (`TableSkeleton`) |
| La API responde 200 | — | **Datos:** tabla con afiche, título, clasificación, puntuación y horarios, y el botón Delete |
| Sin respuesta (servidor apagado o CORS) | — | **Error:** recuadro rojo con el motivo, la dirección de la API, qué revisar y el botón **Try again** |

### Errores provocados

| Caso | Cómo se provoca | Resultado esperado |
| --- | --- | --- |
| CORS | En `backend/.env` dejar `CORS_ALLOWED_ORIGINS=http://localhost:3000` y reiniciar `runserver` | La consola del navegador muestra *"…has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource."* y la pantalla, el estado de error. Al restaurar el valor y reiniciar, vuelve a cargar. |
| Validación | **+ Add movie → Save movie** con el título vacío | La API responde 400 `{"name": ["This field may not be blank."]}` y el mensaje aparece en rojo bajo **Title**. También: puntuación `150` u horario `25:00`. |
| Servidor apagado | `Ctrl+C` en la terminal de Django con la app abierta y pulsar **Reload** | Estado de error (no pantalla en blanco). Al volver a levantar Django, **Try again** carga la tabla. |

Detalle en el [informe del Lab 12](docs/INFORME-LAB12.md) y el [checklist](docs/lab12-checklist.md).

## Lab 11: comunicación entre componentes y hooks propios

El trabajo de este laboratorio está en la rama **`lab11`**.

![Árbol de componentes y dónde vive cada dato](docs/evidence/lab11/00-component-tree.png)

### Estado elevado al ancestro común

| Dato | Dónde vive | Quién lo usa | Por qué ahí |
| --- | --- | --- | --- |
| Favoritas (`favoriteIds`) | `App` | `Header` (contador) y `MovieList` → `MovieCard` | `Header` y `MovieList` son hermanos; su ancestro común más cercano es `App`. |
| Texto del buscador (`searchText`) | `App` | `MovieSearch` (dentro de `Hero`) y `MovieList` | `Hero` y `MovieList` son hermanos. |
| Aviso (`toast`) | `App` (`useToast`) | `Toast` | Lo dispara el cambio de favoritas, que ocurre en `App`. |
| Estrenos (`status`, `premieres`, `error`) | `PremieresSection` (`usePremieres`) | Solo esa sección | Nadie más los usa: no se suben a `App`. |
| Simular error | `PremieresSection` | Solo esa sección | Igual que arriba. |
| Posición del carrusel (`start`) | `PremieresCarousel` | Solo el carrusel | Estado local. |

**Por qué el contador de favoritas no puede vivir en `Header`.** Las favoritas cambian cuando se pulsa el botón de una `MovieCard`, que está dentro de `MovieList`. `Header` y `MovieList` son hermanos, y en React los datos solo bajan de padre a hijo: un hermano no puede leer ni cambiar el estado de otro. Si el contador viviera en `Header`, las tarjetas no tendrían forma de actualizarlo. Por eso las favoritas viven en `App`, el ancestro común más cercano. `App` le pasa a `Header` solo el número (`favoriteIds.length`), no la lista, porque la cabecera no necesita más.

### Hooks propios: qué lógica se extrajo y quién la comparte

| Hook | Lógica que encapsula | Dónde se usa |
| --- | --- | --- |
| `useDebounce` | Esperar a que un valor deje de cambiar | `App` (buscador) y dentro de `useWindowSize` → llega a `MovieList` y `PremieresCarousel` |
| `useWindowSize` | Leer el ancho de la ventana y escuchar `resize` (con limpieza) | `MovieList` (tarjetas por fila) y `PremieresCarousel` (tarjetas por vista) |
| `usePremieres` | Petición con tres estados, `reload()` e ignorar respuestas viejas | `PremieresSection` |
| `useToast` | Mostrar un aviso que se oculta solo tras 3 s | `App` |

Sin estos hooks, la lógica de escuchar el tamaño de la ventana y la del temporizador se repetiría en cada componente que la usa.

### Patrón adaptador

Los datos llegan en formato de API (`movie_id`, `name`, `poster_file`, `score` de 0 a 100, `show_times` como texto). `adaptMovie()` los convierte al modelo de la app (`id`, `title`, `image`, `rating` de 0 a 10, `showtimes` ordenados) y pone valores por defecto si falta algo. La cartelera y los estrenos pasan por el mismo adaptador, así que los componentes nunca leen los nombres crudos.

### Estados de carga y de error

`usePremieres` simula la petición con `fetchPremieres()` (1,5 s de retardo). Mientras carga se muestra el esqueleto; con datos, el carrusel; si falla, un mensaje que explica el error y un botón **Try again**. Para ver el error: marcar **Simulate network error** y pulsar **Reload premieres**, o abrir `http://localhost:5173/?fail=1`.

| Cargando | Con datos | Error |
| --- | --- | --- |
| ![Cargando](docs/evidence/lab11/03-premieres-loading.png) | ![Carrusel](docs/evidence/lab11/04-premieres-carousel.png) | ![Error](docs/evidence/lab11/06-premieres-error.png) |

### Aviso emergente y botón Clear

`MovieCard` solo llama a `onToggleFavorite(id)`; no sabe que existe un aviso. `App` cambia las favoritas y llama a `showToast()`.

El botón **Clear** del banner llama a `onClear()`. `App` vacía `searchText` y el filtro se aplica al instante, sin esperar el retardo, así que el campo y la cartelera quedan sincronizados.

Detalle en el [informe del Lab 11](docs/INFORME-LAB11.md).

## Lab 10: componentes reutilizables, estado y eventos

### Componentes reutilizables

| Componente | Por qué es reutilizable | Dónde se usa |
| --- | --- | --- |
| `Button` | Recibe el texto por `children` y el aspecto por `variant` (`primary`, `secondary`, `ghost`). Si recibe `href` se dibuja como enlace; si no, como `<button>`. Pasa el resto de props (`onClick`, `aria-pressed`, `type`...) al elemento. | Buscar (Hero), Explore now showing (Hero), favorita de cada tarjeta, Clear search (estado vacío) y Back to top (Footer) |
| `MovieCard` | Solo depende de sus props `movie`, `isFavorite` y `onToggleFavorite`. | 8 veces en `MovieList` |
| `Hero` | Recibe por `children` lo que va dentro del banner; aquí, el buscador. | `App` |
| `MovieSearch` | Es una entrada controlada: el padre le da `value`, `onChange` y `onSubmit`. | Dentro de `Hero` |
| `useDebounce` | Hook genérico que retrasa cualquier valor. | El texto del buscador en `App` |

### Dónde vive cada dato que la app recuerda

| Dato | Dónde vive | Por qué ahí |
| --- | --- | --- |
| `favoriteIds` (favoritas) | Estado de `App` con `useState` | Lo usan el `Header` (contador) y cada `MovieCard` (botón). Por eso va en el padre común. Las tarjetas no lo modifican: llaman a `onToggleFavorite(id)` y `App` actualiza la lista. |
| Favoritas guardadas | `localStorage`, clave `cinema-espiritu:favorites` | `App` las lee al iniciar (`useState(readStoredFavorites)`) y las guarda con `useEffect` cada vez que cambian, así sobreviven a una recarga. |
| `searchText` (lo que se escribe) | Estado de `App` | Se escribe en `MovieSearch` (dentro de `Hero`), pero lo necesita `MovieList` y el botón "Clear search" del estado vacío lo borra. Si viviera en `MovieSearch`, `MovieList` no podría limpiarlo. |
| `searchTerm` (texto con retardo) | `useDebounce(searchText, 400)` en `App` | Solo cambia cuando el usuario deja de escribir 400 ms; es el que usa el filtro. |
| Películas visibles | No es estado: se calculan en `MovieList` en cada render | Salen de `movies` + `searchTerm`; guardarlas en estado duplicaría datos. |
| `isFavorite` de cada tarjeta | No es estado: `favoriteIds.includes(movie.id)` | Se deriva de las favoritas. |

El texto del buscador no se guarda en `localStorage` porque es temporal: al volver a la página se espera ver toda la cartelera.

### Comunicación hijo → padre

- `MovieCard` → `App`: `onToggleFavorite(movie.id)` al hacer clic en ☆/★.
- `MovieSearch` → `App`: `onChange(texto)` en cada pulsación y `onSubmit()` al pulsar Search.
- `MovieList` → `App`: `onClearSearch()` desde el estado vacío.

### Retardo del buscador

Al escribir "storm" la consola muestra cinco pulsaciones y un solo filtrado:

```text
[MovieSearch] keystroke: "s"
[MovieSearch] keystroke: "st"
[MovieSearch] keystroke: "sto"
[MovieSearch] keystroke: "stor"
[MovieSearch] keystroke: "storm"
[App] filtering listings by: "storm"
```

![Consola con el retardo del buscador](docs/evidence/lab10/11-console-debounce.png)

### Estado vacío

![Estado vacío del buscador](docs/evidence/lab10/07-empty-state.png)

Detalle completo en el [informe del Lab 10](docs/INFORME-LAB10.md).

## Errores típicos de JSX (Lab 09)

Se provocaron y corrigieron tres errores (detalle en [docs/evidence/jsx-errors.md](docs/evidence/jsx-errors.md)):

| Error | Mensaje | Solución |
| --- | --- | --- |
| `class` en vez de `className` | Invalid DOM property `class`. Did you mean `className`? | Usar `className` |
| Dos nodos raíz | Adjacent JSX elements must be wrapped in an enclosing tag. | Un solo contenedor o un fragmento `<>...</>` |
| `map` sin `key` | Each child in a list should have a unique "key" prop. | `key={movie.id}` |

## Pruebas

| Prueba | Resultado |
| --- | --- |
| `npm run build` | Compila sin errores |
| `npm run lint` | Sin advertencias ni errores |
| Página en el navegador | Header, Hero, 8 tarjetas, 24 horarios y Footer; consola sin errores |
| Favoritas | El botón cambia a ★ Favorite, el contador del Header sube y baja, y siguen tras recargar |
| Buscador | "storm" → 1 película; "pg-13" → 4; "zzz" → estado vacío; Clear search vuelve a 8 |
| Retardo | 5 pulsaciones → 1 filtrado |
| Estrenos | Esqueleto mientras carga, carrusel con 4 estrenos, error con Try again, `?fail=1` |
| Columnas | 4 por fila a 1366 px, 3 a 1024 px, 2 a 768 px, 1 a 390 px |
| Aviso | Aparece al marcar y desmarcar, y se oculta a los 3 s |
| Clear | Vacía el campo y muestra las 8 películas al instante |
| Datos | Cada tarjeta coincide con su registro de `movies.js` |
| Afiches | Los 8 SVG cargan correctamente |
| Celular (390 px) | Una columna, sin desplazamiento horizontal |
| Teclado | `Tab` muestra el enlace "Skip to content" y el foco es visible |

Más detalle en el [informe](docs/INFORME-LAB09.md).
