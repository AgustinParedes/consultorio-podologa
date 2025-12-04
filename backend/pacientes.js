import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import { verificarAutenticacion } from "./auth.js";

const router = express.Router();

// Obtener todos los pacientes
router.get("/", verificarAutenticacion, async (req, res) => {
  // SIN try...catch (Estilo Profesor)
  const [rows] = await db.execute("SELECT id_pacientes, nombre, apellido, dni, telefono, observaciones FROM pacientes");
  res.json({
    success: true,
    pacientes: rows,
  });
});

// Obtener un paciente por ID
router.get("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT id_pacientes, nombre, apellido, dni, telefono, observaciones FROM pacientes WHERE id_pacientes=?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Paciente no encontrado" });
  }

  res.json({ success: true, paciente: rows[0] });
});

// Crear paciente
router.post(
  "/",
  verificarAutenticacion,
  // Validaciones
  body("nombre", "El nombre solo puede contener letras y espacios")
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)
    .isLength({ max: 45 }),
  body("apellido", "El apellido solo puede contener letras y espacios")
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)
    .isLength({ max: 45 }),
  body("dni").optional().isString().isLength({ max: 20 }), // DNI es opcional en la BD
  body("telefono", "El teléfono es obligatorio").notEmpty().isLength({ max: 20 }),
  body("observaciones").optional().isString(),
  verificarValidaciones,
  async (req, res) => {
    const { nombre, apellido, dni, telefono, observaciones } = req.body;

    await db.execute("INSERT INTO pacientes (nombre, apellido, dni, telefono, observaciones) VALUES (?,?,?,?,?)", [nombre, apellido, dni || null, telefono, observaciones || null]);

    res.status(201).json({ success: true, message: "Paciente creado con éxito" });
  }
);

// Actualizar paciente
router.put(
  "/:id",
  verificarAutenticacion,
  validarId,
  // Mismas validaciones que en POST
  body("nombre")
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)
    .isLength({ max: 45 }),
  body("apellido")
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)
    .isLength({ max: 45 }),
  body("dni").optional().isString().isLength({ max: 20 }),
  body("telefono").notEmpty().isLength({ max: 20 }),
  body("observaciones").optional().isString(),
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, apellido, dni, telefono, observaciones } = req.body;

    // Verificamos existencia
    const [rows] = await db.execute("SELECT * FROM pacientes WHERE id_pacientes=?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Paciente no encontrado" });
    }

    await db.execute("UPDATE pacientes SET nombre=?, apellido=?, dni=?, telefono=?, observaciones=? WHERE id_pacientes=?", [nombre, apellido, dni || null, telefono, observaciones || null, id]);

    res.json({ success: true, message: "Paciente actualizado" });
  }
);

// Eliminar paciente
router.delete("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  // 1. VERIFICAMOS SI EL PACIENTE TIENE TURNOS ASIGNADOS
  // (Si tiene ventas, no importa, se pondrá en NULL el id_paciente en la tabla ventas automáticamente)
  const [turnos] = await db.execute("SELECT 1 FROM turnos WHERE id_paciente = ? LIMIT 1", [id]);

  if (turnos.length > 0) {
    return res.status(400).json({
      success: false,
      message: "No se puede eliminar al paciente porque tiene turnos pendientes o históricos.",
    });
  }

  // 2. Verificamos si existe
  const [rows] = await db.execute("SELECT * FROM pacientes WHERE id_pacientes=?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Paciente no encontrado" });
  }

  // 3. Eliminar
  await db.execute("DELETE FROM pacientes WHERE id_pacientes=?", [id]);
  res.json({ success: true, message: "Paciente eliminado" });
});

export default router;
