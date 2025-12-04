import { param, validationResult } from "express-validator";

// Validador genérico para IDs numéricos en la URL
export const validarId = param("id").isInt({ min: 1 });

// Middleware para verificar resultados de validación
export const verificarValidaciones = (req, res, next) => {
  const validacion = validationResult(req);
  if (!validacion.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Falla de validacion.",
      errores: validacion.array(),
    });
  }
  next();
};
