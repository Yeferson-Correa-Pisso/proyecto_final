
const preguntaAsistente = document.getElementById('preguntaAsistente');

const botonConsultarAsistente = document.getElementById('botonConsultarAsistente');

const respuestaAsistente = document.getElementById('respuestaAsistente');


botonConsultarAsistente.addEventListener('click', async () => {

    const pregunta = preguntaAsistente.value.trim();

    if (!pregunta) {

        respuestaAsistente.textContent = 'Escribe una pregunta primero.';

        return;

    }

    botonConsultarAsistente.disabled = true;

    respuestaAsistente.textContent = 'Consultando al asistente...';

    try {

        const resultado = await window.aplicacion.consultarAsistente(pregunta);

        if (!resultado.correcto) {

            respuestaAsistente.textContent = resultado.mensaje;

            return;

        }

        respuestaAsistente.textContent = resultado.respuesta;

    } catch (error) {

        console.error('Error al consultar el asistente:', error);

        respuestaAsistente.textContent = 'No fue posible consultar el asistente.';

    } finally {

        botonConsultarAsistente.disabled = false;

    }

});
