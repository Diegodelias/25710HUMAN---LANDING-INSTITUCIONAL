# Paleta de color — Hero Human

![Ficha de paleta: base clara, acentos del flyer y base oscura](../_recursos/paleta-hero-human.png)

> **Fuentes usadas:** `Entrenar lo invisible - HY & RE.pdf` (vectores del PDF), `Correo…HERO…pdf` (flyer *HERO HUMAN LAB × KAISEN*, dentro de una imagen) y `Hero_Human.html` (variables CSS de la maqueta).
> **No sirve como fuente:** `Landing Romina Hernan .docx` — es solo el copy, sin color propio (usa el tema por defecto de Office).

---

## De dónde sale cada color

| Fuente | Método | Precisión |
| --- | --- | --- |
| `Hero_Human.html` | Lectura directa del bloque `:root` del CSS | **Exacta** (valores declarados) |
| `Entrenar lo invisible - HY & RE.pdf` | Parseo de los operadores de color `rg`/`RG` en los streams del PDF (descomprimidos con zlib) | **Exacta** (no hay recompresión) |
| Flyer *HERO HUMAN LAB × KAISEN* (imagen en el correo) | Frecuencia de píxeles sobre el PNG extraído | **Aproximada** — la pieza está comprimida en JPEG, los tonos varían ±3 niveles |

Los colores del PDF vectorial son la referencia confiable. Los del flyer oscuro son una lectura de la imagen, suficiente para fijar el tono pero no para tomarlos como valor canónico.

**Colores descartados:** los verdes `#139e1c` y `#007f00` que aparecen en el PDF son el ✓ de los dos bullets de «Más allá del resultado», no colores de marca. También se descartaron `#000000`, `#ffffff` y `#3f3f3f`: son texto y recursos de conversión, no paleta.

---

## Base clara — los tokens de la maqueta

| Token | Hex | RGB | HSL | Rol | Contraste |
| --- | --- | --- | --- | --- | --- |
| `--paper` | `#F2EFE3` | 242, 239, 227 | 48° 37% 92% | Fondo de página | ink 12,2:1 |
| `.tint` | `#E4E8D3` | 228, 232, 211 | 71° 31% 87% | Sección alterna | ink 11,2:1 |
| `--line` | `#B9C2A7` | 185, 194, 167 | 80° 18% 71% | Bordes y divisores | solo decorativo |
| `--leaf` | `#D0DCAA` | 208, 220, 170 | 74° 42% 76% | Botones y realces | ink 9,7:1 |
| `--moss` | `#344333` | 52, 67, 51 | 116° 14% 23% | Superficies oscuras | paper 9,1:1 |
| `--ink` | `#252E24` | 37, 46, 36 | 114° 12% 16% | Texto y titulares | paper 12,2:1 |

`--paper` es prácticamente el mismo crema del flyer (`#F2F0E4`, diferencia imperceptible). Conviene quedarse con el valor del CSS, que ya está implementado.

---

## Acentos — del flyer, faltaban en la maqueta

| Token | Hex | RGB | HSL | Rol | Contraste |
| --- | --- | --- | --- | --- | --- |
| `--gold` | `#C9A857` | 201, 168, 87 | 43° 51% 56% | Destacados sobre fondo oscuro | night 5,4:1 |
| `--gold-ink` | `#81692F` | 129, 105, 47 | 42° 47% 35% | Oro para texto chico sobre claro | paper 4,6:1 |
| `--olive` | `#8B9A7B` | 139, 154, 123 | 89° 13% 54% | Títulos grandes sobre claro | paper 2,6:1 |
| `--olive-ink` | `#626F55` | 98, 111, 85 | 90° 13% 38% | Oliva para texto corrido | paper 4,7:1 |

`gold-ink` y `olive-ink` no existen en las piezas originales: los calculé bajando la luminosidad del mismo tono hasta cruzar 4,5:1. El matiz se mantiene.

---

## Base oscura — HERO HUMAN LAB × KAISEN

