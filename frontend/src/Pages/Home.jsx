function Home() {
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Bienvenido a Sports Data Lab
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Esta plataforma combina estadísticas de fútbol con análisis de datos
          para construir un <span className="font-semibold">ranking de jugadores</span> 
          y un módulo de <span className="font-semibold">predicción de partidos</span>.
          El objetivo es que el código sea extensible a otros deportes.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-white">
            Módulo A · Ranking de jugadores
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Consulta un ranking de jugadores basado en un índice de rendimiento
            de 0 a 100. El índice se construye a partir de goles, asistencias y
            minutos jugados, combinados de forma ponderada en el backend.
          </p>
          <ul className="mt-3 list-inside list-disc text-sm text-slate-300">
            <li>Filtro por equipo y posición.</li>
            <li>Ordenamiento por índice de rendimiento.</li>
            <li>Detalle por jugador (estadísticas por temporada).</li>
          </ul>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-white">
            Módulo B · Predicción de partidos
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Explora partidos pasados y futuros, y visualiza una estimación de
            probabilidades de victoria local, empate y victoria visitante,
            calculadas a partir de la fuerza relativa de las plantillas.
          </p>
          <ul className="mt-3 list-inside list-disc text-sm text-slate-300">
            <li>Uso del índice promedio de cada equipo.</li>
            <li>Modelo sencillo basado en reglas.</li>
            <li>Probabilidades normalizadas que suman 1.</li>
          </ul>
        </article>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        En los siguientes pasos conectaremos esta interfaz con la API real para
        mostrar datos en vivo desde el backend en Node.js y PostgreSQL.
      </p>
    </section>
  );
}

export default Home;
