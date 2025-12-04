import React from "react";
import { useAuth } from "./Auth.jsx";

export const Home = () => {
  const { isAuthenticated, username } = useAuth();

  return (
    <article style={{ padding: "2rem" }}>
      {/* SECCIÓN SUPERIOR: Encabezado distribuido */}
      <div className="grid" style={{ alignItems: "center", marginBottom: "2rem" }}>
        {/* Cuadro Rojo Izquierdo: Título */}
        <div>
          <hgroup style={{ marginBottom: 0 }}>
            <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Consultorio de Podología</h1>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "normal", color: "var(--muted-color)" }}>Sistema de Gestión de Ingreso</h2>
          </hgroup>
        </div>

        {/* Cuadros Rojos Derechos: Información del Usuario y Botones */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          {isAuthenticated ? (
            <>
              <div style={{ textAlign: "right" }}>
                <small style={{ display: "block", color: "var(--muted-color)" }}>Usuario activo</small>
                <strong style={{ fontSize: "1.1rem" }}>{username}</strong>
              </div>
              {/* Aquí podrías añadir botones rápidos si quisieras, o dejar solo la info */}
            </>
          ) : (
            <p style={{ margin: 0, color: "var(--muted-color)" }}></p>
          )}
        </div>
      </div>

      {/* SECCIÓN INFERIOR: Contenido Principal (Cuadro Rojo Grande) */}
      <div
        style={{
          marginTop: "1rem",
          minHeight: "60vh",
          background: "var(--card-background-color)",
          borderRadius: "var(--border-radius)",
          padding: "2rem",
          border: "1px solid var(--card-border-color)",
          boxShadow: "var(--card-box-shadow)",
        }}
      >
        {isAuthenticated ? (
          <div className="grid" style={{ gap: "2rem" }}>
            {/* Tarjeta 1: Agenda */}
            <article style={{ borderLeft: "5px solid #00897b", padding: "1.5rem" }}>
              <header style={{ marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.3rem", margin: 0 }}>📅 Agenda del Día</h3>
              </header>
              <p>Gestiona los turnos, visualiza la lista de pacientes y actualiza el estado de las citas.</p>
              <a href="/turnos" role="button" className="outline" style={{ width: "100%", marginTop: "1rem" }}>
                Ir a la Agenda
              </a>
            </article>

            {/* Tarjeta 2: Caja y Ventas */}
            <article style={{ borderLeft: "5px solid #e53935", padding: "1.5rem" }}>
              <header style={{ marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.3rem", margin: 0 }}>💰 Caja y Ventas</h3>
              </header>
              <p>Registra nuevas ventas de productos y servicios, consulta el historial y realiza el cierre de caja.</p>
              <a href="/ventas" role="button" className="outline" style={{ width: "100%", marginTop: "1rem" }}>
                Ir a Caja
              </a>
            </article>

            {/* Tarjeta 3: Inventario */}
            <article style={{ borderLeft: "5px solid #1e88e5", padding: "1.5rem" }}>
              <header style={{ marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.3rem", margin: 0 }}>📦 Inventario</h3>
              </header>
              <p>Controla el stock de aceites, cremas y otros insumos. Agrega o modifica productos fácilmente.</p>
              <a href="/productos" role="button" className="outline" style={{ width: "100%", marginTop: "1rem" }}>
                Gestionar Stock
              </a>
            </article>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              textAlign: "center",
              padding: "3rem",
            }}
          >
            <h3 style={{ fontSize: "2rem", marginBottom: "1rem" }}>Bienvenido al Sistema</h3>
            <p style={{ fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto 2rem auto" }}>
              Por favor, utiliza el botón <strong>"Ingresar"</strong> en la barra superior para acceder al panel de control y comenzar a gestionar el consultorio.Si no posees una cuenta, utiliza el botón <strong>"Registrarse"</strong> para crear una nueva.
            </p>
            {/* Opcional: Imagen o icono decorativo aquí */}
          </div>
        )}
      </div>
    </article>
  );
};
