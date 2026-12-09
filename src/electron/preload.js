
const { contextBridge, ipcRenderer } = require('electron');


// ==========================================
// COMUNICACIÓN CON LA APLICACIÓN
// ==========================================

contextBridge.exposeInMainWorld('aplicacion', {

    // ======================================
    // ASISTENTE DE INTELIGENCIA ARTIFICIAL
    // ======================================

    consultarAsistente: (pregunta) =>
        ipcRenderer.invoke('consultar-asistente', pregunta),


    // ======================================
    // PRODUCTOS
    // ======================================

    registrarProducto: (producto) =>
        ipcRenderer.invoke('registrar-producto', producto),

    consultarProductos: () =>
        ipcRenderer.invoke('consultar-productos'),

    buscarProductos: (texto) =>
        ipcRenderer.invoke('buscar-productos', texto),

    modificarProducto: (datos) =>
        ipcRenderer.invoke('modificar-producto', datos),

    eliminarProducto: (id) =>
        ipcRenderer.invoke('eliminar-producto', id),


    // ======================================
    // EMPLEADOS
    // ======================================

    registrarEmpleado: (empleado) =>
        ipcRenderer.invoke('registrar-empleado', empleado),

    consultarEmpleados: () =>
        ipcRenderer.invoke('consultar-empleados'),

    buscarEmpleados: (texto) =>
        ipcRenderer.invoke('buscar-empleados', texto),

    modificarEmpleado: (datos) =>
        ipcRenderer.invoke('modificar-empleado', datos),

    eliminarEmpleado: (id) =>
        ipcRenderer.invoke('eliminar-empleado', id),


    // ======================================
    // INICIO DE SESIÓN
    // ======================================

    contarEmpleados: () =>
        ipcRenderer.invoke('contar-empleados'),

    crearAdministradorInicial: (empleado) =>
        ipcRenderer.invoke('crear-administrador-inicial', empleado),

    iniciarSesion: (datos) =>
        ipcRenderer.invoke('iniciar-sesion', datos),

    obtenerSesion: () =>
        ipcRenderer.invoke('obtener-sesion'),

    cerrarSesion: () =>
        ipcRenderer.invoke('cerrar-sesion'),


    // ======================================
    // VENTAS
    // ======================================

    registrarVenta: (productos) =>
        ipcRenderer.invoke('registrar-venta', productos),

    consultarVentas: () =>
        ipcRenderer.invoke('consultar-ventas'),

    consultarDetalleVenta: (ventaId) =>
        ipcRenderer.invoke('consultar-detalle-venta', ventaId),


    // ======================================
    // ENTRADAS DE INVENTARIO
    // ======================================

    registrarEntradaInventario: (datos) =>
        ipcRenderer.invoke('registrar-entrada-inventario', datos),

    consultarEntradasInventario: () =>
        ipcRenderer.invoke('consultar-entradas-inventario'),


    // ======================================
    // FINANZAS
    // ======================================

    registrarGasto: (datos) =>
        ipcRenderer.invoke('registrar-gasto', datos),

    consultarGastos: () =>
        ipcRenderer.invoke('consultar-gastos')

});
