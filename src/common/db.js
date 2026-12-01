import { MongoClient } from 'mongodb';

let client;
let database;

export async function connectDB() {
  if (database) return database;

  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.DB_NAME || 'cine-db';

  if (!uri) {
    throw new Error('Falta MONGODB_URI. Configura la variable en el archivo .env.');
  }

  client = new MongoClient(uri);
  await client.connect();
  database = client.db(databaseName);
  await database.command({ ping: 1 });
  console.log(`Conexión a MongoDB Atlas exitosa. Base de datos: ${databaseName}`);
  return database;
}

export function getDB() {
  if (!database) {
    throw new Error('La base de datos todavía no está conectada.');
  }
  return database;
}

export async function closeDB() {
  if (client) {
    await client.close();
    client = undefined;
    database = undefined;
    console.log('Conexión con MongoDB Atlas cerrada.');
  }
}
