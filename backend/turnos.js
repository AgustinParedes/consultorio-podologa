import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import { verificarAutenticacion } from "./auth.js";

const router = express.Router();

// Obtener todos los turnos (Agenda)
router.get("/", verificarAutenticacion, async (req, res) => {
  // Unimos con la tabla pacientes para mostrar nombres, no solo IDs
  const [rows] = await db.execute(`
    SELECT t.id_turnos, t.fecha, t.hora, t.estado, t.tipo_servicio, t.precio_servicio, t.observaciones,
           p.nombre AS paciente_nombre, p.apellido AS paciente_apellido, p.telefono AS paciente_telefono
    FROM turnos t
    JOIN pacientes p ON t.id_paciente = p.id_pacientes
    ORDER BY t.fecha DESC, t.hora ASC
  `);

  res.json({ success: true, turnos: rows });
});

// Obtener un turno por ID
router.get("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute(
    `SELECT t.*, p.nombre AS paciente_nombre, p.apellido AS paciente_apellido 
     FROM turnos t
     JOIN pacientes p ON t.id_paciente = p.id_pacientes
     WHERE t.id_turnos = ?`,
    [id]
  );

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Turno no encontrado" });
  }

  res.json({ success: true, turno: rows[0] });
});

// Crear nuevo turno
router.post(
  "/",
  verificarAutenticacion,
  // Validaciones
  body("id_paciente").isInt({ min: 1 }),
  body("fecha").isISO8601(),
  body("hora", "El formato debe ser HH:MM").isTime(), // Acepta HH:MM
  body("tipo_servicio").isIn(["completo", "corte"]),
  body("observaciones").optional().isString().isLength({ max: 255 }),
  verificarValidaciones,
  async (req, res) => {
    const { id_paciente, fecha, hora, tipo_servicio, observaciones } = req.body;

    // Lógica de negocio: Definir precio según servicio
    let precio = 15000.0; // Precio base (completo)
    if (tipo_servicio === "corte") {
      precio = 12000.0;
    }

    // Verificar si el paciente existe (Opcional pero recomendado, si no FK falla con 500)
    // En este modelo sin try-catch, si falla la FK, Express maneja el 500, así que lo dejamos directo.

    await db.execute("INSERT INTO turnos (id_paciente, fecha, hora, tipo_servicio, precio_servicio, estado, observaciones) VALUES (?,?,?,?,?,'pendiente',?)", [id_paciente, fecha, hora, tipo_servicio, precio, observaciones || null]);

    res.status(201).json({ success: true, message: "Turno agendado con éxito" });
  }
);

// Actualizar turno (Cambio de estado, fecha o servicio)
router.put("/:id", verificarAutenticacion, validarId, body("estado").isIn(["pendiente", "realizado", "cancelado"]), body("tipo_servicio").isIn(["completo", "corte"]), body("fecha").isISO8601(), body("hora").isTime(), body("observaciones").optional().isString().isLength({ max: 255 }), verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const { estado, tipo_servicio, fecha, hora, observaciones } = req.body;

  // Verificamos existencia
  const [rows] = await db.execute("SELECT * FROM turnos WHERE id_turnos=?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Turno no encontrado" });
  }

  // Recalcular precio si cambió el servicio
  let precio = 15000.0;
  if (tipo_servicio === "corte") {
    precio = 12000.0;
  }

  await db.execute("UPDATE turnos SET estado=?, tipo_servicio=?, precio_servicio=?, fecha=?, hora=?, observaciones=? WHERE id_turnos=?", [estado, tipo_servicio, precio, fecha, hora, observaciones || null, id]);

  res.json({ success: true, message: "Turno actualizado" });
});

// Eliminar turno
router.delete("/:id", verificarAutenticacion, validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  // Verificar existencia
  const [rows] = await db.execute("SELECT * FROM turnos WHERE id_turnos=?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Turno no encontrado" });
  }

  await db.execute("DELETE FROM turnos WHERE id_turnos=?", [id]);
  res.json({ success: true, message: "Turno eliminado" });
});

export default router;
