# Backend de gestión de personal

Proyecto final de Node.js del SENA. Implementa tres microservicios independientes con Express y PostgreSQL en Supabase: autenticación, gestión de personal y generación de reportes PDF. El cliente React Native pertenece a otra evaluación y no forma parte de este repositorio.

## Arquitectura

```text
Aplicación móvil
  ├─ HTTPS → srv-autenticacion → JWT HS256
  ├─ HTTPS + JWT → srv-gestion → esquema personal_management de Supabase
  └─ HTTPS + JWT → srv-reportes → HTTPS + mismo JWT → srv-gestion

srv-autenticacion → esquema authentication de Supabase
srv-reportes no se conecta directamente a la base de datos.
```

Las cuentas de autenticación son distintas de las personas registradas en gestión. Supabase se usa solo como PostgreSQL; no se usa Supabase Auth.

## Ramas y direcciones de despliegue

| Rama | Servicio | Plataforma | Dirección pública |
| --- | --- | --- | --- |
| `main` | Documentación, SQL y colección Postman | — | — |
| `srv-autenticacion` | Registro, verificación, Google/Facebook y JWT | Render | https://srv-autenticacion-nu2g.onrender.com |
| `srv-gestion` | CRUD protegido de personas y relaciones | Render | https://srv-gestion-x319.onrender.com |
| `srv-reportes` | Reporte PDF protegido | Render | https://srv-reportes-ir9g.onrender.com |

Los tres servicios están desplegados en Render. Se comprobó que `GET /` responde correctamente.

### Despliegue en Render

1. Cree un **Web Service** conectado al repositorio para cada microservicio y seleccione la rama correspondiente. Deje **Root Directory** vacío porque el servicio está en la raíz de su rama.
2. Use Node.js 20.12 o superior, `npm ci` como comando de compilación y `npm start` como comando de inicio. Render asigna automáticamente la variable `PORT`.
3. Configure en Render las variables indicadas por el `.env.example` de cada rama. No suba `.env` ni secretos a Git. Use el mismo `JWT_SECRET` en los tres servicios.
4. Despliegue autenticación y gestión antes de reportes. Configure los callbacks OAuth con la URL pública de autenticación y `PERSONAL_MANAGEMENT_URL` con la URL pública de gestión.
5. Compruebe `GET /` en las tres direcciones públicas. Las URLs vigentes están en la tabla anterior y en las variables de la colección Postman.

## Base de datos

En Supabase, abra **SQL Editor** y ejecute en este orden:

1. `parametrization/authentication.sql`
2. `parametrization/personal_management.sql`

Los scripts crean los esquemas `authentication` y `personal_management`, sus tablas y datos ficticios de gestión. No crean tablas en `public`. La edad no se guarda en PostgreSQL: la calcula el servicio de gestión a partir de `fecha_nacimiento`.

## Instalación y ejecución local

Use Node.js 20.12 o superior. Cada servicio vive en su rama y tiene su propio `package.json`:

```powershell
git clone https://github.com/Ez-Sebas/personal_management_entrega_final.git
Set-Location personal_management_entrega_final
git worktree add ..\personal_management_autenticacion srv-autenticacion
git worktree add ..\personal_management_gestion srv-gestion
git worktree add ..\personal_management_reportes srv-reportes
```

Cada carpeta de trabajo corresponde a una rama y mantiene su propio `.env`. En cada carpeta, ejecute `npm ci`, copie `.env.example` a `.env`, configure sus valores y ejecute `npm start`. Abra una terminal por servicio. No suba `.env`, credenciales, claves ni `node_modules`.

Para validar cada servicio ejecute `npm test`. En reportes, `npm ci` instala `pdfkit`, el paquete que genera el documento.

## Variables de entorno

Copie el `.env.example` de cada rama. Los valores reales se configuran localmente o en el panel de despliegue, nunca en Git.

| Variable | Servicio | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Autenticación y gestión | Cadena de conexión PostgreSQL de Supabase con SSL. |
| `JWT_SECRET` | Los tres servicios | La misma clave aleatoria de al menos 32 bytes para firmar y validar JWT HS256. |
| `JWT_EXPIRES_IN` | Autenticación | Duración configurable del JWT, por ejemplo `1h`. |
| `PORT`, `NODE_ENV`, `CORS_ORIGIN` | Los tres servicios | Render asigna `PORT`; `NODE_ENV` identifica el entorno y `CORS_ORIGIN` define los orígenes permitidos. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Autenticación | Credenciales y URL de retorno OAuth de Google. |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_GRAPH_VERSION`, `FACEBOOK_CALLBACK_URL` | Autenticación | Credenciales, versión de Graph API y URL de retorno OAuth de Facebook. |
| `APP_REDIRECT_URL` | Autenticación | Destino del callback; para probar sin la app, use `/api/auth/oauth/resultado`. |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Autenticación | Datos de EmailJS usados exclusivamente desde el backend. |
| `PERSONAL_MANAGEMENT_URL` | Reportes | URL base HTTPS pública de `srv-gestion`; en local se permite `http://localhost:3000`. |
| `PERSONAL_MANAGEMENT_TIMEOUT_MS` | Reportes | Tiempo máximo de espera para cada solicitud a gestión. |

