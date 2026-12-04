import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Publica from './pages/Publica.jsx';
import Ingresar from './pages/Ingresar.jsx';
import PanelLayout from './pages/panel/PanelLayout.jsx';
import Bienvenida from './pages/panel/Bienvenida.jsx';
import Seccion from './pages/panel/Seccion.jsx';

function RutaPrivada({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/ingresar" replace state={{ desde: location.pathname }} />;
  }
  return children;
}

export default function App() {
  const { cargando } = useAuth();

  // Mientras se restaura la sesión de Supabase, no redirigimos a /ingresar.
  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Cargando…
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Publica />} />
      <Route path="/ingresar" element={<Ingresar />} />
      <Route
        path="/panel"
        element={
          <RutaPrivada>
            <PanelLayout />
          </RutaPrivada>
        }
      >
        <Route index element={<Bienvenida />} />
        <Route path=":seccion" element={<Seccion />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
