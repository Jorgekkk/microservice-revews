require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// 1. Configuración de seguridad y formato
app.use(cors()); // Permite que Angular se conecte
app.use(express.json()); // Permite recibir datos en formato JSON

// 2. Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

// 3. Diseño de la Reseña (¿Qué datos vamos a guardar?)
const resenaSchema = new mongoose.Schema({
  productoId: { type: String, required: true }, 
  nombreUsuario: { type: String, required: true },
  calificacion: { type: Number, required: true, min: 1, max: 5 }, // Estrellitas de 1 a 5
  comentario: { type: String, required: true },
  fecha: { type: Date, default: Date.now }
});

const Resena = mongoose.model('Resena', resenaSchema);

// 4. RUTAS (Endpoints)

// Ruta para VER reseñas de un producto (Angular la usará para mostrar los comentarios)
app.get('/api/resenas/:productoId', async (req, res) => {
  try {
    const resenas = await Resena.find({ productoId: req.params.productoId }).sort({ fecha: -1 });
    res.json(resenas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las reseñas' });
  }
});

// Ruta para CREAR una reseña nueva (Angular la usará cuando alguien le dé a "Enviar comentario")
app.post('/api/resenas', async (req, res) => {
  try {
    const nuevaResena = new Resena(req.body);
    await nuevaResena.save();
    res.status(201).json({ mensaje: '¡Reseña guardada con éxito!', resena: nuevaResena });
  } catch (error) {
    res.status(400).json({ error: 'Faltan datos o son incorrectos' });
  }
});

// 5. Encender el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Microservicio de reseñas corriendo en el puerto ${PORT}`);
});