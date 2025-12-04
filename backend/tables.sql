-- Como crear o importar la Base de Datos

-- Borrar esquema si existe y volver a crearlo (Limpieza total)
DROP DATABASE IF EXISTS consultorio_mirta;
CREATE DATABASE consultorio_mirta;
USE consultorio_mirta;

-- 1. USUARIOS (Mirta)
CREATE TABLE usuarios (
  id_usuario INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(45) NOT NULL,
  email VARCHAR(100) NOT NULL,
  contraseña VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. PACIENTES
CREATE TABLE pacientes (
  id_pacientes INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(45) NOT NULL,
  apellido VARCHAR(45) NOT NULL,
  dni VARCHAR(20),
  telefono VARCHAR(20) NOT NULL,
  observaciones TEXT DEFAULT NULL,
  PRIMARY KEY (id_pacientes)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. PRODUCTOS (Inventario)
CREATE TABLE productos (
  id_producto INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255),
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. PERIODOS (Caja)
CREATE TABLE periodos (
  id_periodo INT NOT NULL AUTO_INCREMENT,
  fecha_inicio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_fin DATETIME DEFAULT NULL,
  estado ENUM('activo', 'cerrado') NOT NULL DEFAULT 'activo',
  PRIMARY KEY (id_periodo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Iniciar primer periodo automáticamente
INSERT INTO periodos (fecha_inicio, estado) VALUES (NOW(), 'activo');

-- 5. VENTAS
CREATE TABLE ventas (
  id_venta INT NOT NULL AUTO_INCREMENT,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  monto_total DECIMAL(10,2) NOT NULL,
  tipo ENUM('servicio', 'producto', 'mixto') NOT NULL,
  id_paciente INT DEFAULT NULL,
  id_periodo INT NOT NULL,
  PRIMARY KEY (id_venta),
  CONSTRAINT fk_venta_paciente FOREIGN KEY (id_paciente) REFERENCES pacientes (id_pacientes) ON DELETE SET NULL,
  CONSTRAINT fk_venta_periodo FOREIGN KEY (id_periodo) REFERENCES periodos (id_periodo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 6. DETALLES DE VENTA (Tabla intermedia)
CREATE TABLE detalles_venta (
  id_detalle INT NOT NULL AUTO_INCREMENT,
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id_detalle),
  FOREIGN KEY (id_venta) REFERENCES ventas(id_venta),
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 7. TURNOS
CREATE TABLE turnos (
  `id_turnos` INT NOT NULL AUTO_INCREMENT,
  `fecha` DATE NOT NULL,
  `hora` TIME NOT NULL,
  `estado` ENUM('pendiente', 'realizado', 'cancelado') NOT NULL DEFAULT 'pendiente',
  `tipo_servicio` ENUM('completo', 'corte') NOT NULL,
  `precio_servicio` DECIMAL(10,2) NOT NULL,
  `observaciones` TEXT DEFAULT NULL,
  `id_paciente` INT NOT NULL,
  PRIMARY KEY (`id_turnos`),
  CONSTRAINT `fk_turno_paciente` FOREIGN KEY (`id_paciente`) REFERENCES `pacientes` (`id_pacientes`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;