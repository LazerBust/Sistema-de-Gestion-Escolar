// Este archivo dibuja la tabla de actividades en index.html
// usando la lista que el controller manda por la URL

// window.location.search es la parte de la dirección que va después del "?" URLSearchParams la separa en pares llave=valor
const parametros = new URLSearchParams(window.location.search);

// Busca el parámetro llamado "datos" y regresa su valor ya decodificado (texto JSON)
// Si la URL no trae "datos" (primera vez que abres la página), regresa null
const datos = parametros.get('datos');

// Busca en el HTML el elemento con id="tabla-actividades" (el tbody de la tabla)
// Se guarda para poder meterle filas después
const tabla = document.getElementById('tabla-actividades');

// Lista con los tres estados posible, se usa para armar las opciones del <select>
const ESTADOS = ['Pendiente', 'En proceso', 'Completada'];

// Función que crea una celda <td> con un texto adentro
function crearCelda(texto) {
    // Crea un elemento <td> nuevo (todavía no está en la página)
    const celda = document.createElement('td');
    // Le pone el texto; textContent lo trata como texto simple (no como HTML), es más seguro
    celda.textContent = texto;
    // Regresa la celda para que quien llamó a la función la use
    return celda;
}

// Función que crea un formulario POST con un campo oculto que lleva el id
// ruta: a dónde se envía (ej. '/actividad/eliminar'), id: id de la actividad
function crearFormulario(ruta, id) {
    // Crea un elemento <form> nuevo
    const formulario = document.createElement('form');
    // action = dirección a la que se envía; las comillas invertidas permiten meter ${ruta} dentro del texto
    formulario.action = `http://localhost:3000${ruta}`;
    // method = tipo de envío; este proyecto solo usa POST
    formulario.method = 'post';

    // Crea un <input> nuevo para guardar el id
    const campoId = document.createElement('input');
    // type hidden = no se ve en pantalla, pero se envía con el formulario
    campoId.type = 'hidden';
    // name es la llave con la que el controller lo lee en req.body (const { id } = req.body)
    campoId.name = 'id';
    // value es el id de la actividad de esta fila
    campoId.value = id;

    // Mete el input oculto dentro del formulario
    formulario.appendChild(campoId);
    // Regresa el formulario; quien lo llamó le agrega el resto de sus elementos
    return formulario;
}

// Función que muestra un mensaje en una sola fila (tabla vacía o sin consultar)
function mostrarMensaje(texto) {
    // Crea una fila <tr>
    const fila = document.createElement('tr');
    // Crea una celda <td>
    const celda = document.createElement('td');
    // colSpan = 5 hace que la celda ocupe las 5 columnas de la tabla
    celda.colSpan = 5;
    // Le asigna la clase "vacio" para darle estilo desde style.css
    celda.className = 'vacio';
    // Pone el mensaje como texto
    celda.textContent = texto;
    // Mete la celda dentro de la fila
    fila.appendChild(celda);
    // Mete la fila dentro del <tbody>; aquí es cuando aparece en pantalla
    tabla.appendChild(fila);
}

