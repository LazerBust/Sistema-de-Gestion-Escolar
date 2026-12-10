const actividadModel = require('../models/actividadModel');

// Consulta la lista completa y arma la URL de regreso a index.html
async function armarUrlLista() {
    const actividades = await actividadModel.consultarActividades();//Pide al modelo todas las actividaes (se convierte en un arreglo de objetos)

    const parametros = new URLSearchParams({ //URLSearchParams codifica los datos para que sea seguro en una URL
        datos: JSON.stringify(actividades) //JSON.stringify convierte todo el arreglo en un solo texto
    });

    return `/index.html?${parametros.toString()}`;
}

async function registrarActividad(req, res) {
    try {
        const { nombre, materia, prioridad } = req.body ?? {}; //Saca tres datos de req.body. Los nombres deben coincidir con los "name" de los inputs
        //"??{}" significa que si req.body no existe usa un objeto vacío para evitar un error

        const nombreActividad = typeof nombre === 'string' ? nombre.trim() : '';//Si nombe es string le quita los espacios de los lados con trim(), si no, lo deja vacío. Con el condicional se verifica esto, así un nombre con puros espacios cuenta como vacío
        const nombreMateria = typeof materia === 'string' ? materia.trim() : '';//Aplica lo mismo de nombre
        const prioridadActividad = typeof prioridad === 'string' ? prioridad.trim() : '';//Aplica lo mismo de nombre

        // 400: datos faltantes o inválidos
        if (!nombreActividad) { //Si se encuentra vacio el campo ejecuta el if
            return res.status(400).send('El nombre de la actividad es obligatorio');//El status 400 indica una solicitud incorrecta
        }

        if (!nombreMateria) {
            return res.status(400).send('El nombre de la materia es obligatorio');
        }

        if (!prioridadActividad) {
            return res.status(400).send('La prioridad de la actividad es obligatoria');
        }

        if (!(prioridadActividad === 'Alta' || prioridadActividad === 'Media' || prioridadActividad === 'Baja')) {//Acepta uno de los tres valores
            return res.status(400).send('La prioridad debe ser Alta, Media o Baja');
        }

        const id = await actividadModel.registrarActividad(//Llama al modelo y espera a que MySQL termine. El modelo devuelve el id de la fila nueva
            nombreActividad,
            nombreMateria,
            prioridadActividad
        );

        // 500: el insert no devolvió id
        if (!id) {
            return res.status(500).send('No se pudo registrar la actividad');//Si no hubo id, marca error 500
        }

        const url = await armarUrlLista();//Arma la URL con la lista actualizada

        return res.redirect(url);//redirect le dice al navegador "ve a esta diección"
    }
    catch (error) {
        console.error('Error al registrar la actividad:', error);
        return res.status(500).send('Error al registrar la actividad');
    }
}

async function consultarActividades(req, res) {//Solo arma la URL y redirige
    try {
        const url = await armarUrlLista();

        return res.redirect(url);
    }
    catch (error) {
        console.error('Error al consultar las actividades:', error);
        return res.status(500).send('Error al consultar las actividades');
    }
}

async function cambiarEstado(req, res) {
    try {
        const { id, estado } = req.body ?? {};

        const idActividad = Number(id);
        const estadoActividad = typeof estado === 'string' ? estado.trim() : '';

        // 400: datos faltantes o inválidos
        if (!Number.isInteger(idActividad) || idActividad < 1) {//Valida el id de la actividad
            return res.status(400).send('El id de la actividad no es válido');
        }

        if (!(estadoActividad === 'Pendiente' || estadoActividad === 'En proceso' || estadoActividad === 'Completada')) {//Valida el estado de las actividades
            return res.status(400).send('El estado debe ser Pendiente, En proceso o Completada');
        }

        const filas = await actividadModel.cambiarEstado(idActividad, estadoActividad);

        // 404: la actividad no existe
        if (!filas) {
            return res.status(404).send('La actividad no existe');
        }

        const url = await armarUrlLista();

        return res.redirect(url);
    }
    catch (error) {
        console.error('Error al cambiar el estado:', error);
        return res.status(500).send('Error al cambiar el estado de la actividad');
    }
}

async function modificarActividad(req, res) {//Realixza validaciones y actualiza
    try {
        const { id, nombre, materia, prioridad } = req.body ?? {};

        const idActividad = Number(id);
        const nombreActividad = typeof nombre === 'string' ? nombre.trim() : '';
        const nombreMateria = typeof materia === 'string' ? materia.trim() : '';
        const prioridadActividad = typeof prioridad === 'string' ? prioridad.trim() : '';

        // 400: datos faltantes o inválidos
        if (!Number.isInteger(idActividad) || idActividad < 1) {
            return res.status(400).send('El id de la actividad no es válido');
        }

        if (!nombreActividad) {
            return res.status(400).send('El nombre de la actividad es obligatorio');
        }

        if (!nombreMateria) {
            return res.status(400).send('El nombre de la materia es obligatorio');
        }

        if (!(prioridadActividad === 'Alta' || prioridadActividad === 'Media' || prioridadActividad === 'Baja')) {
            return res.status(400).send('La prioridad debe ser Alta, Media o Baja');
        }

        const filas = await actividadModel.modificarActividad(
            idActividad,
            nombreActividad,
            nombreMateria,
            prioridadActividad
        );

        // 404: la actividad no existe
        if (!filas) {
            return res.status(404).send('La actividad no existe');
        }

        const url = await armarUrlLista();

        return res.redirect(url);
    }
    catch (error) {
        console.error('Error al modificar la actividad:', error);
        return res.status(500).send('Error al modificar la actividad');
    }
}

async function eliminarActividad(req, res) {//Valida el id de la actividad y la borra
    try {
        const { id } = req.body ?? {};

        const idActividad = Number(id);

        // 400: datos faltantes o inválidos
        if (!Number.isInteger(idActividad) || idActividad < 1) {
            return res.status(400).send('El id de la actividad no es válido');
        }

        const filas = await actividadModel.eliminarActividad(idActividad);

        // 404: la actividad no existe
        if (!filas) {
            return res.status(404).send('La actividad no existe');
        }

        const url = await armarUrlLista();

        return res.redirect(url);
    }
    catch (error) {
        console.error('Error al eliminar la actividad:', error);
        return res.status(500).send('Error al eliminar la actividad');
    }
}

//Exporta las funciones para las rutas
module.exports = {
    registrarActividad,
    consultarActividades,
    cambiarEstado,
    modificarActividad,
    eliminarActividad
};