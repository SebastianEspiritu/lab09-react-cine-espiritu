# Checklist — Laboratorio 14

Alumno: Sebastián Espíritu · Sección 4-C24-B · Rama `lab14`

| Paso | Requisito | Dónde se cumple | Estado |
| --- | --- | --- | --- |
| 1 | `Order` (usuario, fecha, estado) y `OrderItem` (producto, cantidad, precio del momento) | `backend/orders/models.py`, `docs/diagrams/orders-er.png` | Cumplido |
| 2 | Migrar y registrar en el admin, con las líneas dentro del pedido | `orders/migrations/0001_initial.py`, `orders/admin.py` (`OrderItemInline`) | Cumplido |
| 3 | Serializadores de usuario y credenciales; ingreso con `authenticate()` que responde identidad y token, o el error | `accounts/serializers.py`, `accounts/views.py` (`LoginView`), `rest_framework.authtoken` en `INSTALLED_APPS` | Cumplido |
| 4 | Ruta del ingreso, 2 usuarios desde el admin, prueba con cliente REST (éxito y fallo) | `/api/auth/login/`; README → Ingreso | Cumplido (usuarios creados por el alumno) |
| 5 | Servicio de ingreso y pantalla con formulario controlado y mensaje de error | `services/authService.js`, `pages/LoginPage/` | Cumplido |
| 6 | Identidad y token en el estado y en el navegador; cabecera `Authorization`; nombre y salir en la cabecera | `context/AuthProvider.jsx`, `services/session.js`, interceptor en `apiClient.js`, `components/UserMenu/` | Cumplido |
| 7 | Rutas de catálogo, detalle, carrito, ingreso y mis pedidos; protección en React y en el servidor | `App.jsx`, `ProtectedRoute`; `OrderViewSet` con `IsAuthenticated`; catálogo con `IsStaffOrReadOnly` | Cumplido |
| 8 | Carrito compartido (agregar, cambiar cantidad, quitar), contador en la cabecera, persistencia | `context/CartProvider.jsx`, `lib/cartReducer.js`, `localStorage` | Cumplido |
| 9 | Pantalla del carrito con líneas, total y aviso de total provisional | `pages/CartPage/` | Cumplido |
| 10 | Crear el pedido (el servidor calcula el total, descuenta el stock, estado inicial) y listar solo los del usuario | `orders/serializers.py` (`OrderCreateSerializer`), `GET /api/orders/` | Cumplido |
| 11 | Última unidad: dos pedidos seguidos | Prueba `test_last_unit_second_order_gets_409` + interfaz (409, línea marcada) | Cumplido |
| 12 | Tabla servidor/cliente y justificación del descuento de stock y concurrencia | README → Lab 14; informe | Cumplido |
| 13 | Subir y entregar | Rama `lab14` | Push y entrega |

## Rúbrica

| Criterio | Evidencia |
| --- | --- |
| Base de datos, rutas, vistas y plantillas coherentes | Tabla «Los cuatro componentes» del README; flujo completo probado |
| Ingreso y uso de la identidad | Login 200/401/400, token en cada petición, nombre en la cabecera, sesión que sobrevive a recargar, sin consultar `/me/` en cada pantalla |
| Carrito compartido y persistente | `CartProvider` encima de las rutas + `localStorage` + sincronización entre pestañas |
| Observaciones | README: dónde vive el carrito y por qué, cuándo se descuenta el stock y concurrencia |

## Pruebas del servidor: 37 en OK

`movies` 8 · `catalog` 12 · `accounts` 8 · `orders` 9.
