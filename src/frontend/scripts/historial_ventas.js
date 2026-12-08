
// ==========================================
// ELEMENTOS DE LA PÁGINA
// ==========================================

const informacionUsuario = document.getElementById('informacionUsuario');

const tablaVentas = document.getElementById('tablaVentas');

const mensajeVentas = document.getElementById('mensajeVentas');

const seccionDetalles = document.getElementById('seccionDetalles');

const numeroVenta = document.getElementById('numeroVenta');

const tablaDetalles = document.getElementById('tablaDetalles');

const totalDetalle = document.getElementById('totalDetalle');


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
// FORMATO DE FECHA
// ==========================================

function formatoFecha(fecha) {

    if (!fecha) {
        return 'Fecha no disponible';
    }

    const fechaConvertida = new Date(
        fecha.replace(' ', 'T') + 'Z'
    );

    if (Number.isNaN(fechaConvertida.getTime())) {
        return fecha;
    }

    return fechaConvertida.toLocaleString('es-CO');

}


// ==========================================
// COMPROBAR SESIÓN Y PERMISOS
// ==========================================

async function comprobarAdministrador() {

    try {

        const sesion = await window.aplicacion.obtenerSesion();

        if (!sesion) {

            window.location.href = 'index.html';

            return false;

        }

        if (sesion.rol !== 'Administrador') {

            alert('No tienes permisos para consultar el historial de ventas.');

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
// CONSULTAR HISTORIAL DE VENTAS
// ==========================================

async function cargarVentas() {

    tablaVentas.innerHTML = `
        <tr>
            <td colspan="5">Cargando ventas...</td>
        </tr>
    `;

    mensajeVentas.textContent = '';

    seccionDetalles.hidden = true;

    try {

        const ventas = await window.aplicacion.consultarVentas();

        tablaVentas.innerHTML = '';

        if (!Array.isArray(ventas) || ventas.length === 0) {

            tablaVentas.innerHTML = `
                <tr>
                    <td colspan="5">Todavía no hay ventas registradas.</td>
                </tr>
            `;

            return;

        }

        ventas.forEach((venta) => {

            const fila = document.createElement('tr');

            const celdaNumero = document.createElement('td');

            const celdaFecha = document.createElement('td');

            const celdaEmpleado = document.createElement('td');

            const celdaTotal = document.createElement('td');

            const celdaAccion = document.createElement('td');

            celdaNumero.textContent = venta.id;

            celdaFecha.textContent = formatoFecha(venta.fecha);

            celdaEmpleado.textContent = venta.empleado;

            celdaTotal.textContent = formatoDinero(venta.total);

            const botonDetalles = document.createElement('button');

            botonDetalles.textContent = 'Ver detalles';

            botonDetalles.classList.add('boton-detalles');

            botonDetalles.addEventListener('click', () => {

                cargarDetalles(venta.id);

            });

            celdaAccion.appendChild(botonDetalles);

            fila.appendChild(celdaNumero);

            fila.appendChild(celdaFecha);

            fila.appendChild(celdaEmpleado);

            fila.appendChild(celdaTotal);

            fila.appendChild(celdaAccion);

            tablaVentas.appendChild(fila);

        });

    } catch (error) {

        console.error('Error al cargar las ventas:', error);

        tablaVentas.innerHTML = `
            <tr>
                <td colspan="5">No fue posible cargar las ventas.</td>
            </tr>
        `;

        mensajeVentas.textContent =
            'Ocurrió un error al consultar el historial.';

    }

}


// ==========================================
// CONSULTAR DETALLES DE UNA VENTA
// ==========================================

async function cargarDetalles(ventaId) {

    tablaDetalles.innerHTML = `
        <tr>
            <td colspan="4">Cargando detalles...</td>
        </tr>
    `;

    totalDetalle.textContent = '';

    numeroVenta.textContent = `Número de venta: ${ventaId}`;

    seccionDetalles.hidden = false;

    try {

        const detalles = await window.aplicacion.consultarDetalleVenta(
            ventaId
        );

        tablaDetalles.innerHTML = '';

        if (!Array.isArray(detalles) || detalles.length === 0) {

            tablaDetalles.innerHTML = `
                <tr>
                    <td colspan="4">Esta venta no tiene detalles registrados.</td>
                </tr>
            `;

            return;

        }

        let totalCalculado = 0;

        detalles.forEach((detalle) => {

            const fila = document.createElement('tr');

            const celdaProducto = document.createElement('td');

            const celdaCantidad = document.createElement('td');

            const celdaPrecio = document.createElement('td');

            const celdaSubtotal = document.createElement('td');

            celdaProducto.textContent = detalle.producto;

            celdaCantidad.textContent = detalle.cantidad;

            celdaPrecio.textContent = formatoDinero(
                detalle.precio_unitario
            );

            celdaSubtotal.textContent = formatoDinero(
                detalle.subtotal
            );

            totalCalculado += Number(detalle.subtotal);

            fila.appendChild(celdaProducto);

            fila.appendChild(celdaCantidad);

            fila.appendChild(celdaPrecio);

            fila.appendChild(celdaSubtotal);

            tablaDetalles.appendChild(fila);

        });

        totalDetalle.textContent =
            `Total de la venta: ${formatoDinero(totalCalculado)}`;

        seccionDetalles.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

    } catch (error) {

        console.error('Error al consultar los detalles:', error);

        tablaDetalles.innerHTML = `
            <tr>
                <td colspan="4">No fue posible consultar los detalles.</td>
            </tr>
        `;

    }

}


// ==========================================
// INICIAR EL MÓDULO
// ==========================================

async function iniciarHistorial() {

    const autorizado = await comprobarAdministrador();

    if (!autorizado) {
        return;
    }

    await cargarVentas();

}


// ==========================================
// EJECUTAR
// ==========================================

iniciarHistorial();
