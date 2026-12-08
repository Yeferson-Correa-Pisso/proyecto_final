
const { DatabaseSync } = require('node:sqlite');

function crearBaseDatos(rutaBaseDatos) {

    const baseDatos = new DatabaseSync(rutaBaseDatos);

    // Activar las relaciones entre tablas
    baseDatos.exec('PRAGMA foreign_keys = ON;');


    // ==========================================
    // TABLA DE PRODUCTOS
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS productos (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            codigo TEXT NOT NULL UNIQUE,

            nombre TEXT NOT NULL,

            categoria TEXT NOT NULL,

            precio REAL NOT NULL,

            stock INTEGER NOT NULL

        );
    `);


    // ==========================================
    // TABLA DE EMPLEADOS
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS empleados (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            identificacion TEXT NOT NULL UNIQUE,

            nombre TEXT NOT NULL,

            telefono TEXT,

            usuario TEXT NOT NULL UNIQUE,

            contrasena_hash TEXT NOT NULL,

            rol TEXT NOT NULL

        );
    `);


    // ==========================================
    // TABLA DE VENTAS
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS ventas (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            empleado_id INTEGER NOT NULL,

            total REAL NOT NULL,

            FOREIGN KEY (empleado_id)
                REFERENCES empleados(id)

        );
    `);


    // ==========================================
    // TABLA DE DETALLES DE VENTAS
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS detalle_ventas (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            venta_id INTEGER NOT NULL,

            producto_id INTEGER NOT NULL,

            cantidad INTEGER NOT NULL,

            precio_unitario REAL NOT NULL,

            subtotal REAL NOT NULL,

            FOREIGN KEY (venta_id)
                REFERENCES ventas(id),

            FOREIGN KEY (producto_id)
                REFERENCES productos(id)

        );
    `);


    // ==========================================
    // TABLA DE ENTRADAS DE INVENTARIO
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS entradas_inventario (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            producto_id INTEGER NOT NULL,

            empleado_id INTEGER NOT NULL,

            cantidad INTEGER NOT NULL,

            fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (producto_id)
                REFERENCES productos(id),

            FOREIGN KEY (empleado_id)
                REFERENCES empleados(id)

        );
    `);


    // ==========================================
    // TABLA DE GASTOS
    // ==========================================

    baseDatos.exec(`
        CREATE TABLE IF NOT EXISTS gastos (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            concepto TEXT NOT NULL,

            valor REAL NOT NULL,

            fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            empleado_id INTEGER NOT NULL,

            FOREIGN KEY (empleado_id)
                REFERENCES empleados(id)

        );
    `);


    console.log('Base de datos preparada correctamente');

    return baseDatos;

}

module.exports = crearBaseDatos;
