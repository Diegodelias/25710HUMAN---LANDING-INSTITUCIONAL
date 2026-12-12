# Spec Delta

## Purpose

Define la estructura, el contenido y el comportamiento observable de la sección Servicios en la landing institucional Posibilia, organizada en tres ámbitos de oferta.

## ADDED Requirements

### Requirement: Tres subáreas visibles en Servicios
La sección Servicios MUST presentar tres subáreas en este orden: ámbito empresas, ámbito educativo y Fórmula SuperW. Cada subárea MUST tener un título visible que nombre el ámbito.

#### Scenario: Visitante llega a Servicios
- **WHEN** el visitante abre o navega a `#servicios`
- **THEN** ve tres bloques titulados para empresas (fórmula 3i + iV), educativo (fórmula 3i + iV) y SuperW (wellness corporativo), en ese orden

### Requirement: Ámbito empresas conserva los formatos actuales
Bajo el título de ámbito empresas, la landing MUST mostrar los seis formatos existentes: Diagnóstico inicial, Experiencia Reset, Talleres y team building, Programa de fortalecimiento de equipos, Counseling estratégico, y Mejora de procesos junto a Kaizen2B.

#### Scenario: Catálogo empresas intacto
- **WHEN** el visitante revisa la subárea empresas
- **THEN** encuentra los seis formatos con su intención de consulta o enlace a Mejora de procesos, sin perder el acceso que ya existía

### Requirement: Ámbito educativo incluye la propuesta completa
Bajo el título de ámbito educativo, la landing MUST incluir: a quién va dirigido (estudiantes, docentes, equipo directivo/no docente, familias), los cinco ejes de trabajo, el abordaje por nivel (Inicial, Primario, Secundario, Institucional/staff) y el recorrido de cómo empezar.

#### Scenario: Contenido educativo accesible
- **WHEN** el visitante explora la subárea educativa
- **THEN** puede acceder a audiencias, cinco ejes, niveles con enfoque/desarrollo, y los cuatro pasos de cómo empezar

### Requirement: SuperW lista las ofertas de wellness
Bajo Fórmula SuperW, la landing MUST listar: Biodanza, Body Beats, Constelaciones organizacionales, Bioenergética, Grafología, team building gastronómico y Armonización de espacios.

#### Scenario: Listado SuperW completo
- **WHEN** el visitante revisa SuperW
- **THEN** ve las siete ofertas nombradas de forma clara

### Requirement: Consulta preselecciona el servicio
Los CTAs de consulta en Servicios MUST precargar el servicio elegido en el flujo de contacto existente (`data-select-service` o equivalente), incluyendo al menos un CTA por ámbito educativo y por SuperW además de los de empresas.

#### Scenario: CTA desde un ámbito
- **WHEN** el visitante activa “Consultar” (o equivalente) desde un formato o ámbito
- **THEN** el flujo de contacto recibe el nombre del servicio o ámbito seleccionado
