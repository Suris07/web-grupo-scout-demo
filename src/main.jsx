import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { NominaProvider } from './context/NominaContext.jsx';
import { PagosProvider } from './context/PagosContext.jsx';
import { EventosProvider } from './context/EventosContext.jsx';
import { ProyectosProvider } from './context/ProyectosContext.jsx';
import { CalendarioProvider } from './context/CalendarioContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NominaProvider>
          <PagosProvider>
            <EventosProvider>
              <ProyectosProvider>
                <CalendarioProvider>
                  <App />
                </CalendarioProvider>
              </ProyectosProvider>
            </EventosProvider>
          </PagosProvider>
        </NominaProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
