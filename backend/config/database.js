const mysql = require('mysql2/promise');//Libreria para hablar con MySQL. La versión /promise permite usar "await"
require('dotenv').config();

//El pool es un grupo de conexiones reutilizables. Cada valor sale de process.env
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT)
});

module.exports = pool;//Exporta el pool para que lo pueda usar el Model