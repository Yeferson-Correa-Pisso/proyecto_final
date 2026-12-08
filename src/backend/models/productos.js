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

function consultarProductos(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT * FROM productos
        ORDER BY id DESC
    `);

    const productos = consulta.all();

    return productos;

}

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

module.exports = {
    registrarProducto,
    consultarProductos,
    buscarProductos
};
