
const tablaInventario = document.getElementById('tablaInventario');

const buscarProducto = document.getElementById('buscarProducto');

const botonBuscar = document.getElementById('botonBuscar');

const botonActualizar = document.getElementById('botonActualizar');

const mensajeInventario = document.getElementById('mensajeInventario');

const informacionUsuario = document.getElementById('informacionUsuario');

const totalProductos = document.getElementById('totalProductos');

const totalUnidades = document.getElementById('totalUnidades');

const productosBajos = document.getElementById('productosBajos');

const productosAgotados = document.getElementById('productosAgotados');

let productosInventario = [];

const LIMITE_EXISTENCIAS_BAJAS = 5;

const formatoMoneda = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
});


// ==========================================
// COMPROBAR SESIÓN
// ==========================================

async function comprobarSesion() {

    const sesion = await window.aplicacion.obtenerSesion();

    if (!sesion) {

        window.location.href = 'index.html';

        return false;

    }

    informacionUsuario.textContent =
        `Usuario: ${sesion.nombre} | Rol: ${sesion.rol}`;

    return true;

}


// ==========================================
// CONSULTAR PRODUCTOS
// ==========================================

async function cargarInventario() {

    try {

        mensajeInventario.textContent = 'Consultando inventario...';

        productosInventario = await window.aplicacion.consultarProductos();

        mostrarResumen();

        mostrarProductos(productosInventario);

        mensajeInventario.textContent = '';

    } catch (error) {

        console.error('Error al consultar inventario:', error);

        mensajeInventario.textContent =
            'No fue posible consultar el inventario.';

    }

}


// ==========================================
// MOSTRAR RESUMEN DEL INVENTARIO
// ==========================================

function mostrarResumen() {

    const cantidadProductos = productosInventario.length;

    const unidades = productosInventario.reduce((total, producto) => {
        return total + Number(producto.stock);
    }, 0);

    const bajos = productosInventario.filter((producto) => {
        return Number(producto.stock) > 0 &&
            Number(producto.stock) <= LIMITE_EXISTENCIAS_BAJAS;
    });

    const agotados = productosInventario.filter((producto) => {
        return Number(producto.stock) === 0;
    });

    totalProductos.textContent = cantidadProductos;

    totalUnidades.textContent = unidades;

    productosBajos.textContent = bajos.length;

    productosAgotados.textContent = agotados.length;

}


// ==========================================
// MOSTRAR PRODUCTOS EN LA TABLA
// ==========================================

function mostrarProductos(listaProductos) {

    tablaInventario.innerHTML = '';

    if (listaProductos.length === 0) {

        tablaInventario.innerHTML = `
            <tr>
                <td colspan="6">No se encontraron productos.</td>
            </tr>
        `;

        return;

    }

    listaProductos.forEach((producto) => {

        const fila = document.createElement('tr');

        let estado = 'Disponible';

        let claseEstado = 'estado-normal';

        if (Number(producto.stock) === 0) {

            estado = 'Agotado';

            claseEstado = 'estado-agotado';

        } else if (Number(producto.stock) <= LIMITE_EXISTENCIAS_BAJAS) {

            estado = 'Existencias bajas';

            claseEstado = 'estado-bajo';

        }

        fila.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td>${formatoMoneda.format(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td class="${claseEstado}">${estado}</td>
        `;

        fila.children[0].textContent = producto.codigo;

        fila.children[1].textContent = producto.nombre;

        fila.children[2].textContent = producto.categoria;

        tablaInventario.appendChild(fila);

    });

}


// ==========================================
// BUSCAR PRODUCTOS
// ==========================================

function buscarEnInventario() {

    const texto = buscarProducto.value.trim().toLowerCase();

    if (texto === '') {

        mostrarProductos(productosInventario);

        return;

    }

    const resultados = productosInventario.filter((producto) => {

        return producto.nombre.toLowerCase().includes(texto) ||
            producto.codigo.toLowerCase().includes(texto);

    });

    mostrarProductos(resultados);

}


// ==========================================
// EVENTOS DE LOS BOTONES
// ==========================================

botonBuscar.addEventListener('click', buscarEnInventario);

buscarProducto.addEventListener('input', buscarEnInventario);

botonActualizar.addEventListener('click', cargarInventario);


// ==========================================
// INICIAR INVENTARIO
// ==========================================

async function iniciarInventario() {

    const autorizado = await comprobarSesion();

    if (!autorizado) {

        return;

    }

    await cargarInventario();

}

iniciarInventario();
