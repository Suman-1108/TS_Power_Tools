import mongoose from 'mongoose';
import { env } from './environment';

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

let isListenersRegistered = false;

function registerConnectionListeners(): void {
  if (isListenersRegistered) return;
  isListenersRegistered = true;

  mongoose.connection.on('connected', () => {
    if (env.NODE_ENV !== 'test') {
      console.info('[MongoDB] Connected to database:', mongoose.connection.name);
    }
  });

  mongoose.connection.on('error', (error) => {
    console.error('[MongoDB] Connection error:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.NODE_ENV !== 'test') {
      console.warn('[MongoDB] Disconnected');
    }
  });
}

export async function connectDatabase(
  uri: string = env.MONGODB_URI,
  attempt = 1
): Promise<typeof mongoose> {
  registerConnectionListeners();

  try {
    return await mongoose.connect(uri, {
      dbName: 'ts_power_tools',
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 45000,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(
      `[MongoDB] Connection attempt ${attempt}/${MAX_RETRIES} failed: ${message}`
    );

    if (attempt < MAX_RETRIES) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return connectDatabase(uri, attempt + 1);
    }

    throw new Error(
      `Could not connect to MongoDB after ${MAX_RETRIES} attempts: ${message}`
    );
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
