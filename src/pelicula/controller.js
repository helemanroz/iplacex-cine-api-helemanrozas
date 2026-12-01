import { ObjectId } from 'mongodb';
import { crearDocumentoPelicula, validarDatosPelicula } from './pelicula.js';

export let peliculaCollection;

export function initPeliculaCollection(db) {
  peliculaCollection = db.collection('peliculas');
}

export async function handleInsertPeliculaRequest(req, res) {
  const validationError = validarDatosPelicula(req.body);
  if (validationError) return res.status(400).json({ mensaje: validationError });

  const pelicula = crearDocumentoPelicula(req.body);
  return peliculaCollection.insertOne(pelicula)
    .then(() => res.status(201).json({ mensaje: 'Película creada correctamente', pelicula }))
    .catch((error) => {
      console.error('Error al insertar película:', error);
      return res.status(500).json({ mensaje: 'Error interno al crear la película' });
    });
}

export async function handleGetPeliculasRequest(req, res) {
  return peliculaCollection.find({}).toArray()
    .then((peliculas) => res.status(200).json(peliculas))
    .catch((error) => {
      console.error('Error al obtener películas:', error);
      return res.status(500).json({ mensaje: 'Error interno al obtener películas' });
    });
}

export async function handleGetPeliculaByIdRequest(req, res) {
  let id;
  try {
    id = new ObjectId(req.params.id);
  } catch {
    return res.status(400).json({ mensaje: 'El id de la película tiene un formato inválido' });
  }

  return peliculaCollection.findOne({ _id: id })
    .then((pelicula) => pelicula
      ? res.status(200).json(pelicula)
      : res.status(404).json({ mensaje: 'Película no encontrada' }))
    .catch((error) => {
      console.error('Error al buscar película:', error);
      return res.status(500).json({ mensaje: 'Error interno al buscar la película' });
    });
}

export async function handleUpdatePeliculaByIdRequest(req, res) {
  let id;
  try {
    id = new ObjectId(req.params.id);
  } catch {
    return res.status(400).json({ mensaje: 'El id de la película tiene un formato inválido' });
  }

  const permitidos = {};
  if (req.body.nombre !== undefined) permitidos.nombre = req.body.nombre;
  if (req.body.generos !== undefined) permitidos.generos = req.body.generos;
  if (req.body.anioEstreno !== undefined) permitidos.anioEstreno = req.body.anioEstreno;
  if (Object.keys(permitidos).length === 0) {
    return res.status(400).json({ mensaje: 'Debes enviar al menos un campo para actualizar' });
  }
  const validationError = validarDatosPelicula({
    nombre: permitidos.nombre ?? 'Nombre temporal',
    generos: permitidos.generos ?? [],
    anioEstreno: permitidos.anioEstreno ?? 0
  });
  if (validationError) return res.status(400).json({ mensaje: validationError });

  return peliculaCollection.updateOne({ _id: id }, { $set: permitidos })
    .then(async (result) => {
      if (result.matchedCount === 0) {
        return res.status(404).json({ mensaje: 'Película no encontrada' });
      }
      const actualizada = await peliculaCollection.findOne({ _id: id });
      return res.status(200).json({ mensaje: 'Película actualizada correctamente', pelicula: actualizada });
    })
    .catch((error) => {
      console.error('Error al actualizar película:', error);
      return res.status(500).json({ mensaje: 'Error interno al actualizar la película' });
    });
}

export async function handleDeletePeliculaByIdRequest(req, res) {
  let id;
  try {
    id = new ObjectId(req.params.id);
  } catch {
    return res.status(400).json({ mensaje: 'El id de la película tiene un formato inválido' });
  }

  return peliculaCollection.deleteOne({ _id: id })
    .then((result) => result.deletedCount === 0
      ? res.status(404).json({ mensaje: 'Película no encontrada' })
      : res.status(200).json({ mensaje: 'Película eliminada correctamente' }))
    .catch((error) => {
      console.error('Error al eliminar película:', error);
      return res.status(500).json({ mensaje: 'Error interno al eliminar la película' });
    });
}