// Función que construye una fila completa de la tabla para UNA actividad
// actividad es un objeto como { id_actividad: 1, nombre_actividad: '...', materia: '...', prioridad: '...', estado: '...' }
function agregarFila(actividad) {
    // Crea la fila <tr> de esta actividad
    const fila = document.createElement('tr');

    // Columna 1: crea la celda con el nombre y la mete en la fila
    fila.appendChild(crearCelda(actividad.nombre_actividad));
    // Columna 2: crea la celda con la materia y la mete en la fila
    fila.appendChild(crearCelda(actividad.materia));

    // ----- Columna 3: prioridad con color -----
    // Crea la celda de la prioridad
    const celdaPrioridad = document.createElement('td');
    // Crea un <span> para la etiqueta de color
    const etiqueta = document.createElement('span');
    // Arma las clases: "prioridad" más "prioridad-alta" (o media, baja); toLowerCase pasa "Alta" a "alta"
    // El CSS usa esa clase para pintar cada prioridad de un color distinto
    etiqueta.className = `prioridad prioridad-${actividad.prioridad.toLowerCase()}`;
    // Pone el texto visible (Alta, Media o Baja)
    etiqueta.textContent = actividad.prioridad;
    // Mete la etiqueta en la celda
    celdaPrioridad.appendChild(etiqueta);
    // Mete la celda en la fila
    fila.appendChild(celdaPrioridad);

    // ----- Columna 4: estado, con formulario para cambiarlo -----
    // Crea la celda del estado
    const celdaEstado = document.createElement('td');
    // Crea un formulario POST hacia /actividad/estado con el id de esta actividad oculto
    const formEstado = crearFormulario('/actividad/estado', actividad.id_actividad);

    // Crea el <select> (lista desplegable) de estados
    const selectEstado = document.createElement('select');
    // name = "estado": así lo lee el controller (const { id, estado } = req.body)
    selectEstado.name = 'estado';
    // Recorre la lista ESTADOS; para cada uno ejecuta la función de adentro
    ESTADOS.forEach((estado) => {
        // Crea una <option> (una opción de la lista)
        const opcion = document.createElement('option');
        // value = lo que se envía al servidor si se elige
        opcion.value = estado;
        // textContent = lo que ve el usuario en la lista
        opcion.textContent = estado;
        // selected será true solo cuando este estado sea igual al estado actual de la actividad
        // (=== compara si son iguales); así el selector aparece ya posicionado en el estado actual
        opcion.selected = estado === actividad.estado;
        // Mete la opción dentro del select
        selectEstado.appendChild(opcion);
    });

    // Crea el botón "Cambiar"
    const botonEstado = document.createElement('button');
    // type submit = al presionarlo envía el formulario
    botonEstado.type = 'submit';
    // Texto visible del botón
    botonEstado.textContent = 'Cambiar';

    // Mete el select dentro del formulario
    formEstado.appendChild(selectEstado);
    // Mete el botón dentro del formulario
    formEstado.appendChild(botonEstado);
    // Mete el formulario dentro de la celda
    celdaEstado.appendChild(formEstado);
    // Mete la celda en la fila
    fila.appendChild(celdaEstado);

    // ----- Columna 5: acciones (editar y eliminar) -----
    // Crea la celda de acciones
    const celdaAcciones = document.createElement('td');

    // Arma los parámetros que viajarán por la URL hacia editar.html
    const datosEditar = new URLSearchParams({
        // String(...) convierte el número del id a texto, que es lo que acepta URLSearchParams
        id: String(actividad.id_actividad),
        nombre: actividad.nombre_actividad,
        materia: actividad.materia,
        prioridad: actividad.prioridad
    });

    // Crea el enlace <a> "Editar"
    const enlaceEditar = document.createElement('a');
    // toString() convierte los parámetros a texto: id=1&nombre=...&materia=...&prioridad=...
    // editar.js leerá estos valores y rellenará el formulario de edición
    enlaceEditar.href = `editar.html?${datosEditar.toString()}`;
    // Texto visible del enlace
    enlaceEditar.textContent = 'Editar';

    // Crea el formulario POST hacia /actividad/eliminar con el id oculto
    const formEliminar = crearFormulario('/actividad/eliminar', actividad.id_actividad);
    // Crea el botón "Eliminar"
    const botonEliminar = document.createElement('button');
    // Al presionarlo envía el formulario
    botonEliminar.type = 'submit';
    // Texto visible del botón
    botonEliminar.textContent = 'Eliminar';
    // Mete el botón dentro del formulario de eliminar
    formEliminar.appendChild(botonEliminar);

    // Mete el enlace Editar en la celda de acciones
    celdaAcciones.appendChild(enlaceEditar);
    // Mete el formulario Eliminar en la celda de acciones
    celdaAcciones.appendChild(formEliminar);
    // Mete la celda de acciones en la fila
    fila.appendChild(celdaAcciones);

    // La fila ya está completa: ahora se agrega al <tbody> y aparece en pantalla
    tabla.appendChild(fila);
}

// ============================================================
// Aquí empieza lo que se ejecuta al abrir la página
// ============================================================

// !datos significa "datos no existe" (es null): la URL no trae lista todavía
if (!datos) {
    // Muestra el mensaje para que el usuario presione el botón Consultar
    mostrarMensaje('Presiona "Consultar actividades" para ver tu lista');
}
else {
    // JSON.parse convierte el texto JSON de la URL otra vez en un arreglo de objetos
    const actividades = JSON.parse(datos);

    // length es la cantidad de elementos; 0 significa que no hay actividades guardadas
    if (actividades.length === 0) {
        // Muestra mensaje de lista vacía
        mostrarMensaje('Aún no tienes actividades registradas');
    }
    else {
        // forEach recorre el arreglo y llama a agregarFila una vez por cada actividad
        actividades.forEach(agregarFila);
    }
}