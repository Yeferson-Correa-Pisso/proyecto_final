
const URL_OLLAMA = 'http://localhost:11434/api/generate';

const MODELO_IA = 'qwen2.5:0.5b';

async function consultarOllama(pregunta) {

    if (!pregunta || typeof pregunta !== 'string') {
        throw new Error('Debes escribir una pregunta.');
    }

    const instrucciones = `
Eres el asistente virtual de un negocio de celulares.

Tu trabajo es ayudar al usuario a entender y utilizar
el sistema de gestión del negocio.

INSTRUCCIONES OBLIGATORIAS:

1. Responde exclusivamente en español.
2. Utiliza palabras sencillas.
3. Contesta directamente la pregunta.
4. No saludes si el usuario no te saluda.
5. No inventes información.
6. No repitas frases.
7. No escribas ejemplos que no te hayan solicitado.
8. Responde en máximo 3 oraciones.
9. Si no conoces la respuesta, dilo claramente.

PREGUNTA:
${pregunta}

RESPUESTA EN ESPAÑOL:
`;

    try {

        const respuesta = await fetch(URL_OLLAMA, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                model: MODELO_IA,
                prompt: instrucciones,
                stream: false,

                options: {
                    temperature: 0.1,
                    num_ctx: 1024,
                    num_predict: 90,
                    repeat_penalty: 1.3,
                    repeat_last_n: 64,
                    top_k: 20,
                    top_p: 0.7
                }
            }),

            signal: AbortSignal.timeout(120000)
        });

        if (!respuesta.ok) {
            throw new Error(
                `Ollama respondió con el error ${respuesta.status}.`
            );
        }

        const datos = await respuesta.json();

        if (!datos.response) {
            throw new Error('La IA no devolvió una respuesta.');
        }

        return datos.response.trim();

    } catch (error) {

        if (error.name === 'TimeoutError') {
            throw new Error('La IA tardó demasiado en responder.');
        }

        if (error.name === 'TypeError') {
            throw new Error(
                'No se pudo conectar con Ollama. Comprueba que esté iniciado.'
            );
        }

        throw error;
    }
}

module.exports = {
    consultarOllama
};
