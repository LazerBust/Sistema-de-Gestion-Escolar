const express = require('express');//Importa el modulo para poder usar sus herramientas
const router = express.Router();//Crea un miniservidor
const actividadesController = require('../controllers/actividadesController');//Importa todas las funciones

//Escuchan peticiones
router.post('/actividad', actividadesController.registrarActividad);
router.post('/actividad/consultar', actividadesController.consultarActividades);
router.post('/actividad/estado', actividadesController.cambiarEstado);
router.post('/actividad/modificar', actividadesController.modificarActividad);
router.post('/actividad/eliminar', actividadesController.eliminarActividad);

module.exports = router;//Exporta router para que lo pueda usar app.js