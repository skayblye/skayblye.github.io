# ✦ Starlog · Bitácora Estelar

Blog personal y jardín digital construido con **Astro 5**, diseñado como un observatorio espacial interactivo donde cada artículo es una estrella suspendida en el espacio según su antigüedad y conectada por etiquetas temáticas.

##  Características principales

- **Constelación interactiva:** Nodos posicionados mediante un algoritmo de relajación sin colisiones, con paralaje espacial en tres ejes, ciclo de vida estelar (*Núcleo dorado*, *Estrella azul*, *Gigante roja* y *Enana blanca*), hilos de conexión opcionales (`⌗ Hilos`) y tarjeta HUD de vista previa con retardo (*hover intent*).
- **Cielo dinámico (`NebulaSky`):** Fondo cósmico con nubes de gas en paralaje, estrellas fugaces y destellos de púlsar generados proceduralmente.
- **Buscador y filtros rápidos (`SearchDock`):** Paleta de búsqueda accesible con `/` para filtrar entradas por título, etiquetas (`#tag`) o etapa estelar.
- **Mesa de lectura y subrayado (`ReaderWorkbench`):** Permite seleccionar fragmentos de texto —incluso a través de múltiples párrafos— y guardarlos localmente (`localStorage`) en un panel lateral de *Fragmentos*.
- **Navegación fluida:** Transiciones de vista sin recarga mediante Astro y soporte completo para **Markdown** y **MDX**.

## 🚀 Estructura del proyecto

```text
├── public/                 # Recursos estáticos (favicon, fuentes, imágenes)
├── src/
│   ├── components/         # NebulaSky, SearchDock, ReaderWorkbench, TopNav
│   ├── content/
│   │   └── blog/           # Entradas del blog en Markdown (.md) y MDX (.mdx)
│   ├── layouts/            # Plantilla de lectura (BlogPost.astro)
│   ├── pages/              # Portada 3D (index.astro), índice (/blog) y rutas dinámicas
│   ├── scripts/            # Lógica de cliente en TypeScript (constellationSky, readerWorkbench, etc.)
│   ├── styles/             # Hojas de estilo modulares por vista y tema global
│   └── utils/              # Cálculo de coordenadas y etapas estelares (constellation.ts)
├── astro.config.mjs
├── package.json
└── tsconfig.json
```
## Commands

All commands are run from the root of the project, from a terminal:

| Command | Action |

| :------------------------ | :----------------------------------------------- |

| `npm install` | Installs dependencies |

| `npm run dev` | Starts local dev server at `localhost:4321` |

| `npm run build` | Build your production site to `./dist/` |

| `npm run preview` | Preview your build locally, before deploying |

| `npm run astro ...` | Run CLI commands like `astro add`, `astro check` |

| `npm run astro -- --help` | Get help using the Astro CLI |

##  Vista previa

![Constelación 3D interactiva](01.png)

![Archivo estelar](02.png)

![about](03.png)

![Celular](04.png)
