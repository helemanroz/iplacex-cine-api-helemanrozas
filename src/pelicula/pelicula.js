import { ObjectId } from 'mongodb';

// Definición de referencia del documento BSON solicitado en la pauta.
export const Pelicula = Object.freeze({
  _id: ObjectId,
  nombre: String,
  generos: Array,
  anioEstreno: Number
});

export function crearDocumentoPelicula(datos) {
  return {
    _id: new ObjectId(),
    nombre: datos.nombre.trim(),
    generos: datos.generos,
    anioEstreno: datos.anioEstreno
  };
}

export function validarDatosPelicula(datos) {
  if (!datos || typeof datos.nombre !== 'string' || !datos.nombre.trim()) {
    return 'El campo nombre es obligatorio y debe ser texto.';
  }
  if (!Array.isArray(datos.generos) || !datos.generos.every((g) => typeof g === 'string')) {
    return 'El campo generos debe ser un arreglo de textos.';
  }
  if (!Number.isInteger(datos.anioEstreno)) {
    return 'El campo anioEstreno debe ser un número entero.';
  }
  return null;
}
