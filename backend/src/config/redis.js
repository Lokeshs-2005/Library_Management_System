import Redis from 'ioredis';

let redis;
let redisAvailable = false;

try {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) {
        console.warn('⚠️  Redis not available - using in-memory fallback');
        return null; // Stop retrying
      }
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    lazyConnect: true,
  });

  redis.on('connect', () => {
    console.log('✅ Redis connected');
    redisAvailable = true;
  });

  redis.on('error', (err) => {
    console.warn('⚠️  Redis error:', err.message);
    redisAvailable = false;
  });

  // Try to connect
  redis.connect().catch(() => {
    console.warn('⚠️  Redis not available - using in-memory fallback');
    redisAvailable = false;
  });
} catch (error) {
  console.warn('⚠️  Redis initialization failed - using in-memory fallback');
  redisAvailable = false;
}

// In-memory fallback for development without Redis
const memoryStore = new Map();

const redisWrapper = {
  async get(key) {
    if (redisAvailable && redis) {
      try {
        return await redis.get(key);
      } catch (error) {
        console.warn('Redis get failed, using memory store');
      }
    }
    return memoryStore.get(key);
  },
  
  async set(key, value, ...args) {
    if (redisAvailable && redis) {
      try {
        return await redis.set(key, value, ...args);
      } catch (error) {
        console.warn('Redis set failed, using memory store');
      }
    }
    memoryStore.set(key, value);
    // Handle EX (expiration) in memory
    if (args[0] === 'EX' && args[1]) {
      setTimeout(() => memoryStore.delete(key), args[1] * 1000);
    }
    return 'OK';
  },
  
  async del(key) {
    if (redisAvailable && redis) {
      try {
        return await redis.del(key);
      } catch (error) {
        console.warn('Redis del failed, using memory store');
      }
    }
    return memoryStore.delete(key);
  },
  
  async ping() {
    if (redisAvailable && redis) {
      return await redis.ping();
    }
    return 'PONG';
  },
  
  disconnect() {
    if (redis) {
      redis.disconnect();
    }
    memoryStore.clear();
  }
};

export default redisWrapper;
