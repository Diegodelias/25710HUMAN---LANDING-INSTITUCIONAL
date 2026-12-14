# Posibilia — Maqueta de landing institucional

> ⚠️ **Maqueta / prototipo con fines de demostración.** No es código de producción.

Landing institucional de **Posibilia**, consultora boutique de equipos y liderazgo. La propuesta presenta las tres inteligencias que entrena la consultora —**emocional, creativa y artificial**— para que los equipos rindan sin desgastarse.

## Stack

- React 19 + Vite 8 + TypeScript
- Tailwind CSS 4
- GSAP / Motion para animaciones
- Integración server-side con Gemini (`@google/genai`)

## Puesta en marcha

Requiere Node.js (o Bun).

```bash
npm install        # o: bun install
cp .env.example .env
npm run dev        # servidor en http://localhost:3000
```

Variables de entorno (ver `.env.example`):

| Variable | Uso |
| --- | --- |
| `GEMINI_API_KEY` | Credencial para las llamadas a la API de Gemini (lado servidor) |
| `APP_URL` | URL pública de despliegue, usada para enlaces y callbacks |

Otro comandos útiles:

```bash
npm run build   # genera dist/
npm run preview # sirve dist/
npm run lint    # chequeo de tipos con tsc --noEmit
```

## Estructura

```
index.html          Entrada HTML, metadatos y sprite de iconos SVG
src/main.js         Componentes y lógica de la landing
src/index.css       Estilos globales y tokens (Tailwind)
src/assets/images/  Imágenes de hero, servicios y testimonios
public/assets/      Branding, flyers y recursos optimizados
```

El material de referencia interno (`contexto/`) y las especificaciones (`openspec/`) se mantienen fuera de este repositorio.

## Notas sobre este repositorio

Este repo es la **maqueta** alojada en GitBucket. El historial de commits se conserva del repositorio original de GitHub (`Diegodelias/25710HUMAN---LANDING-INSTITUCIONAL`), que sigue disponible como remote `github`.
