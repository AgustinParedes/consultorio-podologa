import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { VentaForm } from "./VentaForm.jsx";

export const Ventas = () => {
  const { fetchAuth } = useAuth();

  // Estado del historial y reporte
  const [ventas, setVentas] = useState([]);
  const [periodoActual, setPeriodoActual] = useState(null);
  const [estadisticas, setEstadisticas] = useState({ total: 0, cantidad: 0 });

  const [showModal, setShowModal] = useState(false);

  // Cargar datos de la caja
  const fetchDatosCaja = useCallback(async () => {
    try {
      // 1. Obtener estado del periodo (totales)
      const resPeriodo = await fetchAuth("http://localhost:3000/ventas/periodo/actual");
      const dataPeriodo = await resPeriodo.json();
      if (dataPeriodo.success) {
        setPeriodoActual(dataPeriodo.periodo);
        setEstadisticas(dataPeriodo.estadisticas);
      }

      // 2. Obtener lista de ventas
      const resVentas = await fetchAuth("http://localhost:3000/ventas");
      const dataVentas = await resVentas.json();
      if (dataVentas.success) {
        setVentas(dataVentas.ventas);
      }
    } catch (error) {
      console.error(error);
    }
  }, [fetchAuth]);

  useEffect(() => {
    fetchDatosCaja();
  }, [fetchDatosCaja]);

  // Función para CERRAR CAJA
  const handleCierreCaja = async () => {
    if (!window.confirm("¿Estás segura de que quieres CERRAR la caja? Esto reiniciará el contador a 0.")) {
      return;
    }

    try {
      const response = await fetchAuth("http://localhost:3000/ventas/cierre", {
        method: "POST",
      });
      const data = await response.json();

      if (response.ok) {
        // Mostramos el reporte final que nos manda el backend
        const reporte = data.reporte_cierre;
        alert(`
          ¡Caja Cerrada con Éxito!
          ------------------------
          Recaudación Total: $${reporte.recaudacion}
          Productos Vendidos: ${reporte.productos_vendidos}
          Turnos Brindados: ${reporte.turnos_brindados}
        `);
        fetchDatosCaja(); // Refrescar para ver todo en 0
      } else {
        alert(data.error || "Error al cerrar caja");
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSuccessVenta = () => {
    setShowModal(false);
    fetchDatosCaja();
  };

  // Formateadores
  const formatDate = (d) => new Date(d).toLocaleString("es-AR");
  const formatMoney = (m) => `$${parseFloat(m).toLocaleString()}`;

  return (
    <article>
      {/* Cabecera con Totales (Dashboard) */}
      <div className="grid">
        <div>
          <hgroup>
            <h2>Caja y Ventas</h2>
            <h3>Periodo Actual</h3>
          </hgroup>
          <p>
            Inicio: <strong>{periodoActual ? formatDate(periodoActual.fecha_inicio) : "-"}</strong>
          </p>
        </div>
        <div style={{ textAlign: "right", padding: "1rem", background: "#f4f4f4", borderRadius: "8px", color: "#333" }}>
          <small>Recaudación Acumulada</small>
          <div style={{ fontSize: "2rem", fontWeight: "bold", color: "green" }}>${parseFloat(estadisticas.total_acumulado || 0).toLocaleString()}</div>
          <small>{estadisticas.cantidad_ventas} ventas registradas</small>
        </div>
      </div>

      <div className="grid" style={{ marginTop: "1rem", marginBottom: "2rem" }}>
        <button onClick={() => setShowModal(true)}>+ Registrar Nueva Venta</button>
        <button className="secondary outline" onClick={handleCierreCaja}>
          ⚠️ Cerrar Caja y Reiniciar
        </button>
      </div>

      <h3>Historial del Periodo</h3>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Tipo</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((v) => (
              <tr key={v.id_venta}>
                <td>#{v.id_venta}</td>
                <td>{formatDate(v.fecha)}</td>
                <td>{v.paciente_nombre ? `${v.paciente_nombre} ${v.paciente_apellido}` : <em>Anónimo / Al paso</em>}</td>
                <td>
                  {v.tipo === "producto" && "📦 Productos"}
                  {v.tipo === "servicio" && "🦶 Servicio"}
                  {v.tipo === "mixto" && "📦 + 🦶 Mixto"}
                </td>
                <td>
                  <strong>{formatMoney(v.monto_total)}</strong>
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  Aún no hay ventas en este periodo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && <VentaForm onClose={() => setShowModal(false)} onSuccess={handleSuccessVenta} />}
    </article>
  );
};
