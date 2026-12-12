# Design

## Context

Hoy `#servicios` es un header + grid de 6 `card-editorial` (formatos corporativos + card dark Kaizen2B). El pedido pide tres subáreas; el bloque educativo es denso (audiencias, 5 ejes, 4 niveles con enfoque/desarrollo, 4 pasos). El stack es HTML estático + CSS/Tailwind + GSAP (`data-anim-cards`, `data-select-service` en `main.js`). Ver proposal.md — Why.

## Goals / Non-Goals

**Goals:**

- Una sola sección `#servicios` con jerarquía clara: header → empresas → educativo → SuperW.
- Reusar el sistema visual existente (type-label/section, card-editorial, gold/olive, motion `data-anim*`).
- Hacer legible el contenido educativo en desktop y mobile sin romper el ritmo de la landing.
- Extender CTAs de consulta sin inventar un nuevo flujo de contacto.

**Non-Goals:**

- Rediseñar Enfoque, “Con quién trabajamos”, Equipo, Testimonios, Contacto o footer (puntos 7–13).
- Nuevas dependencias (frameworks UI, CMS).
- Páginas separadas por ámbito (todo vive en la landing).

## Decisions

### 1. Estructura HTML: tres sub-bloques con anclas internas

```
#servicios
  header (label + H2 + lede — se conserva)
  #servicios-empresas   → H3 + grid 6 cards (actual)
  #servicios-educativo  → H3 + propuesta (disclosure)
  #servicios-superw     → H3 + listado destacado
```

**Rationale:** Cumple el orden del pedido; anclas opcionales para deep-link sin tocar el nav principal.  
**Alternativa descartada:** Tabs de ámbitos — ocultan contenido y pelean con scroll/GSAP de sección.

### 2. Educativo: progressive disclosure por capas

- Siempre visibles: título, lede corto de a quién va dirigido (comunidad educativa + sugerencia de empezar por adultos).
- `<details>` / acordeón nativo (o patrón equivalente accesible) para: **Ejes**, **Por nivel** (Inicial / Primario / Secundario / Staff), **Cómo empezar**.
- Dentro de cada nivel: título del eje, línea “Enfoque”, párrafo “Desarrollo” (copy del pedido, editado mínimo por tipografía).

**Rationale:** Volumen alto; disclosure nativo = teclado/SR sin JS nuevo; reduce scroll wall.  
**Alternativa descartada:** Todo expandido — satura la sección y diluye empresas/SuperW.

### 3. Empresas: retitular, no reescribir cards

- H3: “La fórmula 3i + iV para el ámbito empresas”.
- Mantener las 6 cards (copy, números 01–06, CTAs, enlace `#mejora-de-procesos`).
- Grid actual (`md:2` / `lg:3`) sin cambio de modelo.

**Rationale:** El pedido solo pide encuadrar lo existente bajo el ámbito empresas.

### 4. SuperW: lista editorial, no mini-cards de producto

- H3: “Fórmula SuperW” + subtítulo “Wellness corporativo” (o equivalente corto).
- Listado tipográfico / fila de ofertas (7 ítems), un CTA global “Consultar SuperW” (`data-select-service="Fórmula SuperW"`).
- Opcional: CTA “Consultar propuesta educativa” a nivel de subárea.

**Rationale:** El pedido deja formato libre y pide destacar, no detallar cada disciplina. Evita cards en bloque no interactivo denso (alineado a reglas de diseño del proyecto: cards solo cuando aportan interacción).  
**Alternativa descartada:** 7 cards iguales a empresas — ruido visual y falsa paridad de profundidad.

### 5. Motion y JS

- Reusar `data-section-animate` en `#servicios`.
- Grid empresas sigue con `data-anim-cards`.
- Subáreas educativo/SuperW: `data-anim="fade-up"` en headers; no forzar stagger de cada párrafo del acordeón.
- CTAs nuevos usan el mismo handler `data-select-service` ya cableado en `main.js`.

### 6. Copy source of truth

- Texto educativo y SuperW: `contexto/pedido.md` §6 como fuente; ajustes solo de puntuación/espacio, no de sentido.
- Header de sección: conservar H2/lede actuales salvo que el H3 de empresas haga redundante alguna frase (ajuste mínimo).

## Risks / Trade-offs

- **[Riesgo] Sección muy larga** → Mitigation: disclosure cerrado por defecto en ejes/niveles; “Cómo empezar” puede ir abierto o cerrado según prueba visual.
- **[Riesgo] Solape con “Con quién trabajamos” (punto 7)** → Mitigation: en educativo hablar de comunidad escolar; no reformular aún el bloque 7 en este change.
- **[Riesgo] Metáfora deportiva densa en móvil** → Mitigation: tipografía body existente; no columnas de periódico; un eje por vez en el acordeón.
- **[Trade-off] SuperW sin fichas** → Menos profundidad por oferta; se prioriza descubrimiento + CTA. Se puede ampliar luego si el cliente manda fichas.

## Migration Plan

1. Implementar markup/CSS/JS en la landing actual.
2. Verificar desktop + mobile, reduced-motion, y CTAs → contacto.
3. Rollback: revertir commits de `#servicios` (cambio localizado a HTML/CSS/JS de esa sección).

## Open Questions

- ¿El CTA educativo es un solo “Consultar ámbito educativo” o también CTAs por nivel? (default: uno por subárea).
- ¿Alguna oferta SuperW debe enlazar a nota externa (Infobae u otra) en este change? (default: no; queda para contacto/otros ítems del pedido).
