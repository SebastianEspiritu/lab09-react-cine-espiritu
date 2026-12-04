# Informe — Laboratorio 14: Componentes de la aplicación de comercio electrónico

| Campo | Información |
| --- | --- |
| Curso | Desarrollo de Aplicaciones Empresariales |
| Sección | 4-C24-B |
| Docente | Michael Montgomery Rosell |
| Alumno | Sebastián Espíritu |
| Repositorio | https://github.com/SebastianEspiritu/lab09-react-cine-espiritu (rama `lab14`) |

## Resumen

La tienda del cine funciona de punta a punta: catálogo → detalle → carrito → ingreso → pedido → «mis pedidos».

- **Servidor:** apps `accounts` (ingreso con token) y `orders` (pedidos), catálogo con escritura solo para staff, 37 pruebas.
- **Cliente:** `AuthProvider` y `CartProvider` encima de las rutas, persistidos en `localStorage`; pantallas de ingreso, detalle, carrito y mis pedidos; rutas protegidas.

La explicación completa (tabla servidor/cliente, dónde vive el carrito y por qué, el caso de la última unidad, cuándo se descuenta el stock y qué pasa si dos pedidos llegan a la vez) está en el README, sección *Lab 14*.

## Diagramas

![Pedidos](diagrams/orders-er.png)

![Carrito e identidad](diagrams/cart-architecture.png)

## Conclusiones

1. La identidad devuelta por el ingreso, guardada en un proveedor y en el navegador, permite que todas las pantallas sepan quién está dentro sin volver a preguntarle a la API.
2. Colocar el carrito en un proveedor por encima de las rutas lo comparte entre pantallas, y guardarlo en `localStorage` lo hace sobrevivir a las recargas.
3. El servidor debe decidir precio, total y stock; proteger las vistas con `IsAuthenticated` es necesario porque ocultar una pantalla en React no impide llamar a la API.
4. Descontar el stock con una actualización condicional dentro de una transacción evita vender dos veces la última unidad aunque dos pedidos lleguen a la vez.
