# Checklist — Laboratorio 15

Alumno: Sebastián Espíritu · Sección 4-C24-B · Rama `lab15`

| Paso | Requisito | Dónde se cumple | Estado |
| --- | --- | --- | --- |
| 1 | Instalar `djangorestframework-simplejwt` | `backend/requirements.txt` | Cumplido |
| 2 | Clase de autenticación, permiso por defecto y vida del access token | `config/settings.py`: `JWTAuthentication`, `IsAuthenticated`, `SIMPLE_JWT` (5 min / 24 h, rotación, lista negra) | Cumplido |
| 3 | Rutas de obtención y refresco, probadas con un cliente REST | `/api/auth/token/`, `/api/auth/token/refresh/` (`accounts/urls.py`) | Cumplido |
| 4 | Pedidos sin token y con `Bearer` | 401 / 200 | Cumplido |
| 5 | Permisos recurso por recurso | `accounts/permissions.py` (`IsStaffOrReadOnly`) en catálogo y películas; `IsAuthenticated` en pedidos; matriz en `accounts/test_permissions.py` | Cumplido |
| 6 | Token en un solo lugar + interceptor | `src/services/apiClient.js` (access en memoria, refresh en una clave, interceptor `Bearer`) | Cumplido |
| 7 | Caducidad: 401 → refresco → si falla, cerrar sesión e ir a ingreso | Interceptor de respuesta + `onSessionExpired` en `AuthProvider` | Cumplido |
| 8 | Total manipulado | Prueba `test_manipulated_total_and_prices_are_ignored`: la API guardó el total calculado | Comprobado (ya estaba bien) |
| 9 | Pedido ajeno → 404 | Prueba `test_each_user_only_sees_their_orders` | Comprobado (ya estaba bien) |
| 10 | Claves y direcciones a variables de entorno | `backend/.env.example`, `.env.example` (solo `VITE_API_URL`) | Cumplido |
| 11 | Auditoría: hallazgo, corrección y pendiente | `docs/AUDITORIA-LAB15.md` (27 comprobaciones) | Cumplido |
| 12 | Subir sin claves dentro del repositorio | Historial revisado; `.gitignore` | Cumplido |