| Token | Hex | RGB | HSL | Rol | Contraste |
| --- | --- | --- | --- | --- | --- |
| `--night` | `#2D372C` | 45, 55, 44 | 115° 11% 19% | Fondo de la pieza | cream 10,8:1 |
| `--panel` | `#384237` | 56, 66, 55 | 115° 9% 24% | Tarjetas y bloques | cream 9,2:1 |
| `--cream` | `#F3F1E4` | 243, 241, 228 | 52° 38% 92% | Texto sobre oscuro | sobre night 10,8:1 |

`night` y `moss` están a un paso de distancia (`#2D372C` y `#344333`). Si se publican las dos piezas, conviene unificarlas o separarlas más: en pantalla se leen como el mismo verde.

---

## Lo que hay que decidir antes de maquetar

El flyer imprime oro y oliva sobre crema. Ese contraste **no pasa AA** y en pantalla se agrava, porque el texto es más chico que en la pieza impresa.

| Combinación del flyer | Ratio | Veredicto |
| --- | --- | --- |
| Oro `#C9A857` sobre crema | 1,98:1 | Falla incluso para texto grande (3:1) |
| Oliva `#8B9A7B` sobre crema | 2,60:1 | Falla también para texto grande |
| Línea `#B9C2A7` sobre paper | 1,61:1 | Solo para bordes decorativos |

**Regla propuesta:** el oro queda para fondos oscuros (`night`, `panel`, `moss`) o como relleno de botón; cuando haga falta oro como texto sobre claro, se usa `gold-ink`. El oliva se reserva para titulares de 24 px o más con peso alto, y `olive-ink` para el resto.

---

## Listo para pegar

```css
:root {
  /* base clara */
  --paper:      #F2EFE3;
  --tint:       #E4E8D3;
  --line:       #B9C2A7;
  --leaf:       #D0DCAA;
  --moss:       #344333;
  --ink:        #252E24;

  /* acentos */
  --gold:       #C9A857;  /* sobre oscuro */
  --gold-ink:   #81692F;  /* oro como texto sobre claro */
  --olive:      #8B9A7B;  /* titulares grandes */
  --olive-ink:  #626F55;  /* oliva como texto corrido */

  /* base oscura */
  --night:      #2D372C;
  --panel:      #384237;
  --cream:      #F3F1E4;
}
```

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      paper: '#F2EFE3', tint: '#E4E8D3', line: '#B9C2A7', leaf: '#D0DCAA',
      moss: '#344333', ink: '#252E24',
      gold: { DEFAULT: '#C9A857', ink: '#81692F' },
      olive: { DEFAULT: '#8B9A7B', ink: '#626F55' },
      night: '#2D372C', panel: '#384237', cream: '#F3F1E4',
    },
  },
}
```

---

## Cómo se usa en la maqueta actual

| Elemento | Combinación | Estado |
| --- | --- | --- |
| Fondo general y texto | `paper` + `ink` | 12,2:1 ✔ |
| Hero y sección de contacto | `moss` + `paper` | 9,1:1 ✔ |
| Botón principal | `leaf` + `ink` | 9,7:1 ✔ |
| Énfasis dentro del hero (`em`) | `leaf` sobre `moss` | 7,3:1 ✔ |
| Sección alterna | `tint` + `ink` | 11,2:1 ✔ |
| Bordes de header y artículos | `line` sobre fondos claros | decorativo, no informa |

La maqueta no usa oro ni oliva en ningún lado. Si se incorporan, entran por el lado de los destacados sobre oscuro y de los titulares grandes, nunca como color de texto pequeño.

---

## Pendiente

- Confirmar con Romina y Hernán si el oro y el oliva se suman a la paleta web o quedan solo en la pieza impresa.
- Definir si la landing incluye una sección oscura (tipo *HERO HUMAN LAB × KAISEN*) o si el verde oscuro se queda únicamente en hero y contacto.
- Validar los tonos oscuros contra el archivo original del flyer: la imagen del correo es JPEG y no permite extraer el valor exacto.
