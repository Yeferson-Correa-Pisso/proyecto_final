
// ==========================================
// ELEMENTOS DE LA PANTALLA
// ==========================================

const seleccionarProducto = document.getElementById('seleccionarProducto');

const cantidadProducto = document.getElementById('cantidadProducto');

const botonAgregarProducto = document.getElementById('botonAgregarProducto');

const tablaProductosVenta = document.getElementById('tablaProductosVenta');

const totalVenta = document.getElementById('totalVenta');

const botonRegistrarVenta = document.getElementById('botonRegistrarVenta');

const mensajeProductos = document.getElementById('mensajeProductos');

const mensajeVenta = document.getElementById('mensajeVenta');

const informacionUsuario = document.getElementById('informacionUsuario');


// ==========================================
// VARIABLES
// ==========================================

let productosDisponibles = [];

let productosCarrito = [];

let sesionUsuario = null;


// Formato de dinero colombiano

const formatoDinero = new Intl.NumberFormat('es-CO', {

    style: 'currency',

    currency: 'COP',

    maximumFractionDigits: 0

});


// ==========================================
// COMPROBAR SESIÓN
// ==========================================

async function comprobarSesion() {

    try {

        sesionUsuario = await window.aplicacion.obtenerSesion();

        if (!sesionUsuario) {

            window.location.href = 'index.html';

            return false;

        }

        informacionUsuario.textContent =
            'Usuario: ' + sesionUsuario.nombre +
            ' | Rol: ' + sesionUsuario.rol;

        return true;

    } catch (error) {

        console.log('Error al comprobar la sesión:', error);

        mensajeVenta.textContent = 'No se pudo comprobar la sesión.';

        return false;

    }

}


// ==========================================
// CONSULTAR PRODUCTOS
// ==========================================

async function cargarProductos() {

    try {

        productosDisponibles = await window.aplicacion.consultarProductos();

        seleccionarProducto.innerHTML = '';

        const opcionInicial = document.createElement('option');

        opcionInicial.value = '';

        opcionInicial.textContent = 'Selecciona un producto';

        seleccionarProducto.appendChild(opcionInicial);


        productosDisponibles.forEach((producto) => {

            const opcion = document.createElement('option');

            opcion.value = producto.id;

            opcion.textContent =
                producto.nombre +
                ' - ' +
                formatoDinero.format(producto.precio) +
                ' - Stock: ' +
                producto.stock;

            if (producto.stock <= 0) {

                opcion.disabled = true;

            }

            seleccionarProducto.appendChild(opcion);

        });

    } catch (error) {

        console.log('Error al consultar productos:', error);

        mensajeProductos.textContent = 'No se pudieron cargar los productos.';

    }

}


// ==========================================
// AGREGAR PRODUCTO AL CARRITO
// ==========================================

function agregarProducto() {

    mensajeProductos.textContent = '';

    const idProducto = Number(seleccionarProducto.value);

    const cantidad = Number(cantidadProducto.value);


    if (!idProducto) {

        mensajeProductos.textContent = 'Selecciona un producto.';

        return;

    }


    if (!Number.isInteger(cantidad) || cantidad <= 0) {

        mensajeProductos.textContent = 'Ingresa una cantidad válida.';

        return;

    }


    const producto = productosDisponibles.find((elemento) => {

        return elemento.id === idProducto;

    });


    if (!producto) {

        mensajeProductos.textContent = 'El producto seleccionado no existe.';

        return;

    }


    const productoExistente = productosCarrito.find((elemento) => {

        return elemento.producto_id === idProducto;

    });


    let cantidadNueva = cantidad;


    if (productoExistente) {

        cantidadNueva += productoExistente.cantidad;

    }


    if (cantidadNueva > producto.stock) {

        mensajeProductos.textContent =
            'No hay suficientes unidades. Stock disponible: ' +
            producto.stock;

        return;

    }


    if (productoExistente) {

        productoExistente.cantidad = cantidadNueva;

    } else {

        productosCarrito.push({

            producto_id: producto.id,

            nombre: producto.nombre,

            precio: producto.precio,

            cantidad: cantidad

        });

    }


    cantidadProducto.value = 1;

    seleccionarProducto.value = '';

    mostrarProductosVenta();

}


