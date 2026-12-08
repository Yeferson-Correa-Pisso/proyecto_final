const { app, BrowserWindow } = require('electron');
const path = require('path');
const crearBaseDatos = require('../backend/database/conexion');
const { ipcMain } = require('electron');


const {
    registrarProducto,
    consultarProductos,
    buscarProductos
} = require('../backend/models/productos');

const rutaBaseDatos = path.join(
    app.getPath('userData'),
    'negocio.db'
);

let conexionBaseDatos;



ipcMain.handle('registrar-producto', (evento, producto) => {

    try {

        const id = registrarProducto(
            conexionBaseDatos,
            producto
        );

        return {
            correcto: true,
            id: id
        };

    } catch (error) {

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


// Consultar todos los productos

ipcMain.handle('consultar-productos', () => {

    try {

        const productos = consultarProductos(
            conexionBaseDatos
        );

        return productos;

    } catch (error) {

        console.log(error);

        return [];

    }

});


// Buscar productos

ipcMain.handle('buscar-productos', (evento, texto) => {

    try {

        const productos = buscarProductos(
            conexionBaseDatos,
            texto
        );

        return productos;

    } catch (error) {

        console.log(error);

        return [];

    }

});

function crearVentana() {

    const ventana = new BrowserWindow({

        width: 1200,
        height: 750,

        webPreferences: {

            preload: path.join(__dirname, 'preload.js'),

            contextIsolation: true,

            nodeIntegration: false

        }

    });

    ventana.loadFile(
        path.join(__dirname, '../frontend/pages/index.html')
    );

}

app.whenReady().then(() => {

    const rutaBaseDatos = path.join(
        __dirname,
    '../backend/database/negocio.db'
    );

    conexionBaseDatos = crearBaseDatos(rutaBaseDatos);
    console.log('Ubicación de la base de datos:');
    console.log(rutaBaseDatos);

    crearVentana();

    

});

app.on('window-all-closed', () => {

    if (process.platform !== 'darwin') {

        app.quit();

    }

});
