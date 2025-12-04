import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// 1. Estilos
import "@picocss/pico";
import "./index.css";

// 2. Contexto de Autenticación
import { AuthProvider, AuthPage } from "./Auth.jsx";

// 3. Componentes Base
import { Layout } from "./Layout.jsx";
import { Home } from "./Home.jsx";

// 4. Componentes de la Aplicación
import { Registro } from "./Registro.jsx";
import { Pacientes } from "./Pacientes.jsx";
import { Productos } from "./Productos.jsx";
import { Turnos } from "./Turnos.jsx";
import { Ventas } from "./Ventas.jsx";

// NOTA: Hemos eliminado "Medicos" porque para el consultorio de Mirta no es necesario.

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta Principal */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="registro" element={<Registro />} />

            {/* Rutas Protegidas */}
            <Route
              path="pacientes"
              element={
                <AuthPage>
                  <Pacientes />
                </AuthPage>
              }
            />

            <Route
              path="productos"
              element={
                <AuthPage>
                  <Productos />
                </AuthPage>
              }
            />

            <Route
              path="turnos"
              element={
                <AuthPage>
                  <Turnos />
                </AuthPage>
              }
            />

            <Route
              path="ventas"
              element={
                <AuthPage>
                  <Ventas />
                </AuthPage>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
