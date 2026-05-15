import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Checking Library Management System Setup...\n');

// Load environment variables
dotenv.config();

const checks = {
  passed: 0,
  failed: 0,
  warnings: 0
};

function pass(message) {
  console.log(`✅ ${message}`);
  checks.passed++;
}

function fail(message) {
  console.log(`❌ ${message}`);
  checks.failed++;
}

function warn(message) {
  console.log(`⚠️  ${message}`);
  checks.warnings++;
}

// Check 1: Environment file
console.log('📋 Checking environment configuration...');
if (fs.existsSync(join(__dirname, '.env'))) {
  pass('.env file exists');
} else {
  fail('.env file not found - copy from .env.example');
}

// Check 2: Required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'REDIS_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET'
];

requiredEnvVars.forEach(varName => {
  if (process.env[varName]) {
    pass(`${varName} is set`);
  } else {
    fail(`${varName} is not set`);
  }
});

// Check 3: Optional but recommended
const optionalEnvVars = [
  'CLOUDINARY_CLOUD_NAME',
  'EMAIL_USER',
  'EMAIL_PASSWORD'
];

console.log('\n📋 Checking optional configuration...');
optionalEnvVars.forEach(varName => {
  if (process.env[varName] && !process.env[varName].includes('your_')) {
    pass(`${varName} is configured`);
  } else {
    warn(`${varName} not configured (some features may not work)`);
  }
});

// Check 4: Node modules
console.log('\n📦 Checking dependencies...');
if (fs.existsSync(join(__dirname, 'node_modules'))) {
  pass('node_modules directory exists');
} else {
  fail('node_modules not found - run: npm install');
}

// Check 5: Prisma
console.log('\n🗄️  Checking Prisma setup...');
if (fs.existsSync(join(__dirname, 'node_modules', '.prisma'))) {
  pass('Prisma client generated');
} else {
  warn('Prisma client not generated - run: npx prisma generate');
}

if (fs.existsSync(join(__dirname, 'prisma', 'schema.prisma'))) {
  pass('Prisma schema exists');
} else {
  fail('Prisma schema not found');
}

// Check 6: Source files
console.log('\n📁 Checking source files...');
const requiredDirs = [
  'src/config',
  'src/controllers',
  'src/middleware',
  'src/routes',
  'src/services',
  'src/utils'
];

requiredDirs.forEach(dir => {
  if (fs.existsSync(join(__dirname, dir))) {
    pass(`${dir} directory exists`);
  } else {
    fail(`${dir} directory not found`);
  }
});

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 Setup Check Summary:');
console.log(`✅ Passed: ${checks.passed}`);
console.log(`❌ Failed: ${checks.failed}`);
console.log(`⚠️  Warnings: ${checks.warnings}`);
console.log('='.repeat(50));

if (checks.failed > 0) {
  console.log('\n❌ Setup incomplete. Please fix the failed checks above.');
  console.log('📖 See TROUBLESHOOTING.md for help.');
  process.exit(1);
} else if (checks.warnings > 0) {
  console.log('\n⚠️  Setup complete with warnings. Some features may not work.');
  console.log('📖 See TROUBLESHOOTING.md for optional configuration.');
  process.exit(0);
} else {
  console.log('\n✅ Setup looks good! You can start the server with: npm run dev');
  process.exit(0);
}
