
// ==========================================
// ELEMENTOS DE LA PÁGINA
// ==========================================

const informacionUsuario = document.getElementById('informacionUsuario');

const resumenVentas = document.getElementById('resumenVentas');

const resultadoMasVendidos = document.getElementById('resultadoMasVendidos');

const resultadoMenosVendidos = document.getElementById('resultadoMenosVendidos');

const resultadoInventario = document.getElementById('resultadoInventario');

const mensajeReportes = document.getElementById('mensajeReportes');


// ==========================================
// BOTONES
// ==========================================

const botonDiario = document.getElementById('botonDiario');

const botonSemanal = document.getElementById('botonSemanal');

const botonMensual = document.getElementById('botonMensual');

const botonMasVendidos = document.getElementById('botonMasVendidos');

const botonMenosVendidos = document.getElementById('botonMenosVendidos');

const botonInventario = document.getElementById('botonInventario');


// ==========================================
// FORMATO DE DINERO
// ==========================================

function formatoDinero(valor) {

    return Number(valor).toLocaleString('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 2
    });

}


// ==========================================
// CONVERTIR FECHA DE LA BASE DE DATOS
// ==========================================

function convertirFecha(fecha) {

    return new Date(
        fecha.replace(' ', 'T') + 'Z'
    );

}


// ==========================================
// COMPROBAR ADMINISTRADOR
// ==========================================

async function comprobarAdministrador() {

    try {

        const sesion = await window.aplicacion.obtenerSesion();

        if (!sesion) {

            window.location.href = 'index.html';

            return false;

        }

        if (sesion.rol !== 'Administrador') {

            alert('No tienes permisos para consultar los reportes.');

            window.location.href = 'index.html';

            return false;

        }

        informacionUsuario.textContent =
            `Usuario: ${sesion.nombre} | Rol: ${sesion.rol}`;

        return true;

    } catch (error) {

        console.error('Error al comprobar la sesión:', error);

        window.location.href = 'index.html';

        return false;

    }

}


// ==========================================
// CONSULTAR INFORMACIÓN GENERAL
// ==========================================

async function obtenerInformacion() {

    const ventas = await window.aplicacion.consultarVentas();

    const productos = await window.aplicacion.consultarProductos();

    if (!Array.isArray(ventas) || !Array.isArray(productos)) {

        throw new Error('No fue posible obtener la información del negocio.');

    }

    return {
        ventas,
        productos
    };

}


// ==========================================
// OBTENER FECHAS DE UN PERIODO
// ==========================================

function obtenerPeriodo(tipo) {

    const ahora = new Date();

    const inicio = new Date(ahora);

    const fin = new Date(ahora);

    inicio.setHours(0, 0, 0, 0);

    fin.setHours(23, 59, 59, 999);


    if (tipo === 'semanal') {

        const dia = inicio.getDay();

        const diferencia = dia === 0 ? 6 : dia - 1;

        inicio.setDate(inicio.getDate() - diferencia);

    }


    if (tipo === 'mensual') {

        inicio.setDate(1);

    }

    return {
        inicio,
        fin
    };

}


// ==========================================
// GENERAR REPORTE DE VENTAS
// ==========================================

