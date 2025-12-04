import express from "express";
import cors from "cors";
import { conectarDB } from "./db.js";

// Importación de Rutas (Endpoints)
import authRouter, { authConfig } from "./auth.js";
import usuariosRouter from "./usuarios.js";
import pacientesRouter from "./pacientes.js";
import turnosRouter from "./turnos.js";
// Nuevas rutas para el negocio de Mirta
import productosRouter from "./productos.js";
import ventasRouter from "./ventas.js";

// Conectar a la Base de Datos al iniciar
conectarDB();

const app = express();
const port = 3000;

// Middlewares globales
app.use(express.json()); // Para entender JSON en el body
app.use(cors()); // Para permitir peticiones desde el Frontend (React)

// Configuración de Passport (Autenticación)
authConfig();

// Ruta de prueba
app.get("/", (req, res) => {
  res.send("API Consultorio Mirta - Funcionando correctamente");
});

// Definición de Rutas de la API
app.use("/auth", authRouter); // Login
app.use("/usuarios", usuariosRouter); // Gestión de usuarios (Mirta)
app.use("/pacientes", pacientesRouter); // Gestión de pacientes
app.use("/turnos", turnosRouter); // Agenda de turnos
app.use("/productos", productosRouter); // Inventario (Aceites, cremas)
app.use("/ventas", ventasRouter); // Caja y registro de ventas

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
