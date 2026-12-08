
// Registrar un producto
function registrarProducto(baseDatos, producto) {

    const consulta = baseDatos.prepare(`
        INSERT INTO productos (
            codigo,
            nombre,
            categoria,
            precio,
            stock
        )
        VALUES (?, ?, ?, ?, ?)
    `);

    const resultado = consulta.run(
        producto.codigo,
        producto.nombre,
        producto.categoria,
        producto.precio,
        producto.stock
    );

    return resultado.lastInsertRowid;

}


// Consultar todos los productos
function consultarProductos(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT * FROM productos
        ORDER BY id DESC
    `);

    const productos = consulta.all();

    console.log('Productos encontrados:', productos.length);

    return productos;

}


// Buscar productos
function buscarProductos(baseDatos, texto) {

    const consulta = baseDatos.prepare(`
        SELECT * FROM productos
        WHERE codigo LIKE ?
        OR nombre LIKE ?
        OR categoria LIKE ?
        ORDER BY nombre ASC
    `);

    const busqueda = `%${texto}%`;

    const productos = consulta.all(
        busqueda,
        busqueda,
        busqueda
    );

    return productos;

}


// Modificar un producto
function modificarProducto(baseDatos, id, producto) {

    const consulta = baseDatos.prepare(`
        UPDATE productos
        SET
            codigo = ?,
            nombre = ?,
            categoria = ?,
            precio = ?,
            stock = ?
        WHERE id = ?
    `);

    const resultado = consulta.run(
        producto.codigo,
        producto.nombre,
        producto.categoria,
        producto.precio,
        producto.stock,
        id
    );

    return resultado.changes;

}


// Eliminar un producto
function eliminarProducto(baseDatos, id) {

    const consulta = baseDatos.prepare(`
        DELETE FROM productos
        WHERE id = ?
    `);

    const resultado = consulta.run(id);

    return resultado.changes;

}


// Exportar las funciones
module.exports = {
    registrarProducto,
    consultarProductos,
    buscarProductos,
    modificarProducto,
    eliminarProducto
};
