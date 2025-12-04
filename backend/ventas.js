import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import { verificarAutenticacion } from "./auth.js";

const router = express.Router();

// --- GESTIÓN DE PERIODOS (CAJA) ---

// Obtener estado de la caja actual (Periodo Activo)
router.get("/periodo/actual", verificarAutenticacion, async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM periodos WHERE estado = 'activo' LIMIT 1");

  if (rows.length === 0) {
    return res.json({ success: true, periodo: null });
  }

  const periodo = rows[0];

  const [ventas] = await db.execute("SELECT SUM(monto_total) as total, COUNT(*) as cantidad FROM ventas WHERE id_periodo = ?", [periodo.id_periodo]);

  res.json({
    success: true,
    periodo: periodo,
    estadisticas: {
      total_acumulado: ventas[0].total || 0,
      cantidad_ventas: ventas[0].cantidad || 0,
    },
  });
});

// Cerrar Caja (Reiniciar contador y generar reporte)
router.post("/cierre", verificarAutenticacion, async (req, res) => {
  // 1. Buscar periodo activo
  const [rows] = await db.execute("SELECT id_periodo FROM periodos WHERE estado = 'activo' LIMIT 1");

  let resumen = {
    recaudacion: 0,
    productos_vendidos: 0,
    turnos_brindados: 0,
  };

  if (rows.length > 0) {
    const idPeriodo = rows[0].id_periodo;

    // --- CÁLCULO DE ESTADÍSTICAS (NUEVO) ---

    // A. Recaudación Total
    const [resDinero] = await db.execute("SELECT SUM(monto_total) as total FROM ventas WHERE id_periodo = ?", [idPeriodo]);
    resumen.recaudacion = resDinero[0].total || 0;

    // B. Cantidad de Productos Vendidos (Suma de cantidades en detalles_venta)
    const [resProd] = await db.execute(
      `
      SELECT SUM(dv.cantidad) as total_unidades 
      FROM detalles_venta dv
      JOIN ventas v ON dv.id_venta = v.id_venta
      WHERE v.id_periodo = ?`,
      [idPeriodo]
    );
    resumen.productos_vendidos = resProd[0].total_unidades || 0;

    // C. Cantidad de Turnos Brindados (Ventas que incluyeron servicio)
    const [resServ] = await db.execute("SELECT COUNT(*) as total_servicios FROM ventas WHERE id_periodo = ? AND tipo IN ('servicio', 'mixto')", [idPeriodo]);
    resumen.turnos_brindados = resServ[0].total_servicios || 0;

    // --- CIERRE EFECTIVO ---
    // 2. Cerrarlo (Poner fecha fin y estado cerrado)
    await db.execute("UPDATE periodos SET estado = 'cerrado', fecha_fin = NOW() WHERE id_periodo = ?", [idPeriodo]);
  }

  // 3. Crear nuevo periodo
  await db.execute("INSERT INTO periodos (fecha_inicio, estado) VALUES (NOW(), 'activo')");

  // 4. Devolver el reporte en la respuesta
  res.json({
    success: true,
    message: "Caja cerrada correctamente. Periodo reiniciado.",
    reporte_cierre: resumen,
  });
});

// --- GESTIÓN DE VENTAS ---

// Registrar una Nueva Venta
router.post(
  "/",
  verificarAutenticacion,
  // Validaciones
  body("items").isArray({ min: 1 }),
  body("items.*.id_producto").optional().isInt(),
  body("items.*.cantidad").optional().isInt({ min: 1 }),
  body("id_paciente").optional({ nullable: true }).isInt(),
  body("servicio_adicional").optional().isIn(["completo", "corte", null]),
  verificarValidaciones,
  async (req, res) => {
    const { items, id_paciente, servicio_adicional } = req.body;

    // 1. Obtener Periodo Activo
    const [periodos] = await db.execute("SELECT id_periodo FROM periodos WHERE estado = 'activo' LIMIT 1");
    if (periodos.length === 0) {
      return res.status(400).json({ success: false, error: "No hay una caja abierta. Por favor contacte soporte." });
    }
    const idPeriodo = periodos[0].id_periodo;

    // 2. Calcular Total y Verificar Stock
    let montoTotal = 0;
    const productosParaVender = [];

    // A. Sumar Productos
    for (const item of items) {
      if (item.id_producto) {
        const [prodRows] = await db.execute("SELECT precio, stock, nombre FROM productos WHERE id_producto = ?", [item.id_producto]);

        if (prodRows.length === 0) {
          return res.status(400).json({ success: false, error: `Producto ID ${item.id_producto} no encontrado` });
        }

        const producto = prodRows[0];

        if (producto.stock < item.cantidad) {
          return res.status(400).json({
            success: false,
            error: `Stock insuficiente para '${producto.nombre}'. Disponible: ${producto.stock}`,
          });
        }

        const subtotal = parseFloat(producto.precio) * item.cantidad;
        montoTotal += subtotal;

        productosParaVender.push({
          id: item.id_producto,
          cantidad: item.cantidad,
          precio_unitario: producto.precio,
          nombre: producto.nombre,
        });
      }
    }

    // B. Sumar Servicio
    let tipoVenta = "producto";
    if (servicio_adicional) {
      let precioServicio = 0;
      if (servicio_adicional === "completo") precioServicio = 15000;
      if (servicio_adicional === "corte") precioServicio = 12000;

      montoTotal += precioServicio;
      tipoVenta = productosParaVender.length > 0 ? "mixto" : "servicio";
    }

    // 3. Registrar Venta (Cabecera)
    const [resultVenta] = await db.execute("INSERT INTO ventas (monto_total, tipo, id_paciente, id_periodo, fecha) VALUES (?, ?, ?, ?, NOW())", [montoTotal, tipoVenta, id_paciente || null, idPeriodo]);

    const idVenta = resultVenta.insertId;

    // 4. Registrar Detalles y Descontar Stock
    for (const prod of productosParaVender) {
      await db.execute("INSERT INTO detalles_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)", [idVenta, prod.id, prod.cantidad, prod.precio_unitario]);

      await db.execute("UPDATE productos SET stock = stock - ? WHERE id_producto = ?", [prod.cantidad, prod.id]);
    }

    res.status(201).json({
      success: true,
      message: "Venta registrada correctamente",
      id_venta: idVenta,
      total: montoTotal,
    });
  }
);

// Obtener historial de ventas
router.get("/", verificarAutenticacion, async (req, res) => {
  const [rows] = await db.execute(`
    SELECT v.id_venta, v.fecha, v.monto_total, v.tipo, 
           p.nombre as paciente_nombre, p.apellido as paciente_apellido
    FROM ventas v
    LEFT JOIN pacientes p ON v.id_paciente = p.id_pacientes
    JOIN periodos per ON v.id_periodo = per.id_periodo
    WHERE per.estado = 'activo'
    ORDER BY v.fecha DESC
  `);

  res.json({ success: true, ventas: rows });
});

export default router;
