# Mecánica estadística avanzada

Material del curso de posgrado: páginas interactivas por módulo y un apunte en LaTeX para aprender el tema desde cero.

## Páginas

Se publican con GitHub Pages desde la raíz de este repositorio. La página de entrada es `index.html`.

| Módulo | Archivo |
|---|---|
| 1 · Conceptos básicos y fundamentos | `modulo1-basicos.html` |
| 2 · Transiciones de fase y Ginzburg-Landau | `modulo2-transiciones.html` |
| 3 · Fenómenos críticos, Ising y renormalización | `modulo3-ising.html` |
| 4 · Gases reales clásicos | `modulo4-gases.html` |

Los estilos y el código comunes están en `shared/`. Cada página los carga con rutas relativas, así que funcionan abriendo el archivo desde un servidor local, por ejemplo `python3 -m http.server`.

## Apunte

`apunte/main.tex` con los capítulos en `apunte/capitulos/`. Se compila con [tectonic](https://tectonic-typesetting.github.io/):

```bash
cd apunte
tectonic main.tex
```

El estilo (`apunte/estilo.tex`) sigue el sistema de diseño de la Universidad de Concepción. Roboto viene con tectonic. Poppins está en `apunte/fuentes/` como TTF, convertida desde la distribución de `@udec/udec-frontend-library`, y se publica bajo la licencia SIL Open Font License 1.1.

El PDF ya compilado está en `apunte/Mecanica-estadistica-desde-cero.pdf`.

## Fuentes de contenido

El contenido de cada módulo se elaboró a partir de apuntes de curso y artículos públicos, citados en la bibliografía del apunte y al pie de cada página. La física fue revisada antes de publicar.
