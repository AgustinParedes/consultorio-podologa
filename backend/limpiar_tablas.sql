-- Desactivar revisión de claves foráneas para poder vaciar en cualquier orden
SET FOREIGN_KEY_CHECKS = 0;

-- Vaciar todas las tablas (Esto borra datos y reinicia los IDs a 1)
TRUNCATE TABLE detalles_venta;
TRUNCATE TABLE ventas;
TRUNCATE TABLE turnos;
TRUNCATE TABLE pacientes;
TRUNCATE TABLE productos;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE periodos;

-- Reactivar revisión de claves foráneas
SET FOREIGN_KEY_CHECKS = 1;

-- --- RE-SEMILLADO OBLIGATORIO ---

-- 1. Iniciar el primer periodo de caja (Vital para que funcione el módulo de Ventas)
INSERT INTO periodos (fecha_inicio, estado) VALUES (NOW(), 'activo');

-- (Opcional) Si quieres que Mirta ya exista siempre, descomenta esto:
-- INSERT INTO usuarios (nombre, email, contraseña) VALUES ('Mirta Admin', 'mirta@test.com', '$2b$12$...');