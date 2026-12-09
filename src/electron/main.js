
const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');

const crearBaseDatos = require('../backend/database/conexion');

const {
    consultarOllama
} = require('../backend/services/ollama');

const {
    registrarProducto,
    consultarProductos,
    buscarProductos,
    modificarProducto,
    eliminarProducto
} = require('../backend/models/productos');

const {
    registrarEmpleado,
    consultarEmpleados,
    buscarEmpleados,
    modificarEmpleado,
    eliminarEmpleado,
    contarEmpleados,
    crearAdministradorInicial,
    iniciarSesion
} = require('../backend/models/empleados');

const {
    registrarVenta,
    consultarVentas,
    consultarDetalleVenta
} = require('../backend/models/ventas');

const {
    registrarEntrada,
    consultarEntradas
} = require('../backend/models/entradas_inventario');

const {
    registrarGasto,
    consultarGastos
} = require('../backend/models/gastos');


let conexionBaseDatos;

let sesionActual = null;


// ==========================================
// COMPROBACIÓN DE PERMISOS
// ==========================================

function verificarSesion() {

    return sesionActual !== null;

}


function verificarAdministrador() {

    return sesionActual !== null &&
        sesionActual.rol === 'Administrador';

}


// ==========================================
// ASISTENTE DE INTELIGENCIA ARTIFICIAL
// ==========================================

ipcMain.handle('consultar-asistente', async (evento, pregunta) => {

    if (!verificarSesion()) {

        return {
            correcto: false,
            mensaje: 'Debes iniciar sesión para utilizar el asistente.'
        };

    }

    if (typeof pregunta !== 'string' || !pregunta.trim()) {

        return {
            correcto: false,
            mensaje: 'Escribe una pregunta para el asistente.'
        };

    }

    if (pregunta.length > 1000) {

        return {
            correcto: false,
            mensaje: 'La pregunta no puede superar los 1000 caracteres.'
        };

    }

    try {

        const respuesta = await consultarOllama(pregunta.trim());

        return {
            correcto: true,
            respuesta: respuesta
        };

    } catch (error) {

        console.error('Error en el asistente:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


// ==========================================
// OPERACIONES DE PRODUCTOS
// ==========================================

ipcMain.handle('registrar-producto', (evento, producto) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para registrar productos.'
        };

    }

    try {

        const id = registrarProducto(conexionBaseDatos, producto);

        return {
            correcto: true,
            id: id
        };

    } catch (error) {

        console.log('Error al registrar producto:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('consultar-productos', () => {

    if (!verificarSesion()) {
        return [];
    }

    try {

        return consultarProductos(conexionBaseDatos);

    } catch (error) {

        console.log('Error al consultar productos:', error);

        return [];

    }

});


ipcMain.handle('buscar-productos', (evento, texto) => {

    if (!verificarSesion()) {
        return [];
    }

    try {

        return buscarProductos(conexionBaseDatos, texto);

    } catch (error) {

        console.log('Error al buscar productos:', error);

        return [];

    }

});


ipcMain.handle('modificar-producto', (evento, datos) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para modificar productos.'
        };

    }

    try {

        const resultado = modificarProducto(
            conexionBaseDatos,
            datos.id,
            datos.producto
        );

        return {
            correcto: resultado > 0
        };

    } catch (error) {

        console.log('Error al modificar producto:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('eliminar-producto', (evento, id) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para eliminar productos.'
        };

    }

    try {

        const resultado = eliminarProducto(conexionBaseDatos, id);

        return {
            correcto: resultado > 0
        };

    } catch (error) {

        console.log('Error al eliminar producto:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


// ==========================================
// OPERACIONES DE EMPLEADOS
// ==========================================

ipcMain.handle('registrar-empleado', (evento, empleado) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para registrar empleados.'
        };

    }

    try {

        const id = registrarEmpleado(conexionBaseDatos, empleado);

        return {
            correcto: true,
            id: id
        };

    } catch (error) {

        console.log('Error al registrar empleado:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('consultar-empleados', () => {

    if (!verificarAdministrador()) {
        return [];
    }

    try {

        return consultarEmpleados(conexionBaseDatos);

    } catch (error) {

        console.log('Error al consultar empleados:', error);

        return [];

    }

});


ipcMain.handle('buscar-empleados', (evento, texto) => {

    if (!verificarAdministrador()) {
        return [];
    }

    try {

        return buscarEmpleados(conexionBaseDatos, texto);

    } catch (error) {

        console.log('Error al buscar empleados:', error);

        return [];

    }

});


ipcMain.handle('modificar-empleado', (evento, datos) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para modificar empleados.'
        };

    }

    try {

        const resultado = modificarEmpleado(
            conexionBaseDatos,
            datos.id,
            datos.empleado
        );

        return {
            correcto: resultado > 0
        };

    } catch (error) {

        console.log('Error al modificar empleado:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('eliminar-empleado', (evento, id) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para eliminar empleados.'
        };

    }

    try {

        const resultado = eliminarEmpleado(conexionBaseDatos, id);

        return {
            correcto: resultado > 0
        };

    } catch (error) {

        console.log('Error al eliminar empleado:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


// ==========================================
// OPERACIONES DE VENTAS
// ==========================================

ipcMain.handle('registrar-venta', (evento, productos) => {

    if (!verificarSesion()) {

        return {
            correcto: false,
            mensaje: 'Debes iniciar sesión para registrar una venta.'
        };

    }

    try {

        return registrarVenta(
            conexionBaseDatos,
            sesionActual.id,
            productos
        );

    } catch (error) {

        console.log('Error al registrar venta:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('consultar-ventas', () => {

    if (!verificarAdministrador()) {
        return [];
    }

    try {

        return consultarVentas(conexionBaseDatos);

    } catch (error) {

        console.log('Error al consultar ventas:', error);

        return [];

    }

});


ipcMain.handle('consultar-detalle-venta', (evento, ventaId) => {

    if (!verificarAdministrador()) {
        return [];
    }

    try {

        return consultarDetalleVenta(
            conexionBaseDatos,
            ventaId
        );

    } catch (error) {

        console.log('Error al consultar detalle de venta:', error);

        return [];

    }

});


// ==========================================
// ENTRADAS DE INVENTARIO
// ==========================================

ipcMain.handle('registrar-entrada-inventario', (evento, datos) => {

    if (!verificarSesion()) {

        return {
            correcto: false,
            mensaje: 'Debes iniciar sesión para registrar una entrada.'
        };

    }

    try {

        return registrarEntrada(
            conexionBaseDatos,
            sesionActual.id,
            datos
        );

    } catch (error) {

        console.error('Error al registrar entrada:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('consultar-entradas-inventario', () => {

    if (!verificarSesion()) {
        return [];
    }

    try {

        return consultarEntradas(conexionBaseDatos);

    } catch (error) {

        console.error('Error al consultar entradas:', error);

        return [];

    }

});


// ==========================================
// OPERACIONES FINANCIERAS
// ==========================================

ipcMain.handle('registrar-gasto', (evento, datos) => {

    if (!verificarAdministrador()) {

        return {
            correcto: false,
            mensaje: 'No tienes permiso para registrar gastos.'
        };

    }

    try {

        return registrarGasto(
            conexionBaseDatos,
            sesionActual.id,
            datos
        );

    } catch (error) {

        console.log('Error al registrar gasto:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('consultar-gastos', () => {

    if (!verificarAdministrador()) {
        return [];
    }

    try {

        return consultarGastos(conexionBaseDatos);

    } catch (error) {

        console.log('Error al consultar gastos:', error);

        return [];

    }

});


// ==========================================
// INICIO DE SESIÓN
// ==========================================

ipcMain.handle('contar-empleados', () => {

    try {

        return contarEmpleados(conexionBaseDatos);

    } catch (error) {

        console.log('Error al contar empleados:', error);

        return 0;

    }

});


ipcMain.handle('crear-administrador-inicial', (evento, empleado) => {

    try {

        return crearAdministradorInicial(
            conexionBaseDatos,
            empleado
        );

    } catch (error) {

        console.log('Error al crear administrador inicial:', error);

        return {
            correcto: false,
            mensaje: error.message
        };

    }

});


ipcMain.handle('iniciar-sesion', (evento, datos) => {

    try {

        const resultado = iniciarSesion(
            conexionBaseDatos,
            datos.usuario,
            datos.contrasena
        );

        if (resultado.correcto) {

            sesionActual = resultado.empleado;

        }

        return resultado;

    } catch (error) {

        console.log('Error al iniciar sesión:', error);

        return {
            correcto: false,
            mensaje: 'Ocurrió un error al iniciar sesión.'
        };

    }

});


ipcMain.handle('obtener-sesion', () => {

    return sesionActual;

});


ipcMain.handle('cerrar-sesion', () => {

    sesionActual = null;

    return {
        correcto: true
    };

});


// ==========================================
// VENTANA PRINCIPAL
// ==========================================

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


// ==========================================
// INICIAR APLICACIÓN
// ==========================================

app.whenReady().then(() => {

    const rutaBaseDatos = path.join(
        app.getPath('userData'),
        'negocio.db'
    );

    conexionBaseDatos = crearBaseDatos(rutaBaseDatos);

    console.log('Ubicación de la base de datos:');

    console.log(rutaBaseDatos);

    crearVentana();

}).catch((error) => {

    console.error('No se pudo iniciar la aplicación:', error);

    dialog.showErrorBox(
        'Error al iniciar',
        `No se pudo abrir la base de datos del negocio.\n\n${error.message}`
    );

    app.quit();

});


app.on('window-all-closed', () => {

    if (process.platform !== 'darwin') {

        app.quit();

    }

});
