import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./Auth.jsx";
import { ProductoForm } from "./ProductoForm.jsx";

export const Productos = () => {
  const { fetchAuth } = useAuth();
  const [productos, setProductos] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState(null);

  const fetchProductos = useCallback(async () => {
    try {
      const response = await fetchAuth("http://localhost:3000/productos");
      const data = await response.json();

      if (response.ok && data.success) {
        setProductos(data.productos);
      } else {
        throw new Error(data.message || "Error al obtener inventario");
      }
    } catch (error) {
      alert(error.message);
    }
  }, [fetchAuth]);

  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  const handleDelete = async (id) => {
    if (window.confirm("¿Borrar este producto del inventario?")) {
      try {
        const response = await fetchAuth(`http://localhost:3000/productos/${id}`, { method: "DELETE" });
        const data = await response.json();

        if (response.ok && data.success) {
          fetchProductos();
        } else {
          throw new Error(data.message || "Error al eliminar");
        }
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleShowCreateModal = () => {
    setSelectedProducto(null);
    setShowModal(true);
  };

  const handleShowEditModal = (prod) => {
    setSelectedProducto(prod);
    setShowModal(true);
  };

  const handleSuccess = () => {
    setShowModal(false);
    fetchProductos();
  };

  return (
    <article>
      {/* CAMBIO DE DISEÑO: Quitamos el 'grid' para que el botón quede abajo */}
      <hgroup style={{ marginBottom: "1rem" }}>
        <h2>Inventario</h2>
        <p>Listado de productos disponibles para la venta.</p>
      </hgroup>

      <div style={{ marginBottom: "2rem" }}>
        <button onClick={handleShowCreateModal} style={{ width: "auto" }}>
          + Nuevo Producto
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id_producto}>
                <td>{p.id_producto}</td>
                <td>
                  <strong>{p.nombre}</strong>
                </td>
                <td>{p.descripcion || "-"}</td>
                <td>${parseFloat(p.precio).toLocaleString()}</td>
                <td style={{ color: p.stock < 5 ? "red" : "inherit", fontWeight: "bold" }}>{p.stock} u.</td>
                <td>
                  <div className="grid" style={{ gap: "0.5rem" }}>
                    <button className="outline" onClick={() => handleShowEditModal(p)} style={{ padding: "0.2rem 0.5rem", fontSize: "0.8rem" }}>
                      Editar
                    </button>
                    <button className="outline secondary" onClick={() => handleDelete(p.id_producto)} style={{ padding: "0.2rem 0.5rem", fontSize: "0.8rem" }}>
                      Borrar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {productos.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No hay productos cargados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && <ProductoForm producto={selectedProducto} onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
    </article>
  );
};
