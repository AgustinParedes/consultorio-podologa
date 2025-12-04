import express from "express";
import { db } from "./db.js";
import { verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import passport from "passport";
import { Strategy, ExtractJwt } from "passport-jwt";

const router = express.Router();

// Configuración de Passport
export function authConfig() {
  const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || "clave_secreta_mirta",
  };

  passport.use(
    new Strategy(jwtOptions, async (payload, next) => {
      next(null, payload);
    })
  );
}

// Middleware para proteger rutas
export const verificarAutenticacion = passport.authenticate("jwt", {
  session: false,
});

// Login de Usuario
router.post("/login", body("email", "Email inválido").isEmail().isLength({ max: 100 }), body("contraseña", "La contraseña es obligatoria").notEmpty(), verificarValidaciones, async (req, res) => {
  const { email, contraseña } = req.body;

  const [usuarios] = await db.execute("SELECT * FROM usuarios WHERE email=?", [email]);

  if (usuarios.length === 0) {
    // Mismo mensaje para no revelar si el email existe o no (seguridad básica)
    // O puedes personalizarlo si prefieres.
    return res.status(400).json({ success: false, error: "Usuario no encontrado o contraseña incorrecta." });
  }

  const usuario = usuarios[0];
  const passwordMatch = await bcrypt.compare(contraseña, usuario.contraseña);

  if (!passwordMatch) {
    // --- ¡AQUÍ ESTÁ EL CAMBIO QUE PEDISTE! ---
    return res.status(400).json({
      success: false,
      error: "La contraseña es incorrecta, intente de nuevo.",
    });
  }

  // Crear Token
  const payload = { id: usuario.id_usuario, nombre: usuario.nombre };
  const token = jwt.sign(payload, process.env.JWT_SECRET || "clave_secreta_mirta", {
    expiresIn: "4h",
  });

  res.json({
    success: true,
    token,
    username: usuario.email,
    nombre: usuario.nombre,
  });
});

export default router;
