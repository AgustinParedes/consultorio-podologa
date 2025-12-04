import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { PacienteForm } from "./PacienteForm.jsx";

export const Pacientes = () => {
  const { fetchAuth } = useAuth();
  const [pacientes, setPacientes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState(null);

  const fetchPacientes = useCallback(async () => {
    try {
      const response = await fetchAuth("http://localhost:3000/pacientes");
      const data = await response.json();

      if (response.ok && data.success) {
        setPacientes(data.pacientes);
      } else {
        throw new Error(data.message || "Error al obtener los pacientes");
      }
    } catch (error) {
      alert(error.message);
    }
  }, [fetchAuth]);

  useEffect(() => {
    fetchPacientes();
  }, [fetchPacientes]);

  const handleDelete = async (id) => {
    if (window.confirm("¿Confirma que desea eliminar a este paciente?")) {
      try {
        const response = await fetchAuth(`http://localhost:3000/pacientes/${id}`, { method: "DELETE" });
        const data = await response.json();

        if (response.ok && data.success) {
          fetchPacientes();
        } else {
          // Aquí atrapamos el error 400 si tiene turnos asignados
          throw new Error(data.message || "Error al eliminar el paciente");
        }
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleShowCreateModal = () => {
    setSelectedPaciente(null);
    setShowModal(true);
  };

  const handleShowEditModal = (paciente) => {
    setSelectedPaciente(paciente);
    setShowModal(true);
  };

  const handleSuccess = () => {
    setShowModal(false);
    fetchPacientes();
  };

  return (
    <article>
      <h2>Gestión de Pacientes</h2>
      <button onClick={handleShowCreateModal}>Agregar Nuevo Paciente</button>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>DNI</th>
              <th>Teléfono</th>
              <th>Observaciones</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.id_pacientes}>
                <td>{p.id_pacientes}</td>
                <td>{p.nombre}</td>
                <td>{p.apellido}</td>
                <td>{p.dni || "-"}</td>
                <td>{p.telefono}</td>
                <td>{p.observaciones || "-"}</td>
                <td>
                  <div className="grid">
                    <button onClick={() => handleShowEditModal(p)}>Modificar</button>
                    <button className="secondary" onClick={() => handleDelete(p.id_pacientes)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <PacienteForm paciente={selectedPaciente} onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
    </article>
  );
};
