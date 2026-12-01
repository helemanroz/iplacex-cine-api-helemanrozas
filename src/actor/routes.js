import { Router } from 'express';
import {
  handleInsertActorRequest,
  handleGetActoresRequest,
  handleGetActorByIdRequest,
  handleGetActoresByPeliculaIdRequest
} from './controller.js';

const ActorRoutes = Router();

ActorRoutes.post('/actor', handleInsertActorRequest);
ActorRoutes.get('/actores', handleGetActoresRequest);
// Ruta específica antes de /actor/:id para evitar colisiones entre parámetros.
ActorRoutes.get('/actor/pelicula/:peliculaId', handleGetActoresByPeliculaIdRequest);
ActorRoutes.get('/actor/:id', handleGetActorByIdRequest);

export default ActorRoutes;
