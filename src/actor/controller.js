import { ObjectId } from 'mongodb';
import { peliculaCollection } from '../pelicula/controller.js';
import { crearDocumentoActor, validarDatosActor } from './actor.js';

export let actorCollection;

export function initActorCollection(db) {
  actorCollection = db.collection('actores');
}

export async function handleInsertActorRequest(req, res) {
  const validationError = validarDatosActor(req.body);
  if (validationError) return res.status(400).json({ mensaje: validationError });

  // La pauta solicita validar la asociación mediante el nombre de la película.
  return peliculaCollection.findOne({ nombre: req.body.nombrePelicula.trim() })
    .then((pelicula) => {
      if (!pelicula) {
        return res.status(404).json({ mensaje: 'No existe una película con ese nombre; no se puede asociar el actor' });
      }
      if (req.body.idPelicula && req.body.idPelicula !== pelicula._id.toString()) {
        return res.status(400).json({ mensaje: 'El idPelicula enviado no corresponde a la película indicada por nombrePelicula' });
      }
      const actor = crearDocumentoActor(req.body, pelicula._id);
      return actorCollection.insertOne(actor)
        .then(() => res.status(201).json({ mensaje: 'Actor/actriz creado correctamente', actor }))
        .catch((error) => {
          console.error('Error al insertar actor:', error);
          return res.status(500).json({ mensaje: 'Error interno al crear el actor' });
        });
    })
    .catch((error) => {
      console.error('Error al validar película del actor:', error);
      return res.status(500).json({ mensaje: 'Error interno al validar la película asociada' });
    });
}

export async function handleGetActoresRequest(req, res) {
  return actorCollection.find({}).toArray()
    .then((actores) => res.status(200).json(actores))
    .catch((error) => {
      console.error('Error al obtener actores:', error);
      return res.status(500).json({ mensaje: 'Error interno al obtener actores' });
    });
}

export async function handleGetActorByIdRequest(req, res) {
  let id;
  try {
    id = new ObjectId(req.params.id);
  } catch {
    return res.status(400).json({ mensaje: 'El id del actor tiene un formato inválido' });
  }

  return actorCollection.findOne({ _id: id })
    .then((actor) => actor
      ? res.status(200).json(actor)
      : res.status(404).json({ mensaje: 'Actor no encontrado' }))
    .catch((error) => {
      console.error('Error al buscar actor:', error);
      return res.status(500).json({ mensaje: 'Error interno al buscar el actor' });
    });
}

export async function handleGetActoresByPeliculaIdRequest(req, res) {
  let peliculaId;
  try {
    peliculaId = new ObjectId(req.params.peliculaId);
  } catch {
    return res.status(400).json({ mensaje: 'El id de la película tiene un formato inválido' });
  }

  return peliculaCollection.findOne({ _id: peliculaId })
    .then((pelicula) => {
      if (!pelicula) return res.status(404).json({ mensaje: 'Película no encontrada' });
      return actorCollection.find({ idPelicula: peliculaId.toString() }).toArray()
        .then((actores) => res.status(200).json(actores))
        .catch((error) => {
          console.error('Error al obtener actores por película:', error);
          return res.status(500).json({ mensaje: 'Error interno al obtener actores de la película' });
        });
    })
    .catch((error) => {
      console.error('Error al validar película:', error);
      return res.status(500).json({ mensaje: 'Error interno al buscar la película' });
    });
}
