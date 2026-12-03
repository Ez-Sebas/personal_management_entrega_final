# Backend de gestión de personal

Backend en Node.js para administrar personas, teléfonos y perfiles sociales, con autenticación y generación de reportes PDF. La solución se desarrolla como tres microservicios independientes para la evaluación de Node.js del SENA.

## Ramas

- `main`: documentación general, scripts SQL, colección Postman y evidencias.
- `srv-autenticacion`: registro, verificación de correo, OAuth 2.0 y emisión de JWT.
- `srv-gestion`: API protegida para la gestión de personas y sus relaciones.
- `srv-reportes`: generación de reportes PDF a partir de los datos de gestión.

Cada microservicio tendrá su propio `package.json`, `.env.example`, `.gitignore` y código bajo `src/`. Los servicios se desplegarán de forma independiente.

## Estado

En preparación. La instalación, las variables de entorno, los endpoints, los scripts de base de datos, la colección Postman y las direcciones de despliegue se documentarán a medida que se implementen y verifiquen.
