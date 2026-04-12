import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

let db = null;
let memoryServer = null;

const DEFAULT_LOCAL_URI = 'mongodb://127.0.0.1:27017';

export async function connectDB() {
  let uri = process.env.MONGODB_URI?.trim();
  let usingMemory = false;

  if (uri === 'memory') {
    usingMemory = true;
    console.warn(
      '\n⚠️  MONGODB_URI=memory — moods, habits, and chat history are NOT saved after you stop the server.\n' +
        '   For real persistence, use local MongoDB or Atlas (see server/.env.example).\n'
    );
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  } else if (!uri) {
    uri = DEFAULT_LOCAL_URI;
    console.log(
      `MONGODB_URI not set — using ${DEFAULT_LOCAL_URI} (data persists if MongoDB is running locally).\n` +
        '   Copy server/.env.example to server/.env to set a different URI or use Atlas.\n'
    );
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  db = client.db('empathetic-ai');
  if (usingMemory) {
    console.log('Connected (in-memory database).');
  } else {
    console.log('MongoDB connected — data is stored on disk for this database.');
  }
  return db;
}

export function getDB() {
  return db;
}
