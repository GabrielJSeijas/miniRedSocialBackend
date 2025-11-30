const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); // Necesario para hashear contraseñas

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'El nombre de usuario es obligatorio.'],
        unique: true,
        trim: true, // Elimina espacios en blanco al inicio y final
        minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres']
    },
    email: {
        type: String,
        required: [true, 'El correo es obligatorio.'],
        unique: true,
        match: [/.+@.+\..+/, 'Debe usar un correo electrónico válido'] // Regex para validar formato
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria.'],
        minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true }); // Añade campos 'createdAt' y 'updatedAt' automáticamente

// Middleware de Mongoose: Hashear la contraseña antes de guardar
UserSchema.pre('save', async function(next) {
    // Solo hashea si la contraseña ha sido modificada (o es nueva)
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Método para comparar la contraseña (uso en Login)
UserSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model('User', UserSchema);