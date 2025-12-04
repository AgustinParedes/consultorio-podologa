import express from "express";
import { db } from "./db.js";
import { verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import bcrypt from "bcrypt";

const router = express.Router();

// Registro de Usuario
router.post(
  "/",
  body("nombre").isString().isLength({ max: 45 }),
  body("email").isEmail().isLength({ max: 100 }),
  body("contraseña").isLength({ min: 8 }), // Validación básica de longitud
  verificarValidaciones,
  async (req, res) => {
    const { nombre, email, contraseña } = req.body;

    const hashedPassword = await bcrypt.hash(contraseña, 12);

    await db.execute("INSERT INTO usuarios (nombre, email, contraseña) VALUES (?, ?, ?)", [nombre, email, hashedPassword]);

    res.status(201).json({ success: true, message: "Usuario registrado con éxito" });
  }
);

export default router;
