import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { TurnoForm } from "./TurnoForm.jsx";

export const Turnos = () => {
  const { fetchAuth } = useAuth();
  const [turnos, setTurnos] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [selectedTurno, setSelectedTurno] = useState(null);

  const fetchTurnos = useCallback(async () => {
    try {
      const response = await fetchAuth("http://localhost:3000/turnos");
      const data = await response.json();

      if (response.ok && data.success) {
        setTurnos(data.turnos);
      } else {
        throw new Error(data.message || "Error al obtener los turnos");
      }
    } catch (error) {
      alert(error.message);
    }
  }, [fetchAuth]);

  useEffect(() => {
    fetchTurnos();
  }, [fetchTurnos]);

  const handleDelete = async (id) => {
    if (window.confirm("¿Está seguro de que desea eliminar este turno?")) {
      try {
        const response = await fetchAuth(`http://localhost:3000/turnos/${id}`, {
          method: "DELETE",
        });
        const data = await response.json();

        if (response.ok && data.success) {
          fetchTurnos();
        } else {
          throw new Error(data.message || "Error al eliminar");
        }
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleShowCreateModal = () => {
    setSelectedTurno(null);
    setShowModal(true);
  };

  const handleShowEditModal = (turno) => {
    setSelectedTurno(turno);
    setShowModal(true);
  };

  const handleSuccess = () => {
    setShowModal(false);
    fetchTurnos();
  };

  // Formateadores
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "-");
  const formatTime = (t) => (t ? t.substring(0, 5) : "-");
  const formatMoney = (m) => (m ? `$${parseFloat(m).toLocaleString()}` : "-");

  return (
    <article>
      {/* CAMBIO DE DISEÑO: Quitamos el 'grid' para que el botón quede abajo */}
      <hgroup style={{ marginBottom: "1rem" }}>
        <h2>Agenda de Turnos</h2>
        <p>Administración de citas y estados de atención.</p>
      </hgroup>

      <div style={{ marginBottom: "2rem" }}>
        <button onClick={handleShowCreateModal} style={{ width: "auto" }}>
          + Nuevo Turno
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="striped">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Paciente</th>
              <th>Servicio</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {turnos.map((t) => (
              <tr key={t.id_turnos}>
                <td>{formatDate(t.fecha)}</td>
                <td>{formatTime(t.hora)}</td>
                <td>
                  <strong>
                    {t.paciente_nombre} {t.paciente_apellido}
                  </strong>
                  <br />
                  <small>{t.paciente_telefono}</small>
                </td>
                <td>{t.tipo_servicio === "completo" ? "Trat. Completo" : "Corte Uñas"}</td>
                <td>{formatMoney(t.precio_servicio)}</td>
                <td>
                  {t.estado === "pendiente" && <span style={{ color: "#ff9800", fontWeight: "bold" }}>Pendiente</span>}
                  {t.estado === "realizado" && <span style={{ color: "#4caf50", fontWeight: "bold" }}>Realizado</span>}
                  {t.estado === "cancelado" && <span style={{ color: "#f44336", fontWeight: "bold" }}>Cancelado</span>}
                </td>
                <td>
                  {/* CAMBIO DE DISEÑO: Botones compactos */}
                  <div className="grid" style={{ gap: "0.5rem" }}>
                    <button className="outline" onClick={() => handleShowEditModal(t)} style={{ padding: "0.2rem 0.5rem", fontSize: "0.8rem" }}>
                      Editar
                    </button>
                    <button className="outline secondary" onClick={() => handleDelete(t.id_turnos)} style={{ padding: "0.2rem 0.5rem", fontSize: "0.8rem" }}>
                      Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {turnos.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "2rem" }}>
                  No hay turnos agendados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && <TurnoForm turno={selectedTurno} onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
    </article>
  );
};
