import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./Auth.jsx";

export const TurnoForm = ({ turno, onClose, onSuccess }) => {
  const { fetchAuth } = useAuth();
  const [errores, setErrores] = useState([]);

  // Solo necesitamos cargar pacientes, no médicos
  const [pacientes, setPacientes] = useState([]);

  const [formData, setFormData] = useState({
    id_paciente: "",
    fecha: "",
    hora: "",
    tipo_servicio: "completo", // Valor por defecto
    estado: "pendiente",
    observaciones: "",
  });

  // Cargar lista de pacientes para el <select>
  const fetchPacientes = useCallback(async () => {
    try {
      const response = await fetchAuth("http://localhost:3000/pacientes");
      const data = await response.json();
      if (data.success) {
        setPacientes(data.pacientes);
      }
    } catch (error) {
      console.error("Error al cargar pacientes:", error);
    }
  }, [fetchAuth]);

  useEffect(() => {
    fetchPacientes();
  }, [fetchPacientes]);

  // Rellenar formulario si es Edición
  useEffect(() => {
    if (turno) {
      const fechaFormateada = turno.fecha ? new Date(turno.fecha).toISOString().split("T")[0] : "";

      setFormData({
        id_paciente: turno.id_paciente || "",
        fecha: fechaFormateada,
        hora: turno.hora ? turno.hora.substring(0, 5) : "",
        tipo_servicio: turno.tipo_servicio || "completo",
        estado: turno.estado,
        observaciones: turno.observaciones || "",
      });
    } else {
      setFormData({
        id_paciente: "",
        fecha: "",
        hora: "",
        tipo_servicio: "completo",
        estado: "pendiente",
        observaciones: "",
      });
    }
  }, [turno]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores([]);

    try {
      const url = turno ? `http://localhost:3000/turnos/${turno.id_turnos}` : "http://localhost:3000/turnos";
      const method = turno ? "PUT" : "POST";

      // Al crear, el estado lo pone el backend en 'pendiente' automáticamente,
      // pero si modificamos, enviamos todo.
      const response = await fetchAuth(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400) {
          setErrores(data.errores || []);
        } else {
          throw new Error(data.message || "Error al guardar el turno");
        }
      } else {
        onSuccess();
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <dialog open>
      <article>
        <header>
          <a href="#close" aria-label="Close" className="close" onClick={onClose}></a>
          <h2>{turno ? "Modificar Turno" : "Agendar Turno"}</h2>
        </header>

        <form onSubmit={handleSubmit}>
          <fieldset>
            {/* Si es nuevo, elegimos Paciente. Si es edición, no permitimos cambiar el paciente (o podrías permitirlo) */}
            {!turno && (
              <label>
                Paciente
                <select name="id_paciente" value={formData.id_paciente} onChange={handleChange} required>
                  <option value="" disabled>
                    Seleccione un paciente...
                  </option>
                  {pacientes.map((p) => (
                    <option key={p.id_pacientes} value={p.id_pacientes}>
                      {p.nombre} {p.apellido} (DNI: {p.dni})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid">
              <label>
                Fecha
                <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} required />
              </label>
              <label>
                Hora
                <input type="time" name="hora" value={formData.hora} onChange={handleChange} required />
              </label>
            </div>

            <label>
              Tipo de Servicio
              <select name="tipo_servicio" value={formData.tipo_servicio} onChange={handleChange}>
                <option value="completo">Tratamiento Completo ($15.000)</option>
                <option value="corte">Solo Corte de Uñas ($12.000)</option>
              </select>
            </label>

            {/* Solo mostramos Estado si estamos editando */}
            {turno && (
              <label>
                Estado
                <select name="estado" value={formData.estado} onChange={handleChange}>
                  <option value="pendiente">Pendiente</option>
                  <option value="realizado">Realizado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </label>
            )}

            <label>
              Observaciones
              <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} placeholder="Notas para este turno..." />
            </label>
          </fieldset>

          <footer>
            <div className="grid">
              <button type="button" className="secondary" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit">{turno ? "Guardar Cambios" : "Agendar"}</button>
            </div>
          </footer>
        </form>
      </article>
    </dialog>
  );
};
