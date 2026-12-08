
// ==========================================
// ELEMENTOS DE LA PÁGINA
// ==========================================

const informacionUsuario = document.getElementById('informacionUsuario');

const totalIngresos = document.getElementById('totalIngresos');

const totalGastos = document.getElementById('totalGastos');

const balanceGeneral = document.getElementById('balanceGeneral');

const formularioGasto = document.getElementById('formularioGasto');

const concepto = document.getElementById('concepto');

const valor = document.getElementById('valor');

const mensajeGasto = document.getElementById('mensajeGasto');

const tablaIngresos = document.getElementById('tablaIngresos');

const tablaGastos = document.getElementById('tablaGastos');

const mensajeIngresos = document.getElementById('mensajeIngresos');

const mensajeGastos = document.getElementById('mensajeGastos');

const botonActualizar = document.getElementById('botonActualizar');


// ==========================================
// FORMATO DE DINERO
// ==========================================

function formatoDinero(cantidad) {

    return Number(cantidad).toLocaleString('es-CO', {

        style: 'currency',

        currency: 'COP',

        minimumFractionDigits: 0,

        maximumFractionDigits: 2

    });

}


// ==========================================
// FORMATO DE FECHA
// ==========================================

function formatoFecha(fecha) {

    if (!fecha) {
        return 'Sin fecha';
    }

    const fechaConvertida = new Date(fecha.replace(' ', 'T') + 'Z');

    if (Number.isNaN(fechaConvertida.getTime())) {
        return fecha;
    }

    return fechaConvertida.toLocaleString('es-CO');

}


// ==========================================
// CONSULTAR INGRESOS
// ==========================================

async function cargarIngresos() {

    tablaIngresos.innerHTML = '';

    mensajeIngresos.textContent = '';

    const ventas = await window.aplicacion.consultarVentas();

    let sumaIngresos = 0;

    if (!Array.isArray(ventas) || ventas.length === 0) {

        mensajeIngresos.textContent = 'Todavía no hay ventas registradas.';

    } else {

        ventas.forEach((venta) => {

            sumaIngresos += Number(venta.total);

            const fila = document.createElement('tr');

            const celdaId = document.createElement('td');

            const celdaFecha = document.createElement('td');

            const celdaEmpleado = document.createElement('td');

            const celdaTotal = document.createElement('td');

            celdaId.textContent = venta.id;

            celdaFecha.textContent = formatoFecha(venta.fecha);

            celdaEmpleado.textContent = venta.empleado;

            celdaTotal.textContent = formatoDinero(venta.total);

            fila.appendChild(celdaId);

            fila.appendChild(celdaFecha);

            fila.appendChild(celdaEmpleado);

            fila.appendChild(celdaTotal);

            tablaIngresos.appendChild(fila);

        });

    }

    totalIngresos.textContent = formatoDinero(sumaIngresos);

    return sumaIngresos;

}


// ==========================================
// CONSULTAR GASTOS
// ==========================================

async function cargarGastos() {

    tablaGastos.innerHTML = '';

    mensajeGastos.textContent = '';

    const gastos = await window.aplicacion.consultarGastos();

    let sumaGastos = 0;

    if (!Array.isArray(gastos) || gastos.length === 0) {

        mensajeGastos.textContent = 'Todavía no hay gastos registrados.';

    } else {

        gastos.forEach((gasto) => {

            sumaGastos += Number(gasto.valor);

            const fila = document.createElement('tr');

            const celdaConcepto = document.createElement('td');

            const celdaFecha = document.createElement('td');

            const celdaEmpleado = document.createElement('td');

            const celdaValor = document.createElement('td');

            celdaConcepto.textContent = gasto.concepto;

            celdaFecha.textContent = formatoFecha(gasto.fecha);

            celdaEmpleado.textContent = gasto.empleado;

            celdaValor.textContent = formatoDinero(gasto.valor);

            fila.appendChild(celdaConcepto);

            fila.appendChild(celdaFecha);

            fila.appendChild(celdaEmpleado);

            fila.appendChild(celdaValor);

            tablaGastos.appendChild(fila);

        });

    }

    totalGastos.textContent = formatoDinero(sumaGastos);

    return sumaGastos;

}


// ==========================================
// CALCULAR BALANCE GENERAL
// ==========================================

async function actualizarFinanzas() {

    try {

        const ingresos = await cargarIngresos();

        const gastos = await cargarGastos();

        const balance = ingresos - gastos;

        balanceGeneral.textContent = formatoDinero(balance);

        if (balance < 0) {

            balanceGeneral.style.color = '#dc2626';

        } else {

            balanceGeneral.style.color = '#15803d';

        }

    } catch (error) {

        console.error('Error al actualizar finanzas:', error);

        mensajeIngresos.textContent =
            'No fue posible consultar los ingresos.';

        mensajeGastos.textContent =
            'No fue posible consultar los gastos.';

    }

}


// ==========================================
// REGISTRAR UN GASTO
// ==========================================

formularioGasto.addEventListener('submit', async (evento) => {

    evento.preventDefault();

    mensajeGasto.textContent = '';

    const datos = {

        concepto: concepto.value,

        valor: Number(valor.value)

    };

    try {

        const resultado = await window.aplicacion.registrarGasto(datos);

        if (!resultado.correcto) {

            mensajeGasto.textContent = resultado.mensaje;

            mensajeGasto.style.color = '#dc2626';

            return;

        }

        mensajeGasto.textContent = resultado.mensaje;

        mensajeGasto.style.color = '#15803d';

        formularioGasto.reset();

        await actualizarFinanzas();

    } catch (error) {

        console.error('Error al registrar gasto:', error);

        mensajeGasto.textContent =
            'No fue posible registrar el gasto.';

        mensajeGasto.style.color = '#dc2626';

    }

});


// ==========================================
// BOTÓN ACTUALIZAR
// ==========================================

botonActualizar.addEventListener('click', async () => {

    await actualizarFinanzas();

});


// ==========================================
// COMPROBAR USUARIO
// ==========================================

async function iniciarModuloFinanzas() {

    try {

        const sesion = await window.aplicacion.obtenerSesion();

        if (!sesion) {

            alert('Debes iniciar sesión.');

            window.location.href = 'login.html';

            return;

        }

        if (sesion.rol !== 'Administrador') {

            alert('No tienes permiso para acceder a las finanzas.');

            window.location.href = 'index.html';

            return;

        }

        informacionUsuario.textContent =
            `Administrador: ${sesion.nombre}`;

        await actualizarFinanzas();

    } catch (error) {

        console.error('Error al iniciar el módulo financiero:', error);

        alert('No fue posible cargar el módulo financiero.');

    }

}


// ==========================================
// INICIAR MÓDULO
// ==========================================

iniciarModuloFinanzas();
