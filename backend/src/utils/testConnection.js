import dotenv from 'dotenv';
dotenv.config();

import prisma from '../config/database.js';
import redis from '../config/redis.js';

async function testConnections() {
  console.log('🔍 Testing connections...\n');
  
  // Test Database
  try {
    await prisma.$connect();
    console.log('✅ PostgreSQL connection successful');
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
  }
  
  // Test Redis
  try {
    await redis.ping();
    console.log('✅ Redis connection successful');
    redis.disconnect();
  } catch (error) {
    console.error('❌ Redis connection failed:', error.message);
  }
  
  console.log('\n✅ Connection tests completed');
  process.exit(0);
}

testConnections();
