const User = require('../models/User');
const jwt = require('jsonwebtoken'); // Necesario para crear JWT

// Función utilitaria para generar el token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // El token expira en 30 días
    });
};

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // 1. Verificar si el usuario ya existe
        let user = await User.findOne({ email });

        if (user) {
            return res.status(400).json({ msg: 'El usuario ya existe con ese correo.' });
        }

        // 2. Crear nueva instancia de usuario (el middleware 'pre save' hashea la contraseña)
        user = await User.create({
            username,
            email,
            password
        });

        // 3. Respuesta exitosa
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id), // Se envía el JWT
        });

    } catch (error) {
        // Manejo de errores de validación de Mongoose
        if (error.name === 'ValidationError') {
            return res.status(400).json({ msg: error.message });
        }
        res.status(500).send('Error del servidor: ' + error.message);
    }
};


// @desc    Autenticar un usuario / Iniciar sesión
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Verificar si el usuario existe
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            // 2. Si las credenciales son correctas, devuelve el token
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ msg: 'Credenciales inválidas (Correo o Contraseña).' });
        }
    } catch (error) {
        res.status(500).send('Error del servidor: ' + error.message);
    }
};