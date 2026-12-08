
const informacionUsuario = document.getElementById('informacionUsuario');

const formularioEntrada = document.getElementById('formularioEntrada');

const seleccionarProducto = document.getElementById('seleccionarProducto');

const cantidadEntrada = document.getElementById('cantidadEntrada');

const botonRegistrarEntrada = document.getElementById('botonRegistrarEntrada');

const botonActualizar = document.getElementById('botonActualizar');

const tablaEntradas = document.getElementById('tablaEntradas');

const mensajeEntrada = document.getElementById('mensajeEntrada');

const mensajeHistorial = document.getElementById('mensajeHistorial');

let productosDisponibles = [];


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
// CARGAR PRODUCTOS
// ==========================================

async function cargarProductos() {

    try {

        productosDisponibles = await window.aplicacion.consultarProductos();

        seleccionarProducto.innerHTML = '';

        const opcionInicial = document.createElement('option');

        opcionInicial.value = '';

        opcionInicial.textContent = 'Selecciona un producto';

        seleccionarProducto.appendChild(opcionInicial);


        if (productosDisponibles.length === 0) {

            const opcionVacia = document.createElement('option');

            opcionVacia.value = '';

            opcionVacia.textContent = 'No hay productos registrados';

            seleccionarProducto.appendChild(opcionVacia);

            return;

        }


        productosDisponibles.forEach((producto) => {

            const opcion = document.createElement('option');

            opcion.value = producto.id;

            opcion.textContent =
                `${producto.nombre} - Código: ${producto.codigo} - Existencias: ${producto.stock}`;

            seleccionarProducto.appendChild(opcion);

        });

    } catch (error) {

        console.error('Error al cargar productos:', error);

        mensajeEntrada.textContent =
            'No fue posible cargar los productos.';

    }

}


// ==========================================
// REGISTRAR ENTRADA DE MERCANCÍA
// ==========================================

async function registrarEntrada(evento) {

    evento.preventDefault();

    mensajeEntrada.textContent = '';


    const productoId = Number(seleccionarProducto.value);

    const cantidad = Number(cantidadEntrada.value);


    if (!Number.isInteger(productoId) || productoId <= 0) {

        mensajeEntrada.textContent = 'Selecciona un producto válido.';

        return;

    }


    if (!Number.isInteger(cantidad) || cantidad <= 0) {

        mensajeEntrada.textContent =
            'Ingresa una cantidad entera mayor que cero.';

        return;

    }


    const productoSeleccionado = productosDisponibles.find((producto) => {

        return Number(producto.id) === productoId;

    });


    if (!productoSeleccionado) {

        mensajeEntrada.textContent = 'No se encontró el producto seleccionado.';

        return;

    }


    const confirmar = window.confirm(
        `¿Deseas registrar ${cantidad} unidades de ${productoSeleccionado.nombre}?`
    );


    if (!confirmar) {

        return;

    }


    botonRegistrarEntrada.disabled = true;

    botonRegistrarEntrada.textContent = 'Registrando...';


    try {

        const resultado = await window.aplicacion.registrarEntradaInventario({

            producto_id: productoId,

            cantidad: cantidad

        });


        if (!resultado.correcto) {

            mensajeEntrada.textContent =
                resultado.mensaje || 'No se pudo registrar la entrada.';

            return;

        }


        mensajeEntrada.textContent =
            `${resultado.mensaje} Existencias anteriores: ${resultado.existenciasAnteriores}. Existencias actuales: ${resultado.existenciasActuales}.`;


        formularioEntrada.reset();


        await cargarProductos();

        await cargarHistorial();

    } catch (error) {

        console.error('Error al registrar entrada:', error);

        mensajeEntrada.textContent =
            'Ocurrió un error al registrar la entrada.';

    } finally {

        botonRegistrarEntrada.disabled = false;

        botonRegistrarEntrada.textContent = 'Registrar entrada';

    }

}


// ==========================================
// CONSULTAR HISTORIAL DE ENTRADAS
// ==========================================

async function cargarHistorial() {

    try {

        mensajeHistorial.textContent = 'Consultando historial...';

        const entradas = await window.aplicacion.consultarEntradasInventario();

        tablaEntradas.innerHTML = '';


        if (!entradas || entradas.length === 0) {

            const fila = document.createElement('tr');

            const celda = document.createElement('td');

            celda.colSpan = 6;

            celda.textContent = 'Todavía no hay entradas registradas.';

            fila.appendChild(celda);

            tablaEntradas.appendChild(fila);

            mensajeHistorial.textContent = '';

            return;

        }


        entradas.forEach((entrada) => {

            const fila = document.createElement('tr');

            const fecha = new Date(
                entrada.fecha.replace(' ', 'T') + 'Z'
            );


            const datos = [

                entrada.id,

                Number.isNaN(fecha.getTime())
                    ? entrada.fecha
                    : fecha.toLocaleString('es-CO'),

                entrada.codigo,

                entrada.producto,

                entrada.cantidad,

                entrada.empleado

            ];


            datos.forEach((dato) => {

                const celda = document.createElement('td');

                celda.textContent = dato;

                fila.appendChild(celda);

            });


            tablaEntradas.appendChild(fila);

        });


        mensajeHistorial.textContent = '';

    } catch (error) {

        console.error('Error al consultar historial:', error);

        mensajeHistorial.textContent =
            'No fue posible consultar el historial de entradas.';

    }

}


// ==========================================
// EVENTOS
// ==========================================

formularioEntrada.addEventListener('submit', registrarEntrada);

botonActualizar.addEventListener('click', cargarHistorial);


// ==========================================
// INICIAR PANTALLA
// ==========================================

async function iniciarEntradasInventario() {

    const autorizado = await comprobarSesion();

    if (!autorizado) {

        return;

    }

    await cargarProductos();

    await cargarHistorial();

}


iniciarEntradasInventario();
