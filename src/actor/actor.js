import { ObjectId } from 'mongodb';

// Definición de referencia del documento BSON solicitado en la pauta.
export const Actor = Object.freeze({
  _id: ObjectId,
  idPelicula: String,
  nombre: String,
  edad: Number,
  estaRetirado: Boolean,
  premios: Array
});

export function crearDocumentoActor(datos, peliculaId) {
  return {
    _id: new ObjectId(),
    idPelicula: peliculaId.toString(),
    nombre: datos.nombre.trim(),
    edad: datos.edad,
    estaRetirado: datos.estaRetirado,
    premios: datos.premios
  };
}

export function validarDatosActor(datos) {
  if (!datos || typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
    return 'El campo nombre es obligatorio y debe ser texto.';
  }
  if (!Number.isInteger(datos.edad) || datos.edad < 0) {
    return 'El campo edad debe ser un entero mayor o igual a cero.';
  }
  if (typeof datos.estaRetirado !== 'boolean') {
    return 'El campo estaRetirado debe ser booleano (true o false).';
  }
  if (!Array.isArray(datos.premios) || !datos.premios.every((p) => typeof p === 'string')) {
    return 'El campo premios debe ser un arreglo de textos.';
  }
  if (typeof datos.nombrePelicula !== 'string' || !datos.nombrePelicula.trim()) {
    return 'Debes enviar nombrePelicula para validar la película asociada.';
  }
  return null;
}