async function generarReporte(tipo) {

    mensajeReportes.textContent = '';

    resumenVentas.innerHTML = '<p>Generando reporte...</p>';

    try {

        const informacion = await obtenerInformacion();

        const periodo = obtenerPeriodo(tipo);

        const ventasFiltradas = informacion.ventas.filter((venta) => {

            const fechaVenta = convertirFecha(venta.fecha);

            return fechaVenta >= periodo.inicio &&
                   fechaVenta <= periodo.fin;

        });


        let totalVendido = 0;

        ventasFiltradas.forEach((venta) => {

            totalVendido += Number(venta.total);

        });


        totalVendido = Number(totalVendido.toFixed(2));

        const cantidadVentas = ventasFiltradas.length;

        const promedioVenta = cantidadVentas > 0
            ? totalVendido / cantidadVentas
            : 0;


        let nombrePeriodo = 'Diario';

        if (tipo === 'semanal') {
            nombrePeriodo = 'Semanal';
        }

        if (tipo === 'mensual') {
            nombrePeriodo = 'Mensual';
        }


        resumenVentas.innerHTML = `

            <h3>Reporte ${nombrePeriodo}</h3>

            <div class="contenedor-resumen">

                <div class="tarjeta-resumen">

                    <h3>Ventas realizadas</h3>

                    <p>${cantidadVentas}</p>

                </div>

                <div class="tarjeta-resumen">

                    <h3>Total vendido</h3>

                    <p>${formatoDinero(totalVendido)}</p>

                </div>

                <div class="tarjeta-resumen">

                    <h3>Promedio por venta</h3>

                    <p>${formatoDinero(promedioVenta)}</p>

                </div>

            </div>

        `;

    } catch (error) {

        console.error('Error al generar el reporte:', error);

        resumenVentas.innerHTML = '<p>No fue posible generar el reporte.</p>';

        mensajeReportes.textContent = error.message;

    }

}


// ==========================================
// CONSULTAR TODOS LOS DETALLES DE VENTAS
// ==========================================

async function obtenerProductosVendidos() {

    const informacion = await obtenerInformacion();

    const acumulado = new Map();

    for (const venta of informacion.ventas) {

        const detalles = await window.aplicacion.consultarDetalleVenta(
            venta.id
        );

        if (!Array.isArray(detalles)) {
            continue;
        }

        for (const detalle of detalles) {

            const nombre = detalle.producto;

            const cantidad = Number(detalle.cantidad);

            const actual = acumulado.get(nombre) || 0;

            acumulado.set(nombre, actual + cantidad);

        }

    }

    return {
        acumulado,
        productos: informacion.productos
    };

}


// ==========================================
// MOSTRAR TABLA DE PRODUCTOS
// ==========================================

function mostrarTablaProductos(contenedor, productos, incluirStock = false) {

    if (productos.length === 0) {

        contenedor.innerHTML = '<p>No hay productos para mostrar.</p>';

        return;

    }

    const tabla = document.createElement('table');

    const encabezado = document.createElement('thead');

    const filaEncabezado = document.createElement('tr');

    const columnas = ['Producto', 'Unidades vendidas'];

    if (incluirStock) {
        columnas.push('Existencias actuales');
    }

    columnas.forEach((columna) => {

        const th = document.createElement('th');

        th.textContent = columna;

        filaEncabezado.appendChild(th);

    });

    encabezado.appendChild(filaEncabezado);

    tabla.appendChild(encabezado);


    const cuerpo = document.createElement('tbody');

    productos.forEach((producto) => {

        const fila = document.createElement('tr');

        const celdaNombre = document.createElement('td');

        const celdaCantidad = document.createElement('td');

        celdaNombre.textContent = producto.nombre;

        celdaCantidad.textContent = producto.cantidad;

        fila.appendChild(celdaNombre);

        fila.appendChild(celdaCantidad);


        if (incluirStock) {

            const celdaStock = document.createElement('td');

            celdaStock.textContent = producto.stock;

            fila.appendChild(celdaStock);

        }

        cuerpo.appendChild(fila);

    });

    tabla.appendChild(cuerpo);

    const contenedorTabla = document.createElement('div');

    contenedorTabla.classList.add('tabla-contenedor');

    contenedorTabla.appendChild(tabla);

    contenedor.innerHTML = '';

    contenedor.appendChild(contenedorTabla);

}


// ==========================================
// PRODUCTOS MÁS VENDIDOS
// ==========================================

async function cargarMasVendidos() {

    resultadoMasVendidos.innerHTML = '<p>Consultando productos...</p>';

    mensajeReportes.textContent = '';

    try {

        const informacion = await obtenerProductosVendidos();

        const productos = [];

        informacion.acumulado.forEach((cantidad, nombre) => {

            productos.push({
                nombre,
                cantidad
            });

        });

        productos.sort((a, b) => b.cantidad - a.cantidad);

        const primeros = productos.slice(0, 10);

        mostrarTablaProductos(
            resultadoMasVendidos,
            primeros
        );

    } catch (error) {

        console.error('Error al consultar productos más vendidos:', error);

        resultadoMasVendidos.innerHTML =
            '<p>No fue posible consultar los productos.</p>';

    }

}


