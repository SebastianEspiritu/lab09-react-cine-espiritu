# Auditoría de seguridad — Cinema Espiritu (Lab 15)

Alumno: Sebastián Espíritu · Sección 4-C24-B · Rama `lab15`
Alcance: API de Django (`backend/`) y cliente de React (raíz), tal como estaban al cerrar el Lab 14.
Método: revisión del código y de la configuración, pruebas desde fuera (HTTP) con y sin token, y pruebas automáticas (`python manage.py test`).

Estado: ✅ corregido · ⚠️ corregido en parte · ⏳ pendiente · ✔️ ya estaba bien (comprobado)

| N.º | Comprobación | Hallazgo (antes) | Corrección aplicada | Estado |
| --- | --- | --- | --- | --- |
| 1 | Autenticación con token que caduca | El token de DRF (`authtoken`) **no caducaba nunca**: si alguien lo robaba, servía para siempre | JWT (`djangorestframework-simplejwt`). El access dura 5 min y el refresh 24 h, **con rotación y lista negra** | ✅ |
| 2 | Cerrar sesión invalida el token | El logout borraba el token; con JWT no hay nada que borrar | `/api/auth/logout/` manda el refresh a la lista negra; el access muere solo en ≤ 5 min | ✅ |
| 3 | Dónde guarda el cliente el token | El token se guardaba en `localStorage` junto a los datos del usuario, legible por cualquier script | Los tokens viven **solo en `services/apiClient.js`**. El access está en memoria; el refresh, en una sola clave. El contexto guarda solo la identidad (no secreta). Nunca se imprimen en la consola | ⚠️ |
| 4 | Token añadido por un solo punto | Ya lo hacía el interceptor de Axios | Ahora envía `Authorization: Bearer …` y además **renueva** el token ante un 401 y reintenta la petición | ✅ |
| 5 | Caducidad en el cliente | Un 401 cerraba la sesión sin intentar renovarla | Un 401 dispara un solo refresh compartido; si falla, cierra la sesión y lleva a `/login` (volviendo luego a la pantalla donde estaba) | ✅ |
| 6 | Permiso por defecto | `AllowAny`: una vista nueva sin permiso quedaba **abierta** | `IsAuthenticated` por defecto; lo público se abre de forma explícita | ✅ |
| 7 | Catálogo: lectura pública, escritura solo staff | Correcto desde el Lab 14 (`IsStaffOrReadOnly`) | Se movió a `accounts/permissions.py` y se reutiliza | ✔️ |
| 8 | **Películas (API del Lab 12)** | **Cualquiera, sin token, podía crear y borrar películas** | `IsStaffOrReadOnly` también en `movies`; las pantallas *Manage movies* son solo para staff | ✅ |
| 9 | Pedidos exigen token | Correcto (`IsAuthenticated`) | Comprobado: sin token 401, con token 200/201 | ✔️ |
| 10 | Pedidos: no se pueden editar ni borrar por la API | Correcto (el ViewSet no expone PATCH ni DELETE) | Comprobado: 405 | ✔️ |
| 11 | **Total manipulado** (paso 8) | Se envió `total: 0.01`, `status: paid` y `unit_price: 0.01` | **La API los ignoró**: guardó el total calculado con los precios de la base de datos y el estado `pending` | ✔️ |
| 12 | **Acceso a pedido ajeno** (paso 9) | Con el token de un cliente se pidió `/api/orders/{id}/` de otro cliente | **404**: el queryset filtra por `user=request.user` | ✔️ |
| 13 | Fuerza bruta en el ingreso | Sin límite de intentos | `ScopedRateThrottle`: 5 intentos por minuto y por IP (`LOGIN_THROTTLE_RATE`); el 6.º recibe **429** | ✅ |
| 14 | Mensajes de error | El ingreso responde lo mismo si el usuario no existe o si la contraseña es incorrecta (no revela qué usuarios existen) | Mantenido | ✔️ |
| 15 | Sesión de Django en la API (CSRF) | La API aceptaba la cookie de sesión del admin (`SessionAuthentication`) | Quitada: la API solo acepta JWT, así que no tiene superficie de CSRF | ✅ |
| 16 | Clave secreta | Venía de `.env`, pero se aceptaba la de ejemplo (`change-me…`) aunque `DEBUG=False` | Con `DEBUG=False`, Django **no arranca** si la clave es la de ejemplo o mide menos de 40 caracteres; `.env.example` explica cómo generarla | ✅ |
| 17 | Configuración por entorno (paso 10) | Clave, DEBUG, hosts y CORS ya estaban en `.env` | Se agregaron la vida de los tokens, la clave de firma JWT, el límite de ingreso, la dirección del admin y el tamaño máximo de imagen | ✅ |
| 18 | Variables de React | Solo `VITE_API_URL` (la dirección de la API) | Comprobado que ningún secreto empieza con `VITE_`; está documentado que todo lo de Vite llega al navegador | ✔️ |
| 19 | Secretos en el repositorio (paso 12) | Revisión del historial completo (`git log --all`): ningún `.env`, base de datos, imagen subida ni clave real | `.gitignore` cubre `.env`, `.env.local`, `db.sqlite3`, `media/` y `.venv/` | ✔️ |
| 20 | CORS | Lista exacta de orígenes, sin comodín | Mantenido | ✔️ |
| 21 | Subida de imágenes | Pillow valida que sea imagen, pero **no había límite de tamaño** | Máximo 2 MB (`MAX_PRODUCT_IMAGE_MB`) → 400 | ✅ |
| 22 | Cabeceras y cookies en producción | No se configuraban | Con `DEBUG=False`: `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, cookies `Secure`, redirección a HTTPS; HSTS por variable. `python manage.py check --deploy` deja **solo 1 aviso** (HSTS en 0, a propósito hasta tener HTTPS) | ⚠️ |
| 23 | HTTPS | Desarrollo en `http://` | Configurado para producción (punto 22) | ⏳ |
| 24 | Dirección del admin | `/admin/`, conocida por todos | Configurable con `DJANGO_ADMIN_URL` | ✅ |
| 25 | Contraseñas | Validadores de Django activos (longitud, comunes, numéricas, parecidas al usuario) | Mantenido. Al crear el superusuario se ve que Django avisa de una contraseña común | ✔️ |
| 26 | Dependencias con vulnerabilidades conocidas | No revisado | Pendiente: `pip install pip-audit` + `pip-audit` y `npm audit` (este último daba 0 vulnerabilidades en el Lab 12) | ⏳ |
| 27 | Registro de intentos fallidos / alertas | No existe | Pendiente: guardar en un log los 401/429 del ingreso | ⏳ |

## Pendientes y por qué

- **Refresh token en `localStorage` (n.º 3):** una inyección de script (XSS) podría leerlo. React escapa el contenido por defecto y no usamos `dangerouslySetInnerHTML`, lo que reduce el riesgo. La solución completa es enviarlo en una **cookie httpOnly + Secure + SameSite** emitida por Django, que ningún script puede leer. Eso exige HTTPS y un dominio común o CORS con credenciales.
- **HTTPS (n.º 22 y 23):** las opciones ya están en `settings.py`, pero solo tienen sentido al desplegar con certificado. HSTS queda en 0 hasta comprobar que HTTPS funciona.
- **Auditoría de dependencias y registro de intentos (n.º 26 y 27):** sin internet en la sesión de trabajo; se dejan como siguientes pasos.

## Comprobación desde fuera

`python manage.py test` ejecuta **46 pruebas (la matriz de permisos agrega 19 casos)**. Entre ellas, `accounts/test_permissions.py` recorre la matriz *anónimo / cliente / staff × recurso × método* y comprueba el código HTTP de cada caso. También hay pruebas de token caducado, token alterado, rotación del refresh, lista negra al salir, límite de intentos, total manipulado y pedido ajeno.