En Google Cloud y Facebook registre las URLs de callback exactas configuradas en el servicio de autenticación:

```text
https://<url-publica-autenticacion>/api/auth/google/callback
https://<url-publica-autenticacion>/api/auth/facebook/callback
```

En este despliegue, las URLs de retorno de Google y Facebook son:

```text
https://srv-autenticacion-nu2g.onrender.com/api/auth/google/callback
https://srv-autenticacion-nu2g.onrender.com/api/auth/facebook/callback
```

Configure `APP_REDIRECT_URL` como `https://srv-autenticacion-nu2g.onrender.com/api/auth/oauth/resultado` para mostrar el código temporal de prueba. El JWT no se envía en la URL. La plantilla de EmailJS debe usar `to_email`, `nombre`, `passcode` y `time`; `passcode` contiene el código y `time` vale 15 minutos. El código es de un solo uso.

## Endpoints

Las rutas de gestión y reportes requieren `Authorization: Bearer <JWT>`. El servicio de autenticación devuelve el mismo JWT HS256 para los tres métodos de ingreso.

### Autenticación — `srv-autenticacion`

| Método | Ruta | Resultado principal |
| --- | --- | --- |
| `POST` | `/api/auth/registro` | Registra cuenta pendiente y envía verificación. |
| `POST` | `/api/auth/verificar` | Verifica con `correo` y `codigo`. |
| `POST` | `/api/auth/reenviar-verificacion` | Invalida el código anterior y envía otro. |
| `POST` | `/api/auth/login` | Inicia sesión con cuenta verificada. |
| `GET` | `/api/auth/google` | Inicia Authorization Code con Google. |
| `GET` | `/api/auth/google/callback` | Procesa el callback de Google. |
| `GET` | `/api/auth/facebook` | Inicia Authorization Code con Facebook. |
| `GET` | `/api/auth/facebook/callback` | Procesa el callback de Facebook. |
| `POST` | `/api/auth/oauth/token` | Intercambia el código temporal por JWT. |
| `GET` | `/api/auth/oauth/resultado` | Muestra el código temporal de prueba. |
| `GET` | `/api/auth/perfil` | Devuelve el perfil sin datos sensibles. |

### Gestión — `srv-gestion`

| Recurso | Endpoints |
| --- | --- |
| Personas | `GET /api/usuarios`, `GET /api/usuarios/:id`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos`, `GET /api/telefonos/usuario/:usuarioId`, `POST /api/telefonos`, `PUT /api/telefonos/:id`, `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales`, `POST /api/redes-sociales`, `PUT /api/redes-sociales/:id`, `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales`, `GET /api/perfiles-sociales/usuario/:usuarioId`, `POST /api/perfiles-sociales`, `PUT /api/perfiles-sociales/:redSocialId/:usuarioId`, `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

El borrado de personas es lógico (`estado = 0`) y el listado solo devuelve personas activas. La edad y el estado se calculan o controlan en el servidor. No se permiten perfiles duplicados para la misma persona y red; una red asociada a perfiles no se puede eliminar.

### Reportes — `srv-reportes`

| Método | Ruta | Resultado principal |
| --- | --- | --- |
| `GET` | `/api/reportes/personas` | Descarga `reporte_personas_AAAA-MM-DD.pdf`. |

El servicio obtiene los detalles de las personas activas por HTTPS desde gestión, reenvía el JWT y no accede a PostgreSQL. Si gestión no responde, devuelve JSON `502` o `503`, no un PDF parcial.

Los errores de entrada responden `400`; sesión inválida `401`; cuenta no verificada `403`; recurso inexistente `404`; duplicados o relaciones que impiden borrar `409`; y errores de dependencias `502`/`503`.

## Patrones implementados

| Patrón | Servicio y archivo | Problema que resuelve |
| --- | --- | --- |
| Strategy | Autenticación, `src/services/OAuthStrategies.js` | Mantiene los flujos de Google y Facebook separados detrás de una interfaz común. |
| Repository | Autenticación, `src/repositories/AuthRepository.js`; gestión, `src/repositories/` | Aísla las consultas parametrizadas de PostgreSQL de la lógica del servicio. La separación sigue la capa indicada en el patrón Repository de la rúbrica. |
| Observer | Autenticación, `src/utils/EventBus.js` y `src/index.js` | Al publicar una solicitud de verificación, activa el envío EmailJS sin acoplarlo al controlador. |
| Facade | Reportes, `src/services/ReporteService.js` | Coordina la consulta a gestión y la generación del PDF en una operación. |

## Postman y entregables

La colección está en `postman/coleccion_personal_management.json` y sus variables `authUrl`, `gestionUrl` y `reportesUrl` apuntan a los servicios públicos de Render. El código de verificación se obtiene del correo de EmailJS y se ingresa en `codigoVerificacion`; OAuth se completa desde el navegador y luego se intercambia el código de un solo uso.

Guarde las capturas requeridas, sin secretos visibles, en `docs/evidencias/`. Añada `docs/reporte_ejemplo.pdf` descargado desde el endpoint público de reportes usando un JWT válido. La cuenta de prueba verificada se entrega al instructor por un medio privado y nunca se guarda en el repositorio.
