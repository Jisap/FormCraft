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

Pendiente para las fases 5–7: definir política de rate limiting, captcha o
honeypot, y cabeceras de seguridad. La recepción de respuestas públicas ya
valida el esquema en servidor y limita el tamaño del payload (256 KB), pero
todavía no hay anti-spam ni cuotas por IP.
