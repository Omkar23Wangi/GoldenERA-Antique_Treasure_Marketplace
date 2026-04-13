import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Extend global with our mongoose cache
declare global {
  var mongoose: MongooseCache | undefined;
}

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

// Only initialize cache in server environment
let cached: MongooseCache | undefined;

if (!isBrowser) {
  // Initialize cache
  if (!globalThis.mongoose) {
    globalThis.mongoose = { conn: null, promise: null };
  }
  cached = globalThis.mongoose;
}

async function connectToDatabase() {
  // Don't connect in browser environment
  if (isBrowser) {
    throw new Error('MongoDB connection should only be used server-side');
  }

  // Check for MONGODB_URI when we actually need it
  const MONGODB_URI = process.env.MONGODB_URI;
  
  if (!MONGODB_URI) {
    // More descriptive error message
    const envKeys = Object.keys(process.env);
    console.error('Available environment variables:', envKeys.filter(key => key.includes('MONGO') || key.includes('DB')));
    
    throw new Error(
      'Please define the MONGODB_URI environment variable inside .env.local\n' +
      'Current process.env.MONGODB_URI value: ' + (process.env.MONGODB_URI ? 'SET' : 'UNSET')
    );
  }

  if (cached && cached.conn) {
    return cached.conn;
  }

  if (cached && !cached.promise) {
    const opts = {
      bufferCommands: false,
      // Ensure we connect to the intended database
      dbName: process.env.MONGODB_DB_NAME || 'goldenera',
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    if (cached) {
      cached.conn = await cached.promise;
    }
  } catch (e) {
    if (cached) {
      cached.promise = null;
    }
    throw e;
  }

  return cached?.conn || null;
}

export default connectToDatabase;