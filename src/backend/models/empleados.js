
const {
    randomBytes,
    scryptSync,
    timingSafeEqual
} = require('node:crypto');


// ==========================================
// PROTEGER CONTRASEÑAS
// ==========================================

function protegerContrasena(contrasena) {

    const salt = randomBytes(16).toString('hex');

    const hash = scryptSync(
        contrasena,
        salt,
        64
    ).toString('hex');

    return `${salt}:${hash}`;

}


// ==========================================
// COMPROBAR CONTRASEÑA
// ==========================================

function verificarContrasena(contrasena, contrasenaGuardada) {

    const partes = contrasenaGuardada.split(':');

    if (partes.length !== 2) {
        return false;
    }

    const salt = partes[0];
    const hashGuardado = partes[1];

    const hashIngresado = scryptSync(
        contrasena,
        salt,
        64
    );

    const hashOriginal = Buffer.from(
        hashGuardado,
        'hex'
    );

    if (hashOriginal.length !== hashIngresado.length) {
        return false;
    }

    return timingSafeEqual(
        hashIngresado,
        hashOriginal
    );

}


// ==========================================
// CONTAR EMPLEADOS
// ==========================================

function contarEmpleados(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT COUNT(*) AS total
        FROM empleados
    `);

    const resultado = consulta.get();

    return resultado.total;

}


// ==========================================
// REGISTRAR EMPLEADO
// ==========================================

function registrarEmpleado(baseDatos, empleado) {

    const contrasenaHash = protegerContrasena(
        empleado.contrasena
    );

    const consulta = baseDatos.prepare(`
        INSERT INTO empleados (
            identificacion,
            nombre,
            telefono,
            usuario,
            contrasena_hash,
            rol
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    const resultado = consulta.run(
        empleado.identificacion,
        empleado.nombre,
        empleado.telefono,
        empleado.usuario,
        contrasenaHash,
        empleado.rol
    );

    return resultado.lastInsertRowid;

}


// ==========================================
// CREAR PRIMER ADMINISTRADOR
// ==========================================

function crearAdministradorInicial(baseDatos, empleado) {

    const totalEmpleados = contarEmpleados(baseDatos);

    if (totalEmpleados > 0) {

        return {
            correcto: false,
            mensaje: 'Ya existe un usuario registrado.'
        };

    }

    empleado.rol = 'Administrador';

    const id = registrarEmpleado(
        baseDatos,
        empleado
    );

    return {
        correcto: true,
        id: id
    };

}


// ==========================================
// INICIAR SESIÓN
// ==========================================

function iniciarSesion(baseDatos, usuario, contrasena) {

    const consulta = baseDatos.prepare(`
        SELECT
            id,
            nombre,
            usuario,
            contrasena_hash,
            rol
        FROM empleados
        WHERE usuario = ?
    `);

    const empleado = consulta.get(usuario);

    if (!empleado) {

        return {
            correcto: false,
            mensaje: 'Usuario o contraseña incorrectos.'
        };

    }

    const contrasenaCorrecta = verificarContrasena(
        contrasena,
        empleado.contrasena_hash
    );

    if (!contrasenaCorrecta) {

        return {
            correcto: false,
            mensaje: 'Usuario o contraseña incorrectos.'
        };

    }

    return {
        correcto: true,
        empleado: {
            id: empleado.id,
            nombre: empleado.nombre,
            usuario: empleado.usuario,
            rol: empleado.rol
        }
    };

}


// ==========================================
// CONSULTAR TODOS LOS EMPLEADOS
// ==========================================

function consultarEmpleados(baseDatos) {

    const consulta = baseDatos.prepare(`
        SELECT
            id,
            identificacion,
            nombre,
            telefono,
            usuario,
            rol
        FROM empleados
        ORDER BY id DESC
    `);

    return consulta.all();

}


// ==========================================
// BUSCAR EMPLEADOS
// ==========================================

function buscarEmpleados(baseDatos, texto) {

    const consulta = baseDatos.prepare(`
        SELECT
            id,
            identificacion,
            nombre,
            telefono,
            usuario,
            rol
        FROM empleados
        WHERE identificacion LIKE ?
        OR nombre LIKE ?
        OR telefono LIKE ?
        OR usuario LIKE ?
        OR rol LIKE ?
        ORDER BY nombre ASC
    `);

    const busqueda = `%${texto}%`;

    return consulta.all(
        busqueda,
        busqueda,
        busqueda,
        busqueda,
        busqueda
    );

}


// ==========================================
// MODIFICAR EMPLEADO
// ==========================================

function modificarEmpleado(baseDatos, id, empleado) {

    let resultado;

    // Si se escribió una nueva contraseña, actualizarla

    if (empleado.contrasena !== '') {

        const contrasenaHash = protegerContrasena(
            empleado.contrasena
        );

        const consulta = baseDatos.prepare(`
            UPDATE empleados
            SET
                identificacion = ?,
                nombre = ?,
                telefono = ?,
                usuario = ?,
                contrasena_hash = ?,
                rol = ?
            WHERE id = ?
        `);

        resultado = consulta.run(
            empleado.identificacion,
            empleado.nombre,
            empleado.telefono,
            empleado.usuario,
            contrasenaHash,
            empleado.rol,
            id
        );

    } else {

        // Conservar la contraseña anterior

        const consulta = baseDatos.prepare(`
            UPDATE empleados
            SET
                identificacion = ?,
                nombre = ?,
                telefono = ?,
                usuario = ?,
                rol = ?
            WHERE id = ?
        `);

        resultado = consulta.run(
            empleado.identificacion,
            empleado.nombre,
            empleado.telefono,
            empleado.usuario,
            empleado.rol,
            id
        );

    }

    return resultado.changes;

}


// ==========================================
// ELIMINAR EMPLEADO
// ==========================================

function eliminarEmpleado(baseDatos, id) {

    const consulta = baseDatos.prepare(`
        DELETE FROM empleados
        WHERE id = ?
    `);

    const resultado = consulta.run(id);

    return resultado.changes;

}


// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {

    registrarEmpleado,
    consultarEmpleados,
    buscarEmpleados,
    modificarEmpleado,
    eliminarEmpleado,

    contarEmpleados,
    crearAdministradorInicial,
    iniciarSesion

};
