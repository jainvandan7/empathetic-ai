import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

let db = null;
let memoryServer = null;

export async function connectDB() {
  let uri = process.env.MONGODB_URI;

  if (!uri || uri === 'memory') {
    console.log('Using in-memory MongoDB (data is lost on restart)');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  db = client.db('empathetic-ai');
  console.log('MongoDB connected - data will persist');
  return db;
}

export function getDB() {
  return db;
}
