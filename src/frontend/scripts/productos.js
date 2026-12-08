
const formulario = document.getElementById('formularioProductos');
const tablaProductos = document.getElementById('tablaProductos');
const campoBusqueda = document.getElementById('buscarProducto');
const botonBuscar = document.getElementById('botonBuscar');

// Guardar el producto que se está modificando
let productoEnEdicion = null;


// Registrar o modificar un producto

formulario.addEventListener('submit', async (evento) => {

    evento.preventDefault();

    const producto = {

        codigo: document.getElementById('codigo').value.trim(),

        nombre: document.getElementById('nombre').value.trim(),

        categoria: document.getElementById('categoria').value,

        precio: Number(document.getElementById('precio').value),

        stock: Number(document.getElementById('stock').value)

    };


    if (
        producto.codigo === '' ||
        producto.nombre === '' ||
        producto.categoria === '' ||
        !Number.isFinite(producto.precio) ||
        producto.precio < 0 ||
        !Number.isInteger(producto.stock) ||
        producto.stock < 0
    ) {

        alert('Por favor, revisa los datos del producto.');

        return;

    }


    try {

        let resultado;

        // Comprobar si estamos registrando o modificando

        if (productoEnEdicion !== null) {

            resultado = await window.aplicacion.modificarProducto({

                id: productoEnEdicion.id,

                producto: producto

            });

        } else {

            resultado = await window.aplicacion.registrarProducto(producto);

        }


        if (resultado.correcto) {

            if (productoEnEdicion !== null) {

                alert('Producto modificado correctamente.');

            } else {

                alert('Producto registrado correctamente.');

            }

            productoEnEdicion = null;

            formulario.reset();

            formulario.querySelector('button[type="submit"]').textContent =
                'Registrar producto';

            await cargarProductos();

        } else {

            alert(
                'No se pudo guardar el producto: ' +
                (resultado.mensaje || 'Verifica los datos.')
            );

        }

    } catch (error) {

        console.log('Error al guardar producto:', error);

        alert('Ocurrió un error al guardar el producto.');

    }

});


// Consultar los productos guardados

async function cargarProductos() {

    try {

        const productos = await window.aplicacion.consultarProductos();

        mostrarProductos(productos);

    } catch (error) {

        console.log('Error al consultar productos:', error);

    }

}


// Mostrar los productos en la tabla

function mostrarProductos(productos) {

    tablaProductos.innerHTML = '';

    productos.forEach((producto) => {

        const fila = document.createElement('tr');


        const celdaCodigo = document.createElement('td');
        celdaCodigo.textContent = producto.codigo;


        const celdaNombre = document.createElement('td');
        celdaNombre.textContent = producto.nombre;


        const celdaCategoria = document.createElement('td');
        celdaCategoria.textContent = producto.categoria;


        const celdaPrecio = document.createElement('td');
        celdaPrecio.textContent = producto.precio;


        const celdaStock = document.createElement('td');
        celdaStock.textContent = producto.stock;


        const celdaAcciones = document.createElement('td');


        // Botón modificar

        const botonModificar = document.createElement('button');

        botonModificar.type = 'button';

        botonModificar.textContent = 'Modificar';

        botonModificar.addEventListener('click', () => {

            modificarProductoPantalla(producto);

        });


        // Botón eliminar

        const botonEliminar = document.createElement('button');

        botonEliminar.type = 'button';

        botonEliminar.textContent = 'Eliminar';

        botonEliminar.addEventListener('click', () => {

            eliminarProductoPantalla(producto.id);

        });


        celdaAcciones.appendChild(botonModificar);

        celdaAcciones.appendChild(botonEliminar);


        fila.appendChild(celdaCodigo);

        fila.appendChild(celdaNombre);

        fila.appendChild(celdaCategoria);

        fila.appendChild(celdaPrecio);

        fila.appendChild(celdaStock);

        fila.appendChild(celdaAcciones);


        tablaProductos.appendChild(fila);

    });

}


// Buscar productos

botonBuscar.addEventListener('click', async () => {

    console.log('1. Se presionó el botón Buscar');

    const texto = campoBusqueda.value.trim();

    console.log('2. Texto ingresado:', texto);

    try {

        if (texto === '') {

            console.log('3. Campo vacío. Consultando todos los productos.');

            await cargarProductos();

            return;

        }

        console.log('3. Enviando búsqueda al backend...');

        const productos = await window.aplicacion.buscarProductos(texto);

        console.log('4. Respuesta del backend:', productos);

        mostrarProductos(productos);

        console.log('5. Tabla actualizada.');

        if (productos.length === 0) {

            alert('No se encontraron productos.');

        }

    } catch (error) {

        console.log('Error al buscar productos:', error);

        alert('Ocurrió un error al realizar la búsqueda.');

    }

});


// Modificar un producto desde el formulario

function modificarProductoPantalla(producto) {

    productoEnEdicion = producto;

    document.getElementById('codigo').value = producto.codigo;

    document.getElementById('nombre').value = producto.nombre;

    document.getElementById('categoria').value = producto.categoria;

    document.getElementById('precio').value = producto.precio;

    document.getElementById('stock').value = producto.stock;


    formulario.querySelector('button[type="submit"]').textContent =
        'Guardar cambios';


    formulario.scrollIntoView({

        behavior: 'smooth',

        block: 'start'

    });

}


// Eliminar un producto desde la pantalla

async function eliminarProductoPantalla(id) {

    const confirmar = confirm(
        '¿Estás seguro de que deseas eliminar este producto?'
    );

    if (!confirmar) {

        return;

    }

    try {

        const resultado = await window.aplicacion.eliminarProducto(id);

        if (resultado.correcto) {

            alert('Producto eliminado correctamente.');

            await cargarProductos();

        } else {

            alert('No se pudo eliminar el producto.');

        }

    } catch (error) {

        console.log('Error al eliminar producto:', error);

        alert('Ocurrió un error al eliminar el producto.');

    }

}


// Cargar productos al iniciar

cargarProductos();
