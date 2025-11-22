import { Routes, Route } from 'react-router-dom';
import Layout from './Components/Layout';
import Home from './Pages/Home';
import RankingJugadores from './Pages/RankingJugadores';
import PrediccionesPartidos from './Pages/PrediccionesPartidos';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jugadores" element={<RankingJugadores />} />
        <Route path="/predicciones" element={<PrediccionesPartidos />} />
      </Routes>
    </Layout>
  );
}

export default App;

