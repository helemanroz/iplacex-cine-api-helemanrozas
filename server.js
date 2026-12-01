import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, closeDB } from './src/common/db.js';
import { initPeliculaCollection } from './src/pelicula/controller.js';
import { initActorCollection } from './src/actor/controller.js';
import peliculaRoutes from './src/pelicula/routes.js';
import actorRoutes from './src/actor/routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middlewares generales.
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta raíz: solo responde a GET.
app.get('/', (req, res) => {
  res.status(200).send('Bienvenido al cine Iplacex');
});

// Rutas REST personalizadas bajo el prefijo /api.
app.use('/api', peliculaRoutes);
app.use('/api', actorRoutes);

// Respuesta para rutas inexistentes.
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

let server;

async function startServer() {
  try {
    const db = await connectDB();
    initPeliculaCollection(db);
    initActorCollection(db);

    server = app.listen(PORT, () => {
      console.log(`Servidor Express iniciado correctamente en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No fue posible iniciar la API porque falló la conexión a MongoDB Atlas:', error.message);
    process.exitCode = 1;
  }
}

async function shutdown() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDB();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await startServer();
