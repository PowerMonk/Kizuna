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
- `/negocio/promociones/` — promociones activas, programadas y en borrador
- `/negocio/promociones/nueva/` — vista previa para crear una promoción
- `/staff/` — escáner QR y confirmación del nombre del cliente
- `/wallet/` — membresías, promociones y código QR personal

## Notas del prototipo

- Las métricas, promociones, miembros y actividad usan datos locales de demostración. Todavía no hay API ni persistencia.
- El QR de la cartera codifica `KZ-MEMBER-1042`, que la terminal del equipo reconoce. Antes de registrar transacciones reales, debe reemplazarse por un token opaco emitido por el servidor.
- Si la cámara no funciona, el equipo puede ingresar manualmente los códigos de demostración `482193` o `208521`.
- El escáner requiere permiso para usar la cámara y un contexto seguro, como localhost o HTTPS.
- Las páginas se renderizan en el servidor. La página pública y la cartera cargan módulos pequeños para sus interacciones; la terminal carga su módulo para usar la cámara.

## Verificaciones

```sh
bun run check
bun run build
```
