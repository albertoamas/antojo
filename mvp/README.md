# Antojo · MVP

Web para buscar platos (no restaurantes) en Tarija, comparados por calificación y precio. Incluye el panel para que los restaurantes publiquen sus platos, respondan reseñas, vean estadísticas e impriman su QR.

Documentación del proyecto: [`../docs/`](../docs/README.md). Arquitectura: [Fase 6](../docs/06-desarrollo-mvp.md).

## Requisitos

- Node.js 20 o superior
- Un proyecto de Supabase (plan gratuito)

## 1. Preparar la base de datos (una sola vez)

En Supabase: **SQL Editor → New query**, pegar y ejecutar con **Run**, en este orden:

1. `supabase/01_esquema.sql`: tablas, seguridad, ranking, fotos y tiempo real.
2. `supabase/02_datos_demo.sql`: los 3 locales reales de la demo (Hamburgos, LA 70 y Fripap's) con sus menús, una foto referencial por local, la cuenta de cada dueño, algunas reseñas y estadísticas. **Antes de ejecutarlo, escribir la contraseña de las cuentas** en la línea `clave text := '...'` (al inicio del script).

`02_datos_demo.sql` también sirve para **reiniciar la demo**: borra todos los locales, platos, reseñas y estadísticas (no las cuentas de las personas) y vuelve a cargar los 3 locales. Si algo falla, no se borra nada.

## 2. Configurar las claves

Copiar `.env.example` como `.env.local` y completar con los datos de **Connect** (o **Project Settings → API Keys**):

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Nunca usar la *secret key* en este archivo.

## 3. Ejecutar

```bash
npm install
npm run dev
```

Abrir http://localhost:5173.

Para probar desde el celular en la misma red wifi: `npm run dev -- --host` y abrir la dirección "Network" que muestra la terminal.

## Preparar la demo

Al crear una cuenta, la app pregunta para qué se usará: **"Quiero buscar platos"** (entra al buscador) o **"Tengo un restaurante"** (va directo a registrar su local). Es la misma cuenta por dentro: los permisos los decide la base de datos según quién es dueño de cada local.

**Cuentas de los locales** (las crea `02_datos_demo.sql`, con la contraseña que se escribió en el script):

| Local | Dueño | Correo |
|---|---|---|
| Hamburgos | Jimmy Burgos | `hamburgos@antojo.test` |
| LA 70 | — | `la70@antojo.test` |
| Fripap's | — | `fripaps@antojo.test` |

Hamburgos es el local principal de la demo: para la demo del restaurante se ingresa con su cuenta. Para la del comensal sirve cualquier cuenta creada desde la app con "Quiero buscar platos". Las direcciones y horarios cargados son aproximados: cada dueño los corrige en **Panel → Datos del local**.

**Dar rol de administrador** (puede ver y editar todos los locales). La persona debe salir y volver a ingresar después:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"rol": "admin"}'
where email = 'correo@ejemplo.com';
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Versión optimizada en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` |
| `npm run lint` | Revisa el código |
