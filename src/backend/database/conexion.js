const { DatabaseSync } = require('node:sqlite');

function crearBaseDatos(rutaBaseDatos) {

    const baseDatos = new DatabaseSync(rutaBaseDatos);

   // Tabla Productos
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

    console.log('Base de datos preparada correctamente');

    return baseDatos;

}

module.exports = crearBaseDatos;
