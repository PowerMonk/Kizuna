# Prototipo de interfaz Kizuna

Interfaz en Astro con prioridad para móviles: página pública, panel del negocio, terminal del equipo y cartera de clientes.

## Desarrollo local

```sh
bun install
bun run dev
```

## Rutas

- `/` — página pública de Kizuna
- `/negocio/` — resumen y métricas de retención para el negocio
- `/negocio/configuracion-inicial/` — configuración inicial en modo demostración
- `/negocio/promociones/` — promociones activas, programadas y en borrador
- `/negocio/promociones/nueva/` — vista previa para crear una promoción
- `/staff/` — escáner QR y confirmación del nombre del cliente
- `/wallet/` — membresías, promociones y código QR personal

## Notas del prototipo

- Las métricas, promociones, miembros y actividad usan datos locales de demostración. Todavía no hay API ni persistencia.
- El QR de la cartera codifica `KZ-MEMBER-1042`, que la terminal del equipo reconoce. Antes de registrar transacciones reales, debe reemplazarse por un token opaco emitido por el servidor.
- La configuración inicial guarda su borrador localmente en el navegador; `Reiniciar demo` elimina ese avance. Todavía no crea registros en Supabase.
- El logotipo de la demostración admite PNG, JPG y WebP de hasta 1 MB; se previsualiza y se guarda únicamente en el borrador local.
- El modo de puntos del prototipo ofrece visitas y gasto; el conteo de artículos queda fuera del primer flujo.
- Para probar el ingreso manual en la terminal, usa `482193` (Karol) o `208521` (Jorge).
- Si la cámara no funciona, el equipo puede ingresar manualmente los códigos de demostración `482193` o `208521`.
- El escáner requiere permiso para usar la cámara y un contexto seguro, como localhost o HTTPS.
- Las páginas se renderizan en el servidor. La página pública y la cartera cargan módulos pequeños para sus interacciones; la terminal carga su módulo para usar la cámara.

## Verificaciones

```sh
bun run check
bun run build
```
