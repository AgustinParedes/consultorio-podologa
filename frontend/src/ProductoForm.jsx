import { useState, useEffect } from "react";
import { useAuth } from "./Auth.jsx";

export const ProductoForm = ({ producto, onClose, onSuccess }) => {
  const { fetchAuth } = useAuth();
  const [errores, setErrores] = useState([]);

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
  });

  useEffect(() => {
    if (producto) {
      setFormData({
        nombre: producto.nombre,
        descripcion: producto.descripcion || "",
        precio: producto.precio,
        stock: producto.stock,
      });
    } else {
      setFormData({
        nombre: "",
        descripcion: "",
        precio: "",
        stock: "",
      });
    }
  }, [producto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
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
      const url = producto ? `http://localhost:3000/productos/${producto.id_producto}` : "http://localhost:3000/productos";
      const method = producto ? "PUT" : "POST";

      const payload = {
        ...formData,
        precio: parseFloat(formData.precio),
        stock: parseInt(formData.stock),
      };

      const response = await fetchAuth(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400) {
          setErrores(data.errores || []);
        } else {
          throw new Error(data.message || "Error al guardar el producto");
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
          <h2>{producto ? "Modificar Producto" : "Nuevo Producto"}</h2>
        </header>

        <form onSubmit={handleSubmit}>
          <fieldset>
            <label>
              Nombre del Producto
              <input name="nombre" value={formData.nombre} onChange={handleChange} required placeholder="Ej: Aceite de Jarilla" aria-invalid={getError("nombre") ? "true" : "false"} />
              <small style={{ color: "red" }}>{getError("nombre")}</small>
            </label>

            <label>
              Descripción
              <input name="descripcion" value={formData.descripcion} onChange={handleChange} placeholder="Ej: Frasco 50ml" />
            </label>

            <div className="grid">
              <label>
                Precio ($)
                <input
                  type="number"
                  name="precio"
                  value={formData.precio}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  aria-invalid={getError("precio") ? "true" : "false"}
                  // --- CAMBIO 1: Mensaje personalizado de Precio ---
                  onInvalid={(e) => e.target.setCustomValidity("El precio del producto debe ser mayor a cero, no puede ser negativo.")}
                  onInput={(e) => e.target.setCustomValidity("")}
                />
                <small style={{ color: "red" }}>{getError("precio")}</small>
              </label>

              <label>
                Stock Inicial
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  aria-invalid={getError("stock") ? "true" : "false"}
                  // --- CAMBIO 2: Mensaje personalizado de Stock ---
                  onInvalid={(e) => e.target.setCustomValidity("El stock inicial no puede ser un valor negativo.")}
                  onInput={(e) => e.target.setCustomValidity("")}
                />
                <small style={{ color: "red" }}>{getError("stock")}</small>
              </label>
            </div>
          </fieldset>

          <footer>
            <div className="grid">
              <button type="button" className="secondary" onClick={() => onClose()}>
                Cancelar
              </button>
              <button type="submit">{producto ? "Guardar Cambios" : "Crear"}</button>
            </div>
          </footer>
        </form>
      </article>
    </dialog>
  );
};
