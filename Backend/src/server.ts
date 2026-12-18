import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/environment';

async function bootstrap() {
  try {
    await connectDatabase(env.MONGODB_URI);

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.info(
        `[Server] T.S Power Tools API running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}/api/v1`
      );
    });

    const shutdown = async (signal: string) => {
      console.info(`[Server] ${signal} received. Closing gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.info('[Server] Closed HTTP server and MongoDB connection.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Server] Startup failed:', error);
    process.exit(1);
  }
}

void bootstrap();