// ==========================================
// MOSTRAR PRODUCTOS DE LA VENTA
// ==========================================

function mostrarProductosVenta() {

    tablaProductosVenta.innerHTML = '';

    let total = 0;


    if (productosCarrito.length === 0) {

        const fila = document.createElement('tr');

        const celda = document.createElement('td');

        celda.colSpan = 5;

        celda.textContent = 'No hay productos agregados.';

        fila.appendChild(celda);

        tablaProductosVenta.appendChild(fila);

    }


    productosCarrito.forEach((producto, indice) => {

        const subtotal = producto.precio * producto.cantidad;

        total += subtotal;


        const fila = document.createElement('tr');


        const celdaNombre = document.createElement('td');

        celdaNombre.textContent = producto.nombre;


        const celdaPrecio = document.createElement('td');

        celdaPrecio.textContent = formatoDinero.format(producto.precio);


        const celdaCantidad = document.createElement('td');

        celdaCantidad.textContent = producto.cantidad;


        const celdaSubtotal = document.createElement('td');

        celdaSubtotal.textContent = formatoDinero.format(subtotal);


        const celdaAccion = document.createElement('td');

        const botonEliminar = document.createElement('button');

        botonEliminar.type = 'button';

        botonEliminar.textContent = 'Quitar';

        botonEliminar.addEventListener('click', () => {

            eliminarProductoVenta(indice);

        });

        celdaAccion.appendChild(botonEliminar);


        fila.appendChild(celdaNombre);

        fila.appendChild(celdaPrecio);

        fila.appendChild(celdaCantidad);

        fila.appendChild(celdaSubtotal);

        fila.appendChild(celdaAccion);


        tablaProductosVenta.appendChild(fila);

    });


    totalVenta.textContent = formatoDinero.format(total);

}


// ==========================================
// ELIMINAR PRODUCTO DE LA VENTA
// ==========================================

function eliminarProductoVenta(indice) {

    productosCarrito.splice(indice, 1);

    mostrarProductosVenta();

}


// ==========================================
// REGISTRAR VENTA
// ==========================================

async function registrarVenta() {

    mensajeVenta.textContent = '';

    if (!sesionUsuario) {

        mensajeVenta.textContent = 'Debes iniciar sesión.';

        return;

    }


    if (productosCarrito.length === 0) {

        mensajeVenta.textContent = 'Agrega productos antes de registrar la venta.';

        return;

    }


    const confirmar = window.confirm(
        '¿Deseas confirmar y registrar esta venta?'
    );

    if (!confirmar) {

        return;

    }


    botonRegistrarVenta.disabled = true;

    botonRegistrarVenta.textContent = 'Registrando...';


    try {

        const productos = productosCarrito.map((producto) => {

            return {

                producto_id: producto.producto_id,

                cantidad: producto.cantidad

            };

        });


        const resultado = await window.aplicacion.registrarVenta(productos);


        if (!resultado.correcto) {

            mensajeVenta.textContent = resultado.mensaje;

            await cargarProductos();

            return;

        }


        mensajeVenta.textContent =
            'Venta #' +
            resultado.ventaId +
            ' registrada correctamente. Total: ' +
            formatoDinero.format(resultado.total);


        productosCarrito = [];

        mostrarProductosVenta();

        await cargarProductos();

    } catch (error) {

        console.log('Error al registrar la venta:', error);

        mensajeVenta.textContent = 'Ocurrió un error al registrar la venta.';

    } finally {

        botonRegistrarVenta.disabled = false;

        botonRegistrarVenta.textContent = 'Registrar venta';

    }

}


// ==========================================
// EVENTOS DE LOS BOTONES
// ==========================================

botonAgregarProducto.addEventListener('click', agregarProducto);

botonRegistrarVenta.addEventListener('click', registrarVenta);


// ==========================================
// INICIAR PANTALLA DE VENTAS
// ==========================================

async function iniciarPantallaVentas() {

    const sesionValida = await comprobarSesion();

    if (!sesionValida) {

        return;

    }

    await cargarProductos();

    mostrarProductosVenta();

}


iniciarPantallaVentas();
