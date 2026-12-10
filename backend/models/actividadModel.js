const db = require('../config/database');//Importa el pool

async function registrarActividad(nombreActividad, nombreMateria, prioridadActividad){
    const sql = `INSERT INTO actividades (nombre, materia, estado, prioridad, creada_en)
    VALUES (?, ?, 'Pendiente', ?, NOW())`;//Realiza el INSERT en la BD

    const [guardar] = await db.execute(sql, [ //Recibe el SQL y un array con los valores en el mismo orden que los ?
        nombreActividad,
        nombreMateria,
        prioridadActividad
    ]);
    return guardar.insertId;//insertId es el ID que MySQL asigno
}

async function consultarActividades(){
    const sql = `SELECT id AS id_actividad, nombre AS nombre_actividad, materia, estado, prioridad FROM actividades`;
    const [filas] = await db.execute(sql);
    return filas;
}

async function cambiarEstado(id, estado){
    const sql = `UPDATE actividades SET estado = ? WHERE id = ?`;
    const [resultado] = await db.execute(sql, [
        estado,
        id
    ]);
    return resultado.affectedRows;//Devuelve la cantidad de filas afectadas para que el controller sepa si la actividad existía
}

async function modificarActividad(id, nombreActividad, nombreMateria, prioridadActividad){
    const sql = `UPDATE actividades SET nombre = ?, materia = ?, prioridad = ? WHERE id= ?`;
    const [resultado] = await db.execute(sql, [
        nombreActividad,
        nombreMateria,
        prioridadActividad,
        id
    ]);
    return resultado.affectedRows;
}

async function eliminarActividad(id){
    const sql = `DELETE FROM actividades WHERE id = ?`;
    const [resultado] = await db.execute(sql, [id]);
    return resultado.affectedRows;
}
module.exports = {
    registrarActividad,
    consultarActividades,
    cambiarEstado,
    modificarActividad,
    eliminarActividad
};