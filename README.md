# Backend de gestión de personal

Backend en Node.js para administrar personas, teléfonos y perfiles sociales, con autenticación y generación de reportes PDF. La solución se desarrolla como tres microservicios independientes para la evaluación de Node.js del SENA.

## Ramas

- `main`: documentación general, scripts SQL, colección Postman y evidencias.
- `srv-autenticacion`: registro, verificación de correo, OAuth 2.0 y emisión de JWT.
- `srv-gestion`: API protegida para la gestión de personas y sus relaciones.
- `srv-reportes`: generación de reportes PDF a partir de los datos de gestión.

Cada microservicio tendrá su propio `package.json`, `.env.example`, `.gitignore` y código bajo `src/`. Los servicios se desplegarán de forma independiente.

## Estado

## Microservicio de gestión

Requiere Node.js 20.12 o superior y el esquema `personal_management` creado con el script `parametrization/personal_management.sql` desde la rama `main`.

1. Copie `.env.example` a `.env`.
2. Configure `DATABASE_URL` de Supabase y el mismo `JWT_SECRET` del microservicio de autenticación.
3. Ejecute `npm install` y `npm start`.
4. Compruebe el servicio en `GET /`; las rutas bajo `/api` requieren `Authorization: Bearer <token>`.

| Recurso | Endpoints |
| --- | --- |
| Personas | `GET /api/usuarios`, `GET /api/usuarios/:id`, `POST /api/usuarios`, `PUT /api/usuarios/:id`, `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos`, `GET /api/telefonos/usuario/:usuarioId`, `POST /api/telefonos`, `PUT /api/telefonos/:id`, `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales`, `POST /api/redes-sociales`, `PUT /api/redes-sociales/:id`, `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales`, `GET /api/perfiles-sociales/usuario/:usuarioId`, `POST /api/perfiles-sociales`, `PUT /api/perfiles-sociales/:redSocialId/:usuarioId`, `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Las personas se eliminan de forma lógica; los listados muestran solo las activas. La edad se calcula a partir de la fecha de nacimiento y nunca se guarda ni se acepta desde el cliente. Los teléfonos conservan su usuario propietario al actualizarse y se eliminan físicamente. No se puede borrar una red social asociada a perfiles.

Ejecute `npm test` para las pruebas automatizadas. La configuración de despliegue y la colección Postman se documentarán en la etapa de integración.
