# calculadoras-callcenter

Calculadoras laborales orientativas para el sector de contact center, como app web instalable (PWA).

## Calculadoras

- **Incentivos en vacaciones (art. 52)**: `(pluses del año + incentivos y comisiones) × 32 ÷ 330`, proporcional a los meses trabajados.
- **Incapacidad temporal (IT)**: réplica de `Calculadora_IT_Contact_Center.xlsx` (RDL 31/2026, art. 70 del Convenio). Subsidio, complemento y desglose día a día.

## Estructura

```
index.html                 página de inicio con la lista de calculadoras
vacaciones-art52/          calculadora del art. 52 (index.html + calc.js)
it-callcenter/             calculadora de IT (index.html + core.js con el cálculo + ui.js)
assets/style.css           estilos comunes
manifest.webmanifest, sw.js, icons/   instalación en móvil y uso sin conexión
```

## Publicar en GitHub Pages

Settings → Pages → Source: `Deploy from a branch` → Branch: `main` / carpeta `/ (root)`.
La app quedará en `https://famayaberben-jpg.github.io/calculadoras-callcenter/`.

## Añadir una calculadora nueva

1. Crear su carpeta con `index.html` y su JS.
2. Añadir una tarjeta en `index.html`.
3. Añadir sus archivos a `FILES` en `sw.js` y subir el número de `CACHE`.

Los resultados son orientativos: contrasta siempre el criterio con el texto vigente del convenio.
