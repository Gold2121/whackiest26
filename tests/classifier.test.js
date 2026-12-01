/**
 * Tests for wHACKiest Commit Classifier
 * Run with: node tests/classifier.test.js
 */

const { CommitClassifier, COMMIT_TYPES } = require('../scripts/commit-classifier.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Test utilities
const TEST_DIR = path.join(__dirname, '..', 'test-repo');
const CLASSIFIER_PATH = path.join(__dirname, '..', 'scripts', 'commit-classifier.js');

function setupTestRepo() {
  // Clean up any existing test repo
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  
  fs.mkdirSync(TEST_DIR, { recursive: true });
  
  // Initialize git repo
  execSync('git init', { cwd: TEST_DIR, stdio: 'ignore' });
  execSync('git config user.email "test@test.com"', { cwd: TEST_DIR, stdio: 'ignore' });
  execSync('git config user.name "Test User"', { cwd: TEST_DIR, stdio: 'ignore' });
  
  // Create initial commit
  fs.writeFileSync(path.join(TEST_DIR, 'README.md'), '# Test Repo\n');
  execSync('git add README.md', { cwd: TEST_DIR, stdio: 'ignore' });
  execSync('git commit -m "scribble: initial readme"', { cwd: TEST_DIR, stdio: 'ignore' });
}

function cleanupTestRepo() {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
}

function writeFile(relativePath, content) {
  const fullPath = path.join(TEST_DIR, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
  execSync(`git add "${relativePath}"`, { cwd: TEST_DIR, stdio: 'ignore' });
}

function runClassifier() {
  // Copy classifier to test repo's .whackiest folder
  const whackiestDir = path.join(TEST_DIR, '.whackiest');
  fs.mkdirSync(whackiestDir, { recursive: true });
  fs.copyFileSync(CLASSIFIER_PATH, path.join(whackiestDir, 'commit-classifier.js'));
  
  // Run classifier
  try {
    const output = execSync('node .whackiest/commit-classifier.js', { 
      cwd: TEST_DIR, 
      encoding: 'utf-8',
      timeout: 5000
    });
    return { success: true, output };
  } catch (error) {
    return { success: false, output: error.stdout || error.message, code: error.status };
  }
}

// Test cases
const tests = [
  {
    name: 'Feature detection (whack)',
    setup: () => {
      writeFile('src/features/auth/login.js', `
export function loginUser(credentials) {
  // Implement user login functionality
  return authenticate(credentials);
}

export function registerUser(userData) {
  // Create new user account
  return createUser(userData);
}
`);
    },
    expectedType: 'whack',
    expectedKeywords: ['login', 'register', 'auth']
  },
  {
    name: 'Bug fix detection (unbreak)',
    setup: () => {
      writeFile('src/services/api.js', `
// Fix: Resolve timeout issue in API client
export async function fetchData(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
`);
    },
    expectedType: 'unbreak',
    expectedKeywords: ['fix', 'timeout', 'resolve']
  },
  {
    name: 'UI/UX improvement detection (polish)',
    setup: () => {
      writeFile('src/components/Button/Button.styles.css', `
/* Improve button accessibility and visual design */
.button {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.button:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}

.button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
`);
    },
    expectedType: 'polish',
    expectedKeywords: ['improve', 'accessibility', 'design', 'focus']
  },
  {
    name: 'AI/ML detection (brainwave)',
    setup: () => {
      writeFile('src/ml/pipeline.js', `
import { Pipeline } from '@huggingface/transformers';

// Implement text classification pipeline
export class TextClassifier {
  constructor() {
    this.pipeline = null;
  }
  
  async initialize() {
    this.pipeline = await Pipeline('text-classification', 'distilbert-base-uncased');
  }
  
  async predict(text) {
    const results = await this.pipeline(text);
    return results[0];
  }
  
  async embed(texts) {
    // Generate embeddings for semantic search
    const embedder = await Pipeline('feature-extraction', 'sentence-transformers/all-MiniLM-L6-v2');
    return embedder(texts, { pooling: 'mean', normalize: true });
  }
}
`);
    },
    expectedType: 'brainwave',
    expectedKeywords: ['pipeline', 'transformer', 'embedding', 'classification']
  },
  {
    name: 'Experiment detection (experiment)',
    setup: () => {
      writeFile('experiments/spike-auth-approach.js', `
// Experiment: Spike new authentication approach
// Proof of concept for passwordless auth

export async function spikeAuth() {
  // Try magic link authentication
  // This is a research spike to evaluate feasibility
  
  // Prototype implementation
  return {
    sendMagicLink: async (email) => { /* implementation */ },
    verifyToken: async (token) => { /* implementation */ }
  };
}
`);
    },
    expectedType: 'experiment',
    expectedKeywords: ['experiment', 'spike', 'proof of concept', 'prototype', 'feasibility', 'research']
  },
  {
    name: 'Refactoring detection (blueprint)',
    setup: () => {
      writeFile('src/architecture/services.js', `
// Refactor: Restructure service layer for better modularity
// Extract common functionality into base service

export class BaseService {
  constructor(dependencies) {
    this.db = dependencies.db;
    this.cache = dependencies.cache;
    this.logger = dependencies.logger;
  }
  
  async findById(id) {
    const cached = await this.cache.get(id);
    if (cached) return cached;
    
    const result = await this.db.findById(id);
    await this.cache.set(id, result);
    return result;
  }
}

export class UserService extends BaseService {
  // User-specific logic
}

export class OrderService extends BaseService {
  // Order-specific logic
}
`);
    },
    expectedType: 'blueprint',
    expectedKeywords: ['refactor', 'restructure', 'modular', 'extract', 'base']
  },
  {
    name: 'Documentation detection (scribble)',
    setup: () => {
      writeFile('docs/api/authentication.md', `
# Authentication API

## Overview
This guide covers the authentication endpoints.

## Login
POST /api/auth/login

## Register
POST /api/auth/register

## Refresh Token
POST /api/auth/refresh
`);
    },
    expectedType: 'scribble',
    expectedKeywords: ['doc', 'guide', 'api', 'authentication']
  },
  {
    name: 'Performance detection (tune)',
    setup: () => {
      writeFile('src/utils/cache.js', `
// Optimize: Add LRU cache for expensive computations

class LRUCache {
  constructor(maxSize = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }
  
  get(key) {
    if (!this.cache.has(key)) return null;
    
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value); // Move to end (most recent)
    return value;
  }
  
  set(key, value) {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}

export const computationCache = new LRUCache(50);
`);
    },
    expectedType: 'tune',
    expectedKeywords: ['optimize', 'cache', 'lru', 'performance', 'computation']
  },
  {
    name: 'Testing detection (checkpoint)',
    setup: () => {
      writeFile('tests/integration/auth.test.js', `
import { describe, it, expect, beforeEach } from 'vitest';
import { loginUser, registerUser } from '../../src/features/auth/login.js';

// Integration tests for authentication flow
describe('Authentication', () => {
  beforeEach(() => {
    // Setup test database
  });
  
  it('should login valid user', async () => {
    const result = await loginUser({ email: 'test@test.com', password: 'password' });
    expect(result).toHaveProperty('token');
  });
  
  it('should reject invalid credentials', async () => {
    await expect(loginUser({ email: 'test@test.com', password: 'wrong' }))
      .rejects.toThrow('Invalid credentials');
  });
  
  it('should register new user', async () => {
    const user = await registerUser({ email: 'new@test.com', password: 'password' });
    expect(user).toHaveProperty('id');
  });
});
`);
    },
    expectedType: 'checkpoint',
    expectedKeywords: ['test', 'integration', 'describe', 'expect', 'login', 'register']
  }
];

// Run tests
async function runTests() {
  console.log('🧪 wHACKiest Commit Classifier Tests\n');
  console.log('='.repeat(60));
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    console.log(`\n📋 Test: ${test.name}`);
    
    try {
      setupTestRepo();
      test.setup();
      
      const result = runClassifier();
      
      if (!result.success) {
        console.log(`   ❌ FAILED - Classifier error: ${result.output}`);
        failed++;
        continue;
      }
      
      // Parse output for suggested message
      const output = result.output;
      const suggestedMatch = output.match(/Suggested commit message:\s+(.+)/);
      
      if (!suggestedMatch) {
        console.log(`   ❌ FAILED - No suggestion found`);
        console.log(`   Output: ${output.substring(0, 200)}`);
        failed++;
        continue;
      }
      
      const suggestedMessage = suggestedMatch[1].trim();
      const typeMatch = suggestedMessage.match(/^(\w+):/);
      const detectedType = typeMatch ? typeMatch[1] : null;
      
      console.log(`   Suggested: ${suggestedMessage}`);
      console.log(`   Expected type: ${test.expectedType}`);
      console.log(`   Detected type: ${detectedType}`);
      
      if (detectedType === test.expectedType) {
        console.log(`   ✅ PASSED`);
        passed++;
      } else {
        console.log(`   ❌ FAILED - Wrong classification`);
        failed++;
      }
      
    } catch (error) {
      console.log(`   ❌ FAILED - Error: ${error.message}`);
      failed++;
    } finally {
      cleanupTestRepo();
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
  console.log(`Success rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed > 0) {
    process.exit(1);
  }
}

// Test COMMIT_TYPES constant
function testCommitTypes() {
  console.log('\n📋 Testing COMMIT_TYPES constant...');
  
  const expectedTypes = ['whack', 'unbreak', 'polish', 'brainwave', 'experiment', 'blueprint', 'scribble', 'tune', 'checkpoint'];
  
  for (const type of expectedTypes) {
    if (!COMMIT_TYPES[type]) {
      console.log(`   ❌ Missing type: ${type}`);
      return false;
    }
    if (!COMMIT_TYPES[type].keywords || COMMIT_TYPES[type].keywords.length === 0) {
      console.log(`   ❌ No keywords for: ${type}`);
      return false;
    }
  }
  
  console.log(`   ✅ All ${expectedTypes.length} commit types defined with keywords`);
  return true;
}

// Run all tests
console.log('Starting wHACKiest Commit Classifier Tests...\n');

const typesOk = testCommitTypes();
if (!typesOk) {
  console.log('❌ COMMIT_TYPES validation failed');
  process.exit(1);
}

runTests().catch(err => {
  console.error('Test runner error:', err);
  process.exit(1);
});