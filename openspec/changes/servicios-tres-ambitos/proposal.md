# Proposal

## Why

La sección Servicios presenta hoy un único catálogo de seis formatos corporativos. El pedido del cliente (punto 6) exige distinguir tres subáreas de oferta —empresas, educativo y SuperW— para que el visitante entienda de inmediato a qué ámbito apunta cada propuesta y que entre el material educativo y de wellness que aún no está en la landing.

## What Changes

- Reorganizar `#servicios` en **tres subáreas** con títulos explícitos:
  1. **La fórmula 3i + iV para el ámbito empresas** — encuadra los formatos actuales (Diagnóstico, Reset, Talleres, Programa, Counseling, Mejora × Kaizen2B).
  2. **La fórmula 3i + iV para el ámbito educativo** — agrega la propuesta completa para colegios (audiencias, 5 ejes, abordaje por nivel, cómo empezar).
  3. **Fórmula SuperW** (wellness corporativo) — destaca las ofertas complementarias: Biodanza, Body Beats, Constelaciones organizacionales, Bioenergética, Grafología, team building gastronómico, Armonización de espacios.
- Conservar el header actual de la sección (label “Servicios”, H2 y lede) salvo ajustes menores de coherencia si el layout lo requiere.
- Mantener CTAs `data-select-service` en empresas y extender consulta a educativo / SuperW con labels claros.
- No tocar en este change los puntos 7–13 del pedido (audiencias, perfiles, testimonios, contacto, footer), salvo el mínimo necesario para que Servicios no contradiga el resto de la página.

## Capabilities

### New Capabilities

- `servicios-landing`: Estructura, contenido y comportamiento observable de la sección Servicios en la landing institucional (tres ámbitos, copy educativo, SuperW, CTAs de consulta).

### Modified Capabilities

- (ninguno — no hay specs previas en el proyecto)

## Impact

- `index.html`: reescritura estructural de `#servicios` (subsecciones + copy nuevo).
- `src/index.css` / utilidades Tailwind existentes: estilos para subáreas, progressive disclosure del bloque educativo, lista SuperW.
- `src/main.js`: animaciones de sección/cards y `data-select-service` si se agregan nuevos orígenes de consulta.
- Navegación: el ancla `#servicios` se mantiene; posibles anclas internas (`#servicios-empresas`, `#servicios-educativo`, `#servicios-superw`) opcionales.
- Fuera de alcance: Enfoque, Con quién trabajamos, Equipo, Testimonios, Contacto, footer (otros ítems del pedido).
