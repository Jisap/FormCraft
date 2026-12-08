# Security

Requisitos transversales (ver `MASTER_PLAN.md`):

- Validación de datos en servidor; nunca confiar solo en el navegador.
- Comprobación de propiedad de cada recurso (`ownerId`).
- Control de acceso a formularios privados.
- Protección de endpoints públicos con rate limiting y anti-spam.
- Validación de archivos: tipo, extensión, tamaño y contenido.
- Sanitización de todo contenido mostrado.
- Secretos solo en variables de entorno (`BETTER_AUTH_SECRET`, `DATABASE_URL`).
- No exponer información privada en el esquema público.
- Los formularios públicos no ejecutan código ni interpretan HTML/JS de
  usuarios.

Pendiente para las fases 4–5: definir política de rate limiting, captcha o
honeypot, y cabeceras de seguridad.
