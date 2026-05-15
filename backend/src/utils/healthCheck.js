import dotenv from 'dotenv';
dotenv.config();

import prisma from '../config/database.js';
import redis from '../config/redis.js';

export const checkHealth = async () => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {}
  };

  // Check Database
  try {
    await prisma.$queryRaw`SELECT 1`;
    health.services.database = { status: 'connected', message: 'PostgreSQL is healthy' };
  } catch (error) {
    health.status = 'error';
    health.services.database = { status: 'disconnected', message: error.message };
  }

  // Check Redis
  try {
    await redis.ping();
    health.services.redis = { status: 'connected', message: 'Redis is healthy' };
  } catch (error) {
    health.status = 'error';
    health.services.redis = { status: 'disconnected', message: error.message };
  }

  return health;
};

// If running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  checkHealth()
    .then(health => {
      console.log('🏥 Health Check Results:\n');
      console.log(JSON.stringify(health, null, 2));
      
      if (health.status === 'ok') {
        console.log('\n✅ All services are healthy!');
        process.exit(0);
      } else {
        console.log('\n❌ Some services are unhealthy!');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('❌ Health check failed:', error);
      process.exit(1);
    });
}