// ==========================================
// PRODUCTOS MENOS VENDIDOS
// ==========================================

async function cargarMenosVendidos() {

    resultadoMenosVendidos.innerHTML = '<p>Consultando productos...</p>';

    mensajeReportes.textContent = '';

    try {

        const informacion = await obtenerProductosVendidos();

        const productos = informacion.productos.map((producto) => {

            return {
                nombre: producto.nombre,
                cantidad: informacion.acumulado.get(producto.nombre) || 0
            };

        });

        productos.sort((a, b) => a.cantidad - b.cantidad);

        const primeros = productos.slice(0, 10);

        mostrarTablaProductos(
            resultadoMenosVendidos,
            primeros
        );

    } catch (error) {

        console.error('Error al consultar productos menos vendidos:', error);

        resultadoMenosVendidos.innerHTML =
            '<p>No fue posible consultar los productos.</p>';

    }

}


// ==========================================
// CONSULTAR ESTADO DEL INVENTARIO
// ==========================================

async function cargarInventario() {

    resultadoInventario.innerHTML = '<p>Consultando inventario...</p>';

    mensajeReportes.textContent = '';

    try {

        const productos = await window.aplicacion.consultarProductos();

        if (!Array.isArray(productos) || productos.length === 0) {

            resultadoInventario.innerHTML =
                '<p>No hay productos registrados.</p>';

            return;

        }

        const productosInventario = productos.map((producto) => {

            return {
                nombre: producto.nombre,
                cantidad: 0,
                stock: producto.stock
            };

        });

        const totalProductos = productos.length;

        const unidadesDisponibles = productos.reduce((total, producto) => {

            return total + Number(producto.stock);

        }, 0);

        const productosAgotados = productos.filter((producto) => {

            return Number(producto.stock) === 0;

        }).length;

        const productosPocos = productos.filter((producto) => {

            return Number(producto.stock) > 0 &&
                   Number(producto.stock) <= 5;

        }).length;


        resultadoInventario.innerHTML = `

            <div class="contenedor-resumen">

                <div class="tarjeta-resumen">

                    <h3>Productos registrados</h3>

                    <p>${totalProductos}</p>

                </div>

                <div class="tarjeta-resumen">

                    <h3>Unidades disponibles</h3>

                    <p>${unidadesDisponibles}</p>

                </div>

                <div class="tarjeta-resumen">

                    <h3>Productos agotados</h3>

                    <p>${productosAgotados}</p>

                </div>

                <div class="tarjeta-resumen">

                    <h3>Productos con 5 unidades o menos</h3>

                    <p>${productosPocos}</p>

                </div>

            </div>

        `;

        mostrarTablaProductos(
            resultadoInventario,
            productosInventario,
            true
        );

    } catch (error) {

        console.error('Error al consultar inventario:', error);

        resultadoInventario.innerHTML =
            '<p>No fue posible consultar el inventario.</p>';

    }

}


// ==========================================
// CONECTAR BOTONES
// ==========================================

botonDiario.addEventListener('click', () => {

    generarReporte('diario');

});

botonSemanal.addEventListener('click', () => {

    generarReporte('semanal');

});

botonMensual.addEventListener('click', () => {

    generarReporte('mensual');

});

botonMasVendidos.addEventListener('click', cargarMasVendidos);

botonMenosVendidos.addEventListener('click', cargarMenosVendidos);

botonInventario.addEventListener('click', cargarInventario);


// ==========================================
// INICIAR MÓDULO
// ==========================================

async function iniciarReportes() {

    const autorizado = await comprobarAdministrador();

    if (!autorizado) {
        return;
    }

    await generarReporte('diario');

}

iniciarReportes();
