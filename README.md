# Backend de gestión de personal

Backend en Node.js para administrar personas, teléfonos y perfiles sociales, con autenticación y generación de reportes PDF. La solución se desarrolla como tres microservicios independientes para la evaluación de Node.js del SENA.

## Ramas

- `main`: documentación general, scripts SQL, colección Postman y evidencias.
- `srv-autenticacion`: registro, verificación de correo, OAuth 2.0 y emisión de JWT.
- `srv-gestion`: API protegida para la gestión de personas y sus relaciones.
- `srv-reportes`: generación de reportes PDF a partir de los datos de gestión.

Cada microservicio tendrá su propio `package.json`, `.env.example`, `.gitignore` y código bajo `src/`. Los servicios se desplegarán de forma independiente.

## Microservicio de reportes

Requiere Node.js 20.12 o superior. Genera el PDF con `pdfkit`, declarado en `package.json` e instalable con `npm install pdfkit`.

1. Copie `.env.example` a `.env`.
2. Configure `JWT_SECRET` con el mismo valor de los microservicios de autenticación y gestión.
3. Configure `PERSONAL_MANAGEMENT_URL` con la URL pública HTTPS del servicio de gestión. Para desarrollo local se permite `http://localhost:3000`.
4. Ejecute `npm install` para restaurar las dependencias y `npm start`.

El endpoint protegido `GET /api/reportes/personas` reenvía el token a gestión, obtiene los detalles de las personas activas y responde `application/pdf` como archivo adjunto. Si gestión no está disponible, se devuelve un error JSON `502` o `503`.

Ejecute `npm test` para las pruebas automatizadas.
