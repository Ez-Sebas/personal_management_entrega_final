# Backend de gestión de personal

Backend en Node.js para administrar personas, teléfonos y perfiles sociales, con autenticación y generación de reportes PDF. La solución se desarrolla como tres microservicios independientes para la evaluación de Node.js del SENA.

## Ramas

- `main`: documentación general, scripts SQL, colección Postman y evidencias.
- `srv-autenticacion`: registro, verificación de correo, OAuth 2.0 y emisión de JWT.
- `srv-gestion`: API protegida para la gestión de personas y sus relaciones.
- `srv-reportes`: generación de reportes PDF a partir de los datos de gestión.

Cada microservicio tendrá su propio `package.json`, `.env.example`, `.gitignore` y código bajo `src/`. Los servicios se desplegarán de forma independiente.

## Estado

En preparación. Los scripts iniciales de base de datos ya están incluidos. La instalación, las variables de entorno, los endpoints, la colección Postman y las direcciones de despliegue se completarán a medida que se implementen y verifiquen.

## Base de datos

La aplicación usa los esquemas `authentication` y `personal_management` de PostgreSQL en Supabase. En el SQL Editor, ejecute `parametrization/authentication.sql` y luego `parametrization/personal_management.sql`. Ninguno de los scripts crea tablas en `public`.

El script de gestión incluye personas y relaciones ficticias, incluyendo registros sin teléfonos o perfiles. El esquema de autenticación no inserta cuentas de prueba: las cuentas y sus hashes deben crearse mediante el servicio de autenticación.
