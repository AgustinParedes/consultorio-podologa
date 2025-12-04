import { useState, useEffect } from "react";
import { useAuth } from "./Auth.jsx";

export const PacienteForm = ({ paciente, onClose, onSuccess }) => {
  const { fetchAuth } = useAuth();
  const [errores, setErrores] = useState([]);

  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    telefono: "", // Ahora solo aceptará números
    fecha_nacimiento: "",
    obra_social: "",
    observaciones: "", // Añadido para que coincida con tu DB
  });

  useEffect(() => {
    if (paciente) {
      const fechaFormateada = paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toISOString().split("T")[0] : "";

      setFormData({
        nombre: paciente.nombre,
        apellido: paciente.apellido,
        dni: paciente.dni,
        telefono: paciente.telefono,
        fecha_nacimiento: fechaFormateada,
        obra_social: paciente.obra_social,
        observaciones: paciente.observaciones || "",
      });
    } else {
      setFormData({
        nombre: "",
        apellido: "",
        dni: "",
        telefono: "",
        fecha_nacimiento: "",
        obra_social: "",
        observaciones: "",
      });
    }
  }, [paciente]);

  // --- FUNCIÓN MODIFICADA PARA VALIDAR EN TIEMPO REAL ---
  const handleChange = (e) => {
    const { name, value } = e.target;

    // 1. Validación para Nombre y Apellido: Solo letras y espacios
    if (name === "nombre" || name === "apellido") {
      // Regex: Solo letras (mayúsculas, minúsculas, acentos, ñ) y espacios
      const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/;
      if (!soloLetras.test(value)) {
        return; // Si no cumple, ignoramos el ingreso (no actualizamos el estado)
      }
    }

    // 2. Validación para Teléfono y DNI: Solo números
    if (name === "telefono" || name === "dni") {
      // Regex: Solo dígitos del 0 al 9
      const soloNumeros = /^[0-9]*$/;
      if (!soloNumeros.test(value)) {
        return; // Si escribe una letra, la ignoramos
      }
    }

    // Si pasa las validaciones, actualizamos el estado
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getError = (field) => {
    return errores
      ?.filter((e) => e.path === field)
      .map((e) => e.msg)
      .join(", ");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores([]);

    try {
      const url = paciente ? `http://localhost:3000/pacientes/${paciente.id_pacientes}` : "http://localhost:3000/pacientes";
      const method = paciente ? "PUT" : "POST";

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
          throw new Error(data.message || "Error al guardar el paciente");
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
          <a
            href="#close"
            aria-label="Close"
            className="close"
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
          ></a>
          <h2>{paciente ? "Modificar Paciente" : "Crear Paciente"}</h2>
        </header>

        <form onSubmit={handleSubmit}>
          <fieldset>
            <div className="grid">
              <label>
                Nombre
                <input name="nombre" value={formData.nombre} onChange={handleChange} required aria-invalid={getError("nombre") ? "true" : "false"} placeholder="Nombre del paciente..." />
                {getError("nombre") && <small style={{ color: "red" }}>{getError("nombre")}</small>}
              </label>
              <label>
                Apellido
                <input name="apellido" value={formData.apellido} onChange={handleChange} required aria-invalid={getError("apellido") ? "true" : "false"} placeholder="Apellido del paciente..." />
                {getError("apellido") && <small style={{ color: "red" }}>{getError("apellido")}</small>}
              </label>
            </div>

            <div className="grid">
              <label>
                DNI
                <input
                  name="dni"
                  value={formData.dni}
                  onChange={handleChange}
                  required
                  inputMode="numeric" // Abre teclado numérico en móviles
                  aria-invalid={getError("dni") ? "true" : "false"}
                  placeholder="Documento Nacional de Identidad"
                />
                {getError("dni") && <small style={{ color: "red" }}>{getError("dni")}</small>}
              </label>
              <label>
                Teléfono
                <input
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  required
                  inputMode="numeric" // Abre teclado numérico en móviles
                  aria-invalid={getError("telefono") ? "true" : "false"}
                  placeholder="Contacto telefónico"
                />
                {getError("telefono") && <small style={{ color: "red" }}>{getError("telefono")}</small>}
              </label>
            </div>

            <label>
              Fecha de Nacimiento
              <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} required aria-invalid={getError("fecha_nacimiento") ? "true" : "false"} />
              {getError("fecha_nacimiento") && <small style={{ color: "red" }}>{getError("fecha_nacimiento")}</small>}
            </label>
            <label>
              Obra Social
              <input name="obra_social" value={formData.obra_social} onChange={handleChange} required aria-invalid={getError("obra_social") ? "true" : "false"} />
              {getError("obra_social") && <small style={{ color: "red" }}>{getError("obra_social")}</small>}
            </label>
            <label>
              Observaciones
              <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} placeholder="Historial médico..." />
            </label>
          </fieldset>

          <footer>
            <div className="grid">
              <button type="button" className="secondary" onClick={() => onClose()}>
                Cancelar
              </button>
              <button type="submit">{paciente ? "Guardar Cambios" : "Crear"}</button>
            </div>
          </footer>
        </form>
      </article>
    </dialog>
  );
};
