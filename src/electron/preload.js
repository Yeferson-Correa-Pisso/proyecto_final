const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aplicacion', {

    nombre: 'Sistema de gestión',

    // Registrar productos

    registrarProducto: (producto) => {

        return ipcRenderer.invoke(
            'registrar-producto',
            producto
        );

    },

    // Consultar productos

    consultarProductos: () => {

        return ipcRenderer.invoke(
            'consultar-productos'
        );

    },

    // Buscar productos

    buscarProductos: (texto) => {

        return ipcRenderer.invoke(
            'buscar-productos',
            texto
        );

    }

});
