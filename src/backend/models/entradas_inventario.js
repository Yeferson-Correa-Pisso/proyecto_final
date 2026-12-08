function registrarEntradaInventario(baseDatos, empleadoId, productoId, cantidad) {
    const idEmpleado = Number(empleadoId);
    const idProducto = Number(productoId);
    const unidades = Number(cantidad);

    if (!Number.isSafeInteger(idEmpleado) || idEmpleado <= 0) {
        throw new Error('El empleado no es válido.');
    }

    if (!Number.isSafeInteger(idProducto) || idProducto <= 0) {
        throw new Error('El producto seleccionado no es válido.');
    }

    if (!Number.isSafeInteger(unidades) || unidades <= 0) {
        throw new Error('La cantidad debe ser un entero mayor que cero.');
    }

    baseDatos.exec('BEGIN TRANSACTION');

    try {
        const empleado = baseDatos.prepare(`
            SELECT id
            FROM empleados
            WHERE id = ?
        `).get(idEmpleado);

        if (!empleado) {
            throw new Error('El empleado no existe.');
        }

        const producto = baseDatos.prepare(`
            SELECT id, stock
            FROM productos
            WHERE id = ?
        `).get(idProducto);

        if (!producto) {
            throw new Error('El producto seleccionado no existe.');
        }

        if (!Number.isSafeInteger(producto.stock) ||
            producto.stock < 0 ||
            producto.stock + unidades > Number.MAX_SAFE_INTEGER) {
            throw new Error('Las existencias superarían el límite permitido.');
        }

        const actualizacion = baseDatos.prepare(`
            UPDATE productos
            SET stock = stock + ?
            WHERE id = ?
        `).run(unidades, idProducto);

        if (Number(actualizacion.changes) !== 1) {
            throw new Error('No fue posible actualizar las existencias.');
        }

        const entrada = baseDatos.prepare(`
            INSERT INTO entradas_inventario (
                producto_id,
                empleado_id,
                cantidad
            )
            VALUES (?, ?, ?)
        `).run(idProducto, idEmpleado, unidades);

        baseDatos.exec('COMMIT');

        return {
            correcto: true,
            entradaId: Number(entrada.lastInsertRowid)
        };
    } catch (error) {
        baseDatos.exec('ROLLBACK');
        throw error;
    }
}


function consultarEntradasInventario(baseDatos) {
    return baseDatos.prepare(`
        SELECT
            entradas_inventario.id,
            entradas_inventario.fecha,
            entradas_inventario.cantidad,
            productos.nombre AS producto,
            productos.codigo AS codigo,
            empleados.nombre AS empleado
        FROM entradas_inventario
        INNER JOIN productos
            ON entradas_inventario.producto_id = productos.id
        INNER JOIN empleados
            ON entradas_inventario.empleado_id = empleados.id
        ORDER BY entradas_inventario.id DESC
    `).all();
}


module.exports = {
    registrarEntradaInventario,
    consultarEntradasInventario
};
