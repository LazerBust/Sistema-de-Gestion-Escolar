//Archivo servidor
const express = require('express');
const path = require('path'); //Modulo de node para cargar la libreria
const app = express(); //Aplicación o servidor
const actividadRoutes = require('./routes/actividadRoutes');
require('dotenv').config(); //Lee el .env y pone sus valores en process.env

app.use(express.urlencoded({extended:true})); //Lee los datos que envía le HTML y los deja en req.body

app.use(express.static(path.join(__dirname, '../frontend/')))//Hace que todo lo que este en la carpeta "frontend" se pueda abrir desde el navegador. __dirname es la carpeta donde se encuentra app.js (backend)   

app.use(actividadRoutes);//Conecta mis rutas al servidor

app.listen(3000, () =>{
    console.log("Servidor ejecutandose en el puerto 3000");
});