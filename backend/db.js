import mysql from "mysql2/promise";

export let db;

// Conexion a base de datos
export async function conectarDB() {
  db = await mysql.createConnection({
    host: process.env.DB_HOST, // Dominio (url) de db, "localhost"
    user: process.env.DB_USER, // Usuario "root"
    password: process.env.DB_PASS, // Contraseña "agustinmysql"
    database: process.env.DB_NAME, // Esquema "mirta_podologa"
  });

  console.log("Base de datos conectada");
}
