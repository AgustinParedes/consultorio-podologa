import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import { verificarAutenticacion } from "./auth.js";

const router = express.Router();

// Obtener todos los productos (Inventario)
router.get("/", verificarAutenticacion, async (req, res) => {
  const [rows] = await db.execute("SELECT id_producto, nombre, descripcion, precio, stock FROM productos");
  res.json({
    success: true,
    productos: rows,
  });
});

// Obtener un producto por ID
router.get("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM productos WHERE id_producto=?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Producto no encontrado" });
  }

  res.json({ success: true, producto: rows[0] });
});

// Crear nuevo producto
router.post(
  "/",
  verificarAutenticacion,
  // Validaciones
  body("nombre", "El nombre es obligatorio").notEmpty().isLength({ max: 100 }),
  body("descripcion").optional().isString().isLength({ max: 255 }),
  // --- CAMBIO: Mensajes actualizados ---
  body("precio", "El precio del producto debe ser mayor a cero, no puede ser negativo.").isFloat({ gt: 0 }),
  body("stock", "El stock inicial no puede ser un valor negativo.").isInt({ min: 0 }),
  verificarValidaciones,
  async (req, res) => {
    const { nombre, descripcion, precio, stock } = req.body;

    await db.execute("INSERT INTO productos (nombre, descripcion, precio, stock) VALUES (?,?,?,?)", [nombre, descripcion || null, precio, stock || 0]);

    res.status(201).json({ success: true, message: "Producto creado con éxito" });
  }
);

// Actualizar producto (Precio, Stock, etc.)
router.put(
  "/:id",
  verificarAutenticacion,
  validarId,
  body("nombre").notEmpty().isLength({ max: 100 }),
  body("descripcion").optional().isString().isLength({ max: 255 }),
  // --- CAMBIO: Mensajes actualizados ---
  body("precio", "El precio del producto debe ser mayor a cero, no puede ser negativo.").isFloat({ gt: 0 }),
  body("stock", "El stock inicial no puede ser un valor negativo.").isInt({ min: 0 }),
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, descripcion, precio, stock } = req.body;

    const [rows] = await db.execute("SELECT * FROM productos WHERE id_producto=?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Producto no encontrado" });
    }

    await db.execute("UPDATE productos SET nombre=?, descripcion=?, precio=?, stock=? WHERE id_producto=?", [nombre, descripcion || null, precio, stock, id]);

    res.json({ success: true, message: "Producto actualizado" });
  }
);

// Eliminar producto
router.delete("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  const [rows] = await db.execute("SELECT * FROM productos WHERE id_producto=?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Producto no encontrado" });
  }

  await db.execute("DELETE FROM productos WHERE id_producto=?", [id]);
  res.json({ success: true, message: "Producto eliminado" });
});

export default router;
