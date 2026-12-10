const parametros = new URLSearchParams(window.location.search);

document.getElementById('id').value = parametros.get('id');
document.getElementById('nombre').value = parametros.get('nombre');
document.getElementById('materia').value = parametros.get('materia');
document.getElementById('prioridad').value = parametros.get('prioridad');