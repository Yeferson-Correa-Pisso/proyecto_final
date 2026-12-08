
const pantallaAcceso = document.getElementById('pantallaAcceso');

const formularioInicioSesion = document.getElementById('formularioInicioSesion');

const formularioPrimerAdministrador = document.getElementById('formularioPrimerAdministrador');

const panelPrincipal = document.getElementById('panelPrincipal');

const formularioLogin = document.getElementById('formularioLogin');

const formularioAdministrador = document.getElementById('formularioAdministrador');

const mensajeLogin = document.getElementById('mensajeLogin');

const mensajeAdministrador = document.getElementById('mensajeAdministrador');

const informacionUsuario = document.getElementById('informacionUsuario');

const botonCerrarSesion = document.getElementById('botonCerrarSesion');


// ==========================================
// COMPROBAR USUARIOS REGISTRADOS
// ==========================================

async function comprobarUsuarios() {

    try {

        const totalEmpleados = await window.aplicacion.contarEmpleados();

        if (totalEmpleados === 0) {

            formularioInicioSesion.classList.add('oculto');

            formularioPrimerAdministrador.classList.remove('oculto');

        } else {

            formularioPrimerAdministrador.classList.add('oculto');

            formularioInicioSesion.classList.remove('oculto');

        }

    } catch (error) {

        console.log('Error al comprobar empleados:', error);

        alert('No se pudo comprobar la información de los usuarios.');

    }

}


// ==========================================
// CREAR PRIMER ADMINISTRADOR
// ==========================================

formularioAdministrador.addEventListener('submit', async (evento) => {

    evento.preventDefault();

    mensajeAdministrador.textContent = '';

    const empleado = {

        identificacion: document.getElementById('identificacionAdmin').value.trim(),

        nombre: document.getElementById('nombreAdmin').value.trim(),

        telefono: document.getElementById('telefonoAdmin').value.trim(),

        usuario: document.getElementById('usuarioAdmin').value.trim(),

        contrasena: document.getElementById('contrasenaAdmin').value

    };


    if (
        empleado.identificacion === '' ||
        empleado.nombre === '' ||
        empleado.usuario === ''
    ) {

        mensajeAdministrador.textContent = 'Completa los campos obligatorios.';

        return;

    }


    if (empleado.contrasena.length < 6) {

        mensajeAdministrador.textContent = 'La contraseña debe tener mínimo 6 caracteres.';

        return;

    }


    try {

        const resultado = await window.aplicacion.crearAdministradorInicial(empleado);

        if (!resultado.correcto) {

            mensajeAdministrador.textContent = resultado.mensaje;

            return;

        }

        alert('Administrador creado correctamente. Ahora puedes iniciar sesión.');

        formularioAdministrador.reset();

        formularioPrimerAdministrador.classList.add('oculto');

        formularioInicioSesion.classList.remove('oculto');

        document.getElementById('usuarioLogin').value = empleado.usuario;

        document.getElementById('contrasenaLogin').focus();

    } catch (error) {

        console.log('Error al crear administrador:', error);

        mensajeAdministrador.textContent = 'No se pudo crear el administrador.';

    }

});


// ==========================================
// INICIAR SESIÓN
// ==========================================

formularioLogin.addEventListener('submit', async (evento) => {

    evento.preventDefault();

    mensajeLogin.textContent = '';

    const datos = {

        usuario: document.getElementById('usuarioLogin').value.trim(),

        contrasena: document.getElementById('contrasenaLogin').value

    };


    try {

        const resultado = await window.aplicacion.iniciarSesion(datos);

        if (!resultado.correcto) {

            mensajeLogin.textContent = resultado.mensaje;

            return;

        }

        mostrarPanelPrincipal(resultado.empleado);

        formularioLogin.reset();

    } catch (error) {

        console.log('Error al iniciar sesión:', error);

        mensajeLogin.textContent = 'No se pudo iniciar sesión.';

    }

});


// ==========================================
// MOSTRAR MÓDULOS SEGÚN EL ROL
// ==========================================

function aplicarPermisos(empleado) {

    const esAdministrador = empleado.rol === 'Administrador';


    // Módulos exclusivos del administrador

    document.getElementById('enlaceEmpleados').classList.toggle('oculto', !esAdministrador);

    document.getElementById('enlaceReportes').classList.toggle('oculto', !esAdministrador);

    document.getElementById('enlaceFinanzas').classList.toggle('oculto', !esAdministrador);

    document.getElementById('enlaceHistorialVentas').classList.toggle('oculto', !esAdministrador);


    // Módulos disponibles para ambos roles

    document.getElementById('enlaceProductos').classList.remove('oculto');

    document.getElementById('enlaceVentas').classList.remove('oculto');

    document.getElementById('enlaceInventario').classList.remove('oculto');

    document.getElementById('enlaceEntradasInventario').classList.remove('oculto');

}


// ==========================================
// MOSTRAR PANEL PRINCIPAL
// ==========================================

function mostrarPanelPrincipal(empleado) {

    pantallaAcceso.classList.add('oculto');

    panelPrincipal.classList.remove('oculto');

    informacionUsuario.textContent =
        'Usuario: ' + empleado.nombre + ' | Rol: ' + empleado.rol;

    aplicarPermisos(empleado);

}


// ==========================================
// CERRAR SESIÓN
// ==========================================

botonCerrarSesion.addEventListener('click', async () => {

    try {

        await window.aplicacion.cerrarSesion();

        panelPrincipal.classList.add('oculto');

        pantallaAcceso.classList.remove('oculto');

        formularioLogin.reset();

        mensajeLogin.textContent = '';

        await comprobarUsuarios();

    } catch (error) {

        console.log('Error al cerrar sesión:', error);

        alert('No se pudo cerrar la sesión.');

    }

});


// ==========================================
// INICIAR COMPROBACIÓN
// ==========================================

comprobarUsuarios();
