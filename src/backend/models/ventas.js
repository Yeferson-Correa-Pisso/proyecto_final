
function registrarVenta(baseDatos, empleadoId, productosVenta) {

    // Comprobar que se haya seleccionado un empleado

    if (!Number.isInteger(Number(empleadoId)) || Number(empleadoId) <= 0) {

        throw new Error('El empleado no es válido.');

    }


    // Comprobar que existan productos para vender

    if (!Array.isArray(productosVenta) || productosVenta.length === 0) {

        throw new Error('Debes agregar al menos un producto a la venta.');

    }


    // Evitar productos repetidos en la misma venta

    const productosAgrupados = new Map();

    for (const producto of productosVenta) {

        const id = Number(producto.producto_id);

        const cantidad = Number(producto.cantidad);

        if (!Number.isInteger(id) || id <= 0) {

            throw new Error('Uno de los productos seleccionados no es válido.');

        }

        if (!Number.isInteger(cantidad) || cantidad <= 0) {

            throw new Error('Las cantidades deben ser números enteros mayores que cero.');

        }

        const cantidadAnterior = productosAgrupados.get(id) || 0;

        productosAgrupados.set(id, cantidadAnterior + cantidad);

    }


    // Iniciar una transacción

    baseDatos.exec('BEGIN TRANSACTION');

    try {

        // Comprobar que el empleado exista

        const empleado = baseDatos.prepare(`
            SELECT id
            FROM empleados
            WHERE id = ?
        `).get(Number(empleadoId));

        if (!empleado) {

            throw new Error('El empleado seleccionado no existe.');

        }


        // Consultar los productos y calcular el total

        const productosProcesados = [];

        let total = 0;

        for (const [id, cantidad] of productosAgrupados) {

            const producto = baseDatos.prepare(`
                SELECT id, nombre, precio, stock
                FROM productos
                WHERE id = ?
            `).get(id);

            if (!producto) {

                throw new Error(`No se encontró el producto con ID ${id}.`);

            }

            if (producto.stock < cantidad) {

                throw new Error(
                    `No hay suficientes unidades de ${producto.nombre}. Existencias disponibles: ${producto.stock}.`
                );

            }

            const subtotal = Number(
                (producto.precio * cantidad).toFixed(2)
            );

            total += subtotal;

            productosProcesados.push({

                producto_id: producto.id,

                cantidad: cantidad,

                precio_unitario: producto.precio,

                subtotal: subtotal

            });

        }


        // Ajustar el total a dos decimales

        total = Number(total.toFixed(2));


        // Guardar la venta principal

        const resultadoVenta = baseDatos.prepare(`
            INSERT INTO ventas (
                empleado_id,
                total
            )
            VALUES (?, ?)
        `).run(Number(empleadoId), total);

        const ventaId = Number(resultadoVenta.lastInsertRowid);


        // Preparar las consultas para guardar los detalles

        const insertarDetalle = baseDatos.prepare(`
            INSERT INTO detalle_ventas (
                venta_id,
                producto_id,
                cantidad,
                precio_unitario,
                subtotal
            )
            VALUES (?, ?, ?, ?, ?)
        `);

        const actualizarStock = baseDatos.prepare(`
            UPDATE productos
            SET stock = stock - ?
            WHERE id = ?
            AND stock >= ?
        `);


        // Guardar cada producto vendido y descontar su inventario

        for (const producto of productosProcesados) {

            insertarDetalle.run(
                ventaId,
                producto.producto_id,
                producto.cantidad,
                producto.precio_unitario,
                producto.subtotal
            );

            const resultadoStock = actualizarStock.run(
                producto.cantidad,
                producto.producto_id,
                producto.cantidad
            );

            if (Number(resultadoStock.changes) !== 1) {

                throw new Error(
                    'No fue posible actualizar el inventario de uno de los productos.'
                );

            }

        }


        // Confirmar todos los cambios

        baseDatos.exec('COMMIT');

        return {

            correcto: true,

            ventaId: ventaId,

            total: total,

            mensaje: 'Venta registrada correctamente.'

        };

    } catch (error) {

        // Deshacer los cambios si ocurre algún problema

        baseDatos.exec('ROLLBACK');

        throw error;

    }

}


// ==========================================
// CONSULTAR VENTAS
// ==========================================

function consultarVentas(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT
            ventas.id,
            ventas.fecha,
            ventas.total,
            empleados.nombre AS empleado
        FROM ventas
        INNER JOIN empleados
            ON ventas.empleado_id = empleados.id
        ORDER BY ventas.id DESC
    `);

    return consulta.all();

}


// ==========================================
// CONSULTAR DETALLES DE UNA VENTA
// ==========================================

function consultarDetalleVenta(baseDatos, ventaId) {

    const consulta = baseDatos.prepare(`
        SELECT
            detalle_ventas.id,
            productos.nombre AS producto,
            detalle_ventas.cantidad,
            detalle_ventas.precio_unitario,
            detalle_ventas.subtotal
        FROM detalle_ventas
        INNER JOIN productos
            ON detalle_ventas.producto_id = productos.id
        WHERE detalle_ventas.venta_id = ?
    `);

    return consulta.all(Number(ventaId));

}


// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {

    registrarVenta,

    consultarVentas,

    consultarDetalleVenta

};
