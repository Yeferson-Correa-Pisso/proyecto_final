
function registrarGasto(baseDatos, empleadoId, datos) {

    if (!Number.isInteger(Number(empleadoId)) || Number(empleadoId) <= 0) {
        throw new Error('El empleado no es válido.');
    }

    if (!datos || typeof datos.concepto !== 'string' || !datos.concepto.trim()) {
        throw new Error('Debes escribir el concepto del gasto.');
    }

    const concepto = datos.concepto.trim();
    const valor = Number(datos.valor);

    if (concepto.length > 150) {
        throw new Error('El concepto no puede superar los 150 caracteres.');
    }

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error('El valor del gasto debe ser mayor que cero.');
    }

    const empleado = baseDatos.prepare(`
        SELECT id
        FROM empleados
        WHERE id = ?
    `).get(Number(empleadoId));

    if (!empleado) {
        throw new Error('El empleado no existe.');
    }

    const resultado = baseDatos.prepare(`
        INSERT INTO gastos (
            concepto,
            valor,
            empleado_id
        )
        VALUES (?, ?, ?)
    `).run(
        concepto,
        Number(valor.toFixed(2)),
        Number(empleadoId)
    );

    return {
        correcto: true,
        id: Number(resultado.lastInsertRowid),
        mensaje: 'Gasto registrado correctamente.'
    };

}


// ==========================================
// CONSULTAR GASTOS
// ==========================================

function consultarGastos(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT
            gastos.id,
            gastos.concepto,
            gastos.valor,
            gastos.fecha,
            empleados.nombre AS empleado
        FROM gastos
        INNER JOIN empleados
            ON gastos.empleado_id = empleados.id
        ORDER BY gastos.id DESC
    `);

    return consulta.all();

}


// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    registrarGasto,
    consultarGastos
};
