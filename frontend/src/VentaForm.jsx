import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./Auth.jsx";

export const VentaForm = ({ onClose, onSuccess }) => {
  const { fetchAuth } = useAuth();
  const [errores, setErrores] = useState([]);

  // Datos para los selectores
  const [productos, setProductos] = useState([]);
  const [pacientes, setPacientes] = useState([]);

  // Estado del formulario
  const [carrito, setCarrito] = useState([]); // Array de items seleccionados
  const [productoSeleccionado, setProductoSeleccionado] = useState(""); // ID temporal del select
  const [cantidadSeleccionada, setCantidadSeleccionada] = useState(1);

  const [servicioAdicional, setServicioAdicional] = useState(""); // "", "completo", "corte"
  const [idPaciente, setIdPaciente] = useState(""); // Opcional
  const [total, setTotal] = useState(0);

  // Cargar datos iniciales
  const cargarDatos = useCallback(async () => {
    try {
      // Cargamos productos
      const resProd = await fetchAuth("http://localhost:3000/productos");
      const dataProd = await resProd.json();
      if (dataProd.success) setProductos(dataProd.productos);

      // Cargamos pacientes
      const resPac = await fetchAuth("http://localhost:3000/pacientes");
      const dataPac = await resPac.json();
      if (dataPac.success) setPacientes(dataPac.pacientes);
    } catch (error) {
      console.error(error);
    }
  }, [fetchAuth]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Función para agregar producto al carrito
  const agregarProducto = (e) => {
    e.preventDefault();
    if (!productoSeleccionado) return;

    const prod = productos.find((p) => p.id_producto == productoSeleccionado);

    // Validar stock
    if (prod.stock < cantidadSeleccionada) {
      alert(`No hay suficiente stock. Disponible: ${prod.stock}`);
      return;
    }

    // Validar si ya está en el carrito
    const existe = carrito.find((item) => item.id_producto == productoSeleccionado);
    if (existe) {
      alert("Este producto ya está en la lista. Bórrelo para cambiar la cantidad.");
      return;
    }

    const item = {
      id_producto: prod.id_producto,
      nombre: prod.nombre,
      precio: parseFloat(prod.precio),
      cantidad: parseInt(cantidadSeleccionada),
      subtotal: parseFloat(prod.precio) * parseInt(cantidadSeleccionada),
    };

    setCarrito([...carrito, item]);
    // Resetear inputs temporales
    setProductoSeleccionado("");
    setCantidadSeleccionada(1);
  };

  const quitarProducto = (index) => {
    const nuevoCarrito = [...carrito];
    nuevoCarrito.splice(index, 1);
    setCarrito(nuevoCarrito);
  };

  // Calcular Total en tiempo real
  useEffect(() => {
    let t = 0;
    // Sumar productos
    carrito.forEach((item) => (t += item.subtotal));

    // Sumar servicio
    if (servicioAdicional === "completo") t += 15000;
    if (servicioAdicional === "corte") t += 12000;

    setTotal(t);
  }, [carrito, servicioAdicional]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores([]);

    if (carrito.length === 0 && !servicioAdicional) {
      alert("Debe agregar al menos un producto o un servicio para registrar una venta.");
      return;
    }

    const payload = {
      items: carrito.map((c) => ({ id_producto: c.id_producto, cantidad: c.cantidad })),
      id_paciente: idPaciente ? parseInt(idPaciente) : null,
      servicio_adicional: servicioAdicional || null,
    };

    try {
      const response = await fetchAuth("http://localhost:3000/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400) {
          // Si es error de stock o validación
          throw new Error(data.error || "Error de validación");
        }
        throw new Error(data.message || "Error al registrar venta");
      }

      onSuccess(); // Refrescar lista y cerrar
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <dialog open style={{ minWidth: "600px" }}>
      <article>
        <header>
          <a href="#close" aria-label="Close" className="close" onClick={onClose}></a>
          <h2>Registrar Nueva Venta</h2>
        </header>

        <div className="grid">
          {/* Columna Izquierda: Selección de Items */}
          <div>
            <h5>1. Agregar Productos</h5>
            <div className="grid">
              <select value={productoSeleccionado} onChange={(e) => setProductoSeleccionado(e.target.value)}>
                <option value="">Seleccione Producto...</option>
                {productos.map((p) => (
                  <option key={p.id_producto} value={p.id_producto} disabled={p.stock <= 0}>
                    {p.nombre} (${p.precio}) - Stock: {p.stock}
                  </option>
                ))}
              </select>
              <input type="number" min="1" value={cantidadSeleccionada} onChange={(e) => setCantidadSeleccionada(e.target.value)} style={{ width: "80px" }} />
            </div>
            <button type="button" className="outline" onClick={agregarProducto} disabled={!productoSeleccionado}>
              Agregar a la lista
            </button>

            <hr />

            <h5>2. Servicio Podológico (Opcional)</h5>
            <select value={servicioAdicional} onChange={(e) => setServicioAdicional(e.target.value)}>
              <option value="">Ninguno (Solo productos)</option>
              <option value="completo">Tratamiento Completo ($15.000)</option>
              <option value="corte">Solo Corte de Uñas ($12.000)</option>
            </select>

            <h5>3. Cliente (Opcional)</h5>
            <select value={idPaciente} onChange={(e) => setIdPaciente(e.target.value)}>
              <option value="">Cliente Anónimo / Al Paso</option>
              {pacientes.map((p) => (
                <option key={p.id_pacientes} value={p.id_pacientes}>
                  {p.nombre} {p.apellido}
                </option>
              ))}
            </select>
          </div>

          {/* Columna Derecha: Resumen */}
          <div style={{ borderLeft: "1px solid #ccc", paddingLeft: "1rem" }}>
            <h4>Resumen de Venta</h4>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Cant.</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {carrito.map((item, i) => (
                  <tr key={item.id_producto}>
                    <td>
                      <small>{item.nombre}</small>
                    </td>
                    <td>{item.cantidad}</td>
                    <td>${item.subtotal}</td>
                    <td>
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          quitarProducto(i);
                        }}
                        style={{ color: "red" }}
                      >
                        X
                      </a>
                    </td>
                  </tr>
                ))}
                {servicioAdicional && (
                  <tr>
                    <td>
                      <small>Servicio: {servicioAdicional}</small>
                    </td>
                    <td>1</td>
                    <td>${servicioAdicional === "completo" ? "15000" : "12000"}</td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>

            <h3 style={{ textAlign: "right", marginTop: "1rem" }}>Total: ${total.toLocaleString()}</h3>

            <button onClick={handleSubmit} style={{ width: "100%", marginTop: "1rem" }}>
              Confirmar y Cobrar
            </button>
          </div>
        </div>
      </article>
    </dialog>
  );
};
