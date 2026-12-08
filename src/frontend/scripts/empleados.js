
const formulario = document.getElementById('formularioEmpleados');

const tablaEmpleados = document.getElementById('tablaEmpleados');

const campoBusqueda = document.getElementById('buscarEmpleado');

const botonBuscar = document.getElementById('botonBuscarEmpleados');


// Guardar el empleado que se está modificando

let empleadoEnEdicion = null;


// ==========================================
// REGISTRAR O MODIFICAR EMPLEADOS
// ==========================================

formulario.addEventListener('submit', async (evento) => {

    evento.preventDefault();


    const empleado = {

        identificacion: document.getElementById('identificacion').value.trim(),

        nombre: document.getElementById('nombreEmpleado').value.trim(),

        telefono: document.getElementById('telefono').value.trim(),

        usuario: document.getElementById('usuario').value.trim(),

        contrasena: document.getElementById('contrasena').value,

        rol: document.getElementById('rol').value

    };


    // Validar los datos

    if (
        empleado.identificacion === '' ||
        empleado.nombre === '' ||
        empleado.usuario === '' ||
        empleado.rol === ''
    ) {

        alert('Por favor, completa los campos obligatorios.');

        return;

    }


    // La contraseña es obligatoria al registrar

    if (
        empleadoEnEdicion === null &&
        empleado.contrasena.length < 6
    ) {

        alert('La contraseña debe tener al menos 6 caracteres.');

        return;

    }


    // Si se escribe una contraseña al modificar,
    // también debe tener al menos 6 caracteres

    if (
        empleado.contrasena !== '' &&
        empleado.contrasena.length < 6
    ) {

        alert('La contraseña debe tener al menos 6 caracteres.');

        return;

    }


    try {

        let resultado;


        // Comprobar si se está modificando

        if (empleadoEnEdicion !== null) {

            resultado = await window.aplicacion.modificarEmpleado({

                id: empleadoEnEdicion.id,

                empleado: empleado

            });

        } else {

            resultado = await window.aplicacion.registrarEmpleado(empleado);

        }


        if (resultado.correcto) {

            if (empleadoEnEdicion !== null) {

                alert('Empleado modificado correctamente.');

            } else {

                alert('Empleado registrado correctamente.');

            }


            empleadoEnEdicion = null;

            formulario.reset();

            formulario.querySelector('button[type="submit"]').textContent =
                'Registrar empleado';


            await cargarEmpleados();

        } else {

            alert(
                'No se pudo guardar el empleado: ' +
                (resultado.mensaje || 'Verifica los datos.')
            );

        }

    } catch (error) {

        console.log('Error al guardar empleado:', error);

        alert('Ocurrió un error al guardar el empleado.');

    }

});


// ==========================================
// CONSULTAR EMPLEADOS
// ==========================================

async function cargarEmpleados() {

    try {

        const empleados = await window.aplicacion.consultarEmpleados();

        mostrarEmpleados(empleados);

    } catch (error) {

        console.log('Error al consultar empleados:', error);

    }

}


// ==========================================
// MOSTRAR EMPLEADOS
// ==========================================

function mostrarEmpleados(empleados) {

    tablaEmpleados.innerHTML = '';


    empleados.forEach((empleado) => {

        const fila = document.createElement('tr');


        const celdaIdentificacion = document.createElement('td');

        celdaIdentificacion.textContent = empleado.identificacion;


        const celdaNombre = document.createElement('td');

        celdaNombre.textContent = empleado.nombre;


        const celdaTelefono = document.createElement('td');

        celdaTelefono.textContent = empleado.telefono || 'No registrado';


        const celdaUsuario = document.createElement('td');

        celdaUsuario.textContent = empleado.usuario;


        const celdaRol = document.createElement('td');

        celdaRol.textContent = empleado.rol;


        const celdaAcciones = document.createElement('td');


        // Botón modificar

        const botonModificar = document.createElement('button');

        botonModificar.type = 'button';

        botonModificar.textContent = 'Modificar';

        botonModificar.addEventListener('click', () => {

            modificarEmpleadoPantalla(empleado);

        });


        // Botón eliminar

        const botonEliminar = document.createElement('button');

        botonEliminar.type = 'button';

        botonEliminar.textContent = 'Eliminar';

        botonEliminar.addEventListener('click', () => {

            eliminarEmpleadoPantalla(empleado.id);

        });


        celdaAcciones.appendChild(botonModificar);

        celdaAcciones.appendChild(botonEliminar);


        fila.appendChild(celdaIdentificacion);

        fila.appendChild(celdaNombre);

        fila.appendChild(celdaTelefono);

        fila.appendChild(celdaUsuario);

        fila.appendChild(celdaRol);

        fila.appendChild(celdaAcciones);


        tablaEmpleados.appendChild(fila);

    });

}


// ==========================================
// BUSCAR EMPLEADOS
// ==========================================

botonBuscar.addEventListener('click', async () => {

    const texto = campoBusqueda.value.trim();

    try {

        if (texto === '') {

            await cargarEmpleados();

            return;

        }


        const empleados = await window.aplicacion.buscarEmpleados(texto);

        mostrarEmpleados(empleados);


        if (empleados.length === 0) {

            alert('No se encontraron empleados.');

        }

    } catch (error) {

        console.log('Error al buscar empleados:', error);

        alert('Ocurrió un error al buscar empleados.');

    }

});


// ==========================================
// MODIFICAR EMPLEADOS
// ==========================================

function modificarEmpleadoPantalla(empleado) {

    empleadoEnEdicion = empleado;


    document.getElementById('identificacion').value =
        empleado.identificacion;


    document.getElementById('nombreEmpleado').value =
        empleado.nombre;


    document.getElementById('telefono').value =
        empleado.telefono || '';


    document.getElementById('usuario').value =
        empleado.usuario;


    document.getElementById('contrasena').value = '';


    document.getElementById('rol').value =
        empleado.rol;


    formulario.querySelector('button[type="submit"]').textContent =
        'Guardar cambios';


    formulario.scrollIntoView({

        behavior: 'smooth',

        block: 'start'

    });

}


// ==========================================
// ELIMINAR EMPLEADOS
// ==========================================

async function eliminarEmpleadoPantalla(id) {

    const confirmar = confirm(
        '¿Estás seguro de que deseas eliminar este empleado?'
    );


    if (!confirmar) {

        return;

    }


    try {

        const resultado = await window.aplicacion.eliminarEmpleado(id);


        if (resultado.correcto) {

            alert('Empleado eliminado correctamente.');

            await cargarEmpleados();

        } else {

            alert('No se pudo eliminar el empleado.');

        }

    } catch (error) {

        console.log('Error al eliminar empleado:', error);

        alert('Ocurrió un error al eliminar el empleado.');

    }

}


// ==========================================
// CARGAR EMPLEADOS AL INICIAR
// ==========================================

cargarEmpleados();
