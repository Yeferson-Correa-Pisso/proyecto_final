const formulario = document.getElementById('formularioProductos');
const tablaProductos = document.getElementById('tablaProductos');
const campoBusqueda = document.getElementById('buscarProducto');
const botonBuscar = document.getElementById('botonBuscar');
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
        producto.precio < 0 ||
        producto.stock < 0
    ) {

        alert('Por favor, revisa los datos del producto.');

        return;

    }


    const resultado = await window.aplicacion.registrarProducto(producto);


    if (resultado.correcto) {

        alert('Producto registrado correctamente.');

        formulario.reset();

        cargarProductos();

    } else {

        alert('No se pudo registrar el producto: ' + resultado.mensaje);

    }

});


// Consultar los productos guardados

async function cargarProductos() {

    const productos = await window.aplicacion.consultarProductos();

    mostrarProductos(productos);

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
        celdaAcciones.textContent = '';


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

    const texto = campoBusqueda.value.trim();

    if (texto === '') {

        cargarProductos();

        return;

    }

    const productos = await window.aplicacion.buscarProductos(texto);

    mostrarProductos(productos);

});

cargarProductos();
