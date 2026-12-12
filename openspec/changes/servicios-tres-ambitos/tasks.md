# Tasks

## 1. Estructura empresas

- [x] 1.1 Envolver el grid actual de 6 cards en `#servicios-empresas` con H3 “La fórmula 3i + iV para el ámbito empresas”, conservando cards/CTAs/enlace Kaizen2B; verificar en el browser que los 6 formatos siguen visibles y los CTAs llegan a contacto
- [x] 1.2 Confirmar que el header de `#servicios` (label, H2, lede) sigue coherente tras el H3 de empresas; ajustar solo si hay redundancia obvia

## 2. Ámbito educativo

- [x] 2.1 Agregar `#servicios-educativo` con H3 de fórmula educativa, lede de audiencias (estudiantes, docentes, directivos/no docentes, familias + empezar por adultos) y CTA `data-select-service` “Ámbito educativo” (un CTA por subárea); verificar precarga en contacto
- [x] 2.2 Implementar progressive disclosure (`details` o equivalente accesible) con Ejes (5), Por nivel (Inicial/Primario/Secundario/Staff con Enfoque + Desarrollo) y Cómo empezar (4 pasos), copy desde `contexto/pedido.md` §6; verificar teclado/expand-collapse y contenido completo en desktop y mobile

## 3. SuperW

- [x] 3.1 Agregar `#servicios-superw` con H3 “Fórmula SuperW”, subtítulo wellness, lista de las 7 ofertas y CTA `data-select-service="Fórmula SuperW"`; verificar listado completo y precarga en contacto (sin links externos en este change)

## 4. Estilo, motion e integración

- [x] 4.1 Estilizar subáreas/disclosure/lista SuperW con tokens existentes (sin cards de producto en SuperW); verificar ritmo visual alineado a Enfoque/Servicios actuales
- [x] 4.2 Asegurar animaciones (`data-anim*`, `data-anim-cards` en empresas) y `prefers-reduced-motion`; verificar que no hay JS nuevo innecesario y que `#servicios` sigue respondiendo al nav
- [x] 4.3 Recorrido de aceptación: tres subáreas en orden, empresas intactas, educativo completo vía disclosure, SuperW con 7 ítems, CTAs empresas/educativo/SuperW → contacto

## Workflow follow-up

- Archive el change cuando la implementación esté revisada y aceptada.
