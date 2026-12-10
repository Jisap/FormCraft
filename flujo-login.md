# Flujo de Autenticación: Login

> Documentación técnica del proceso de inicio de sesión.
> Stack: Next.js App Router + Better Auth + Prisma + PostgreSQL

---

## 🎭 Actores del sistema

| Actor           | Descripción                                                             |
| --------------- | ----------------------------------------------------------------------- |
| **Usuario**     | Persona que interactúa con la interfaz desde el navegador               |
| **LoginForm**   | Componente React cliente que gestiona el formulario y el estado local   |
| **authClient**  | Instancia singleton de Better Auth en el cliente (wrapper de `fetch`)   |
| **Next.js API** | Route Handler en `/api/auth/[...all]/route.ts` que delega a Better Auth |
| **betterAuth**  | Núcleo de autenticación en el servidor (hashing, sesiones, cookies)     |
| **PostgreSQL**  | Base de datos con las tablas `user` y `session` gestionadas por Prisma  |

---

## 📊 Diagrama de secuencia (Mermaid)

> Renderizable en GitHub, GitLab, Notion, Obsidian y VSCode (extensión Mermaid).

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant Form as LoginForm
    participant Client as authClient
    participant API as Next.js API<br/>/api/auth/*
    participant Auth as betterAuth
    participant DB as PostgreSQL

    User->>Form: Introduce email + contraseña
    activate Form

    Form->>Form: event.preventDefault()
    Form->>Form: Extrae datos con FormData
    Form->>Form: setError(null), setPending(true)
    Form->>Form: Deshabilita inputs y botón

    Form->>Client: signIn.email({ email, password })
    activate Client

    Client->>API: POST /api/auth/sign-in/email<br/>Body: { email, password }
    activate API

    API->>Auth: Delega el handler
    activate Auth

    Auth->>DB: SELECT user WHERE email = ?
    activate DB
    DB-->>Auth: user row (o null)
    deactivate DB

    alt Usuario NO existe
        Auth-->>API: Error 401 "Credenciales inválidas"
        API-->>Client: Response con error
        Client-->>Form: { error: { message } }
        Form->>Form: setError(message), setPending(false)
        Form-->>User: Muestra error en UI
    else Usuario existe
        Auth->>Auth: Compara password con hash (bcrypt/argon2)

        alt Contraseña INCORRECTA
            Auth-->>API: Error 401 "Credenciales inválidas"
            API-->>Client: Response con error
            Client-->>Form: { error: { message } }
            Form->>Form: setError(message), setPending(false)
            Form-->>User: Muestra error en UI
        else Contraseña CORRECTA
            Auth->>DB: INSERT session (token, userId, expiresAt)
            activate DB
            DB-->>Auth: session id
            deactivate DB

            Auth->>Auth: Genera cookie firmada<br/>better-auth.session_token=xxx<br/>(httpOnly, secure, sameSite)

            Auth-->>API: { user, session } + Set-Cookie header
            deactivate Auth

            API-->>Client: 200 OK + Set-Cookie
            deactivate API

            Client-->>Form: { data: { user, session } }
            deactivate Client

            Form->>Form: router.push("/dashboard")
            Form->>Form: router.refresh()

            Note over Form,DB: router.refresh() fuerza revalidación<br/>de Server Components

            Form-->>User: Navega al dashboard
        end
    end

    deactivate Form
```

---

## 📋 Diagrama ASCII (fallback)

> Útil si tu visualizador de Markdown no soporta Mermaid.

```
Usuario          LoginForm        authClient       Next.js API      betterAuth       PostgreSQL
  │                  │                │                │                │                │
  │──email/pass─────▶│                │                │                │                │
  │                  │──submit───────▶│                │                │                │
  │                  │                │──POST /sign-in▶│                │                │
  │                  │                │                │──validate─────▶│                │
  │                  │                │                │                │──SELECT user───▶│
  │                  │                │                │                │◀─user row──────│
  │                  │                │                │                │──compare hash──▶│
  │                  │                │                │                │◀─match─────────│
  │                  │                │                │                │──INSERT session▶│
  │                  │                │                │                │◀─session id────│
  │                  │                │                │◀─Set-Cookie────│                │
  │                  │                │◀─200 OK────────│                │                │
  │                  │◀─success───────│                │                │                │
  │                  │──router.push("/dashboard")──────│                │                │
  │                  │──router.refresh()───────────────│                │                │
  │◀─dashboard HTML──│◀─revalidate───│◀─GET /dashboard│                │                │
  │                  │                │                │──requireSession▶│                │
  │                  │                │                │                │──read cookie───▶│
  │                  │                │                │                │  (cache HIT)    │
  │                  │                │                │◀─user data─────│                │
  │                  │◀─HTML completo─│◀─render────────│                │                │
```

---

## 🔍 Explicación paso a paso

### Fase 1: Interacción del usuario (Cliente)

1. El usuario introduce sus credenciales en los campos `email` y `password`.
2. Al hacer submit, el navegador dispara el evento `onSubmit` del formulario.
3. `LoginForm` ejecuta `event.preventDefault()` para evitar la recarga nativa.
4. Se extraen los datos con `new FormData(event.currentTarget)` (API nativa, sin estados controlados).
5. Se resetea el estado de error y se activa `pending = true`, lo que:
   - Deshabilita los inputs (evita edición durante la petición).
   - Cambia el texto del botón a "Entrando…".

### Fase 2: Petición al servidor

6. `authClient.signIn.email()` realiza un `POST` a `/api/auth/sign-in/email`.
7. El payload viaja como JSON: `{ email, password }`.
8. La petición incluye automáticamente las cookies existentes (si las hay).

### Fase 3: Validación en el servidor

9. Next.js recibe la petición en el Route Handler `/api/auth/[...all]/route.ts` y delega a `auth.handler`.
10. `betterAuth` ejecuta la lógica de autenticación:
    - `SELECT` del usuario por email en PostgreSQL.
    - Si no existe → error genérico (evita *user enumeration*).
    - Si existe → compara la contraseña con el hash almacenado (bcrypt/argon2).
    - Si no coincide → error genérico.
    - Si coincide → continúa.

### Fase 4: Creación de sesión

11. `betterAuth` genera un token de sesión criptográficamente seguro.
12. `INSERT` de la sesión en PostgreSQL con `userId`, `token` y `expiresAt`.
13. Se firma la cookie `better-auth.session_token` con las siguientes flags:
    - `httpOnly`: inaccesible desde JavaScript (protección XSS).
    - `secure`: solo se envía por HTTPS (en producción).
    - `sameSite=lax`: protección básica contra CSRF.
    - `path=/`: disponible en toda la aplicación.

### Fase 5: Respuesta al cliente

14. Next.js devuelve `200 OK` con:
    - Body JSON: `{ user, session }`.
    - Header `Set-Cookie`: la cookie de sesión firmada.
15. El navegador almacena automáticamente la cookie.

### Fase 6: Navegación y revalidación

16. `LoginForm` ejecuta `router.push("/dashboard")` → cambia la URL.
17. `router.refresh()` fuerza a Next.js a revalidar los Server Components:
    - El `DashboardLayout` vuelve a ejecutarse en el servidor.
    - `requireSession()` lee la cookie recién establecida.
    - Gracias al `cookieCache`, la validación es instantánea (lee la cookie firmada, sin query a DB).
    - Se renderiza el `DashboardShell` con los datos del usuario.

---

## 🔐 Consideraciones de seguridad

| Aspecto                   | Implementación                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| **Hasheo de contraseñas** | betterAuth usa bcrypt/argon2 internamente. Nunca se almacena texto plano.                     |
| **User enumeration**      | Los errores son genéricos tanto para email inexistente como para contraseña incorrecta.       |
| **XSS**                   | La cookie es `httpOnly`, por lo que JavaScript no puede leerla ni robarla.                    |
| **CSRF**                  | betterAuth valida el origen de las peticiones contra `trustedOrigins`. Se aceptan las URLs configuradas, la variante `localhost`/`127.0.0.1` y, en desarrollo, el origen real del navegador. |
| **Brute force**           | betterAuth incluye rate limiting implícito. En producción, reforzar con Redis/Upstash.        |
| **HTTPS**                 | Obligatorio en producción para que la flag `secure` de la cookie funcione.                    |

---

## ⚡ Optimización: Cookie Cache

La configuración `session.cookieCache` en `auth.ts` reduce drásticamente las lecturas a la base de datos:

```typescript
session: {
  cookieCache: {
    enabled: true,
    maxAge: 60 * 5, // 5 minutos
  },
}
```

### Impacto en el flujo

- **Sin cookieCache**: cada petición a `/dashboard` → 1 SELECT a PostgreSQL.
- **Con cookieCache**: cada petición a `/dashboard` → 0 SELECTs (durante 5 min).

### Trade-off

Si un administrador revoca una sesión, el cambio tarda **hasta 5 minutos** en reflejarse para ese usuario, ya que el servidor confía en la cookie firmada hasta que expira.

---

## 🚨 Flujos alternativos

### ❌ Email no registrado

```
LoginForm → authClient → API → betterAuth → DB (SELECT → null)
betterAuth → API: Error 401 "Credenciales inválidas"
API → authClient → LoginForm: error
LoginForm → Usuario: "Credenciales inválidas"
```

### ❌ Contraseña incorrecta

```
LoginForm → authClient → API → betterAuth → DB (SELECT → user)
betterAuth: compara hash → NO coincide
betterAuth → API: Error 401 "Credenciales inválidas"
API → authClient → LoginForm: error
LoginForm → Usuario: "Credenciales inválidas"
```

### ⚠️ Cookie expirada al acceder a `/dashboard`

```
Usuario → GET /dashboard
Next.js → DashboardLayout → requireSession()
requireSession → lee cookie → expirada o inválida
requireSession → redirect("/login")
Usuario → ve la página de login
```

---

## 📚 Archivos involucrados

| Archivo                          | Rol                                                |
| -------------------------------- | -------------------------------------------------- |
| `app/(auth)/login/page.tsx`      | Página que monta el `LoginForm`                    |
| `components/auth/LoginForm.tsx`  | UI del formulario + lógica de submit               |
| `lib/auth-client.ts`             | Instancia cliente de betterAuth                    |
| `app/api/auth/[...all]/route.ts` | Route Handler que delega a `auth.handler`          |
| `lib/auth.ts`                    | Configuración del servidor de betterAuth           |
| `lib/auth-server.ts`             | Utilidad `requireSession()` para Server Components |
| `features/dashboard/layout.tsx`  | Layout protegido que usa `requireSession()`        |
| `lib/prisma.ts`                  | Instancia del cliente Prisma                       |

---

## 🔗 Recursos relacionados

- [Better Auth - Documentación oficial](https://www.better-auth.com/docs)
- [Next.js - Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Next.js - router.refresh()](https://nextjs.org/docs/app/api-reference/functions/router)
- [MDN - FormData API](https://developer.mozilla.org/en-US/docs/Web/API/FormData)