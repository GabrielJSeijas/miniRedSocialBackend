// Importamos Express, dotenv, Mongoose y CORS
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors'); // <-- NUEVO: Importa CORS

// rutas
const authRoutes = require('./routes/auth'); // <-- NUEVO: Importar las rutas de autenticación

dotenv.config();

// Inicializacion aplicacin Express
const app = express();
const PORT = process.env.PORT || 3000;


const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Conectado: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error de conexión a MongoDB: ${error.message}`);
        // Detiene el proceso si no puede conectar
        process.exit(1); 
    }
};

// Middleware
app.use(express.json()); // Middleware para leer JSON del body
app.use(cors()); // <-- NUEVO: Habilita CORS


// Endpoints

// Usa el router de autenticación para todas las rutas que empiecen con /api/auth
app.use('/api/auth', authRoutes); 

// Endpoint de prueba (principal)
app.get('/', (req, res) => {
    res.send('¡Backend de la Mini Red Social Funcionando!');
});

// conexión a DB y servidor
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor Express escuchando en el puerto ${PORT}`);
        console.log(`URL: http://localhost:${PORT}`);
    });
});