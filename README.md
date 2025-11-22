# Sports Data Lab

**Sports Data Lab** es un proyecto web full stack enfocado en analizar datos deportivos, empezando por fútbol, con la intención de que la arquitectura sea lo bastante genérica como para extenderse a otros deportes en el futuro.

El sistema tendrá dos módulos principales:

1. **Módulo A — Scout / Ranking de Jugadores**

   - Página donde se mostrará un ranking de jugadores con un **índice de rendimiento (0–100)**.
   - Posibilidad de filtrar por **equipo**, **posición** y otros criterios.
   - Visualización de métricas clave como goles, asistencias y minutos jugados.
   - El índice de rendimiento se calculará en el **backend**, combinando estadísticas normalizadas con distintos pesos.

2. **Módulo B — Predicción de Partidos**
   - Página donde se listarán partidos (pasados y futuros).
   - Para los partidos futuros se mostrará la **probabilidad** de:
     - Victoria local
     - Empate
     - Victoria visitante
   - El modelo de predicción será sencillo (por ejemplo, basado en fuerza relativa de los equipos), pero con una lógica clara y explicada.

---

## Arquitectura

El proyecto se organiza como un monorepo con tres componentes principales:

- **Backend** (`backend/`):

  - Implementado con **Node.js + Express**.
  - Expondrá una API REST con rutas como:
    - `/api/teams`
    - `/api/players`
    - `/api/matches`
    - `/api/predictions`
  - Incluirá la lógica de negocio:
    - Cálculo del índice de rendimiento de jugadores.
    - Cálculo de probabilidades básicas de resultados de partidos.
  - Se conectará a una base de datos **PostgreSQL**.

- **Frontend** (`frontend/`):

  - Implementado con **React + Vite**.
  - Estilizado con **Tailwind CSS**.
  - Tendrá al menos tres páginas principales:
    - Inicio / overview general.
    - Ranking de jugadores.
    - Predicción de partidos.
  - Consumirá la API del backend mediante `fetch` o `axios`.
  - La interfaz estará en **español** (textos, labels y títulos).

- **Base de datos** (`db/`):
  - Scripts SQL para **PostgreSQL**:
    - `schema.sql` para crear las tablas.
    - `seed.sql` para insertar datos de ejemplo.
  - Tablas principales:
    - `teams`
    - `players`
    - `matches`
    - `player_stats`
    - (opcional) `saved_predictions` u otra tabla similar.

---

## Estructura de carpetas

La estructura base del proyecto es:

```txt
sports-data-lab/
├─ README.md             # Documentación general del proyecto
├─ .gitignore            # Archivos y carpetas ignorados por Git
├─ backend/              # Código fuente del backend (Node + Express)
├─ frontend/             # Código fuente del frontend (React + Vite + Tailwind)
└─ db/                   # Scripts SQL para PostgreSQL (schema, seed, etc.)
```
