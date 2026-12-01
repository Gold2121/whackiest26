#!/usr/bin/env node
/**
 * wHACKiest Commit Classifier - Pre-commit Hook
 * Automatically analyzes staged changes and suggests commit messages
 * using the wHACKiest commit convention.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// wHACKiest commit convention prefixes
const COMMIT_TYPES = {
  whack: {
    name: 'whack',
    description: 'New features',
    keywords: ['add', 'create', 'implement', 'new', 'feature', 'support', 'enable', 'introduce'],
    filePatterns: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.py', '**/*.java', '**/*.go', '**/*.rs'],
    excludePatterns: ['**/*.test.*', '**/*.spec.*', '**/__tests__/**', '**/__mocks__/**']
  },
  unbreak: {
    name: 'unbreak',
    description: 'Bug fixes',
    keywords: ['fix', 'resolve', 'repair', 'correct', 'patch', 'hotfix', 'bug', 'issue', 'error', 'crash', 'fail'],
    filePatterns: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.py', '**/*.java', '**/*.go', '**/*.rs'],
    excludePatterns: ['**/*.test.*', '**/*.spec.*']
  },
  polish: {
    name: 'polish',
    description: 'UI/UX improvements',
    keywords: ['improve', 'enhance', 'refine', 'polish', 'style', 'design', 'layout', 'ui', 'ux', 'css', 'scss', 'animation', 'transition', 'responsive', 'accessibility', 'a11y'],
    filePatterns: ['**/*.css', '**/*.scss', '**/*.sass', '**/*.less', '**/*.html', '**/*.vue', '**/*.svelte', '**/*.jsx', '**/*.tsx', '**/*.js', '**/*.ts'],
    excludePatterns: []
  },
  brainwave: {
    name: 'brainwave',
    description: 'AI/ML implementations',
    keywords: ['model', 'train', 'predict', 'inference', 'neural', 'ai', 'ml', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'sklearn', 'huggingface', 'transformer', 'llm', 'embedding', 'vector', 'dataset', 'pipeline'],
    filePatterns: ['**/*.py', '**/*.ipynb', '**/*.js', '**/*.ts'],
    excludePatterns: []
  },
  experiment: {
    name: 'experiment',
    description: 'Experiments and prototypes',
    keywords: ['experiment', 'prototype', 'poc', 'proof of concept', 'spike', 'research', 'explore', 'try', 'test approach', 'draft'],
    filePatterns: ['**/*'],
    excludePatterns: []
  },
  blueprint: {
    name: 'blueprint',
    description: 'Architecture and refactoring',
    keywords: ['refactor', 'restructure', 'reorganize', 'architecture', 'design pattern', 'clean up', 'modularize', 'decouple', 'extract', 'move', 'rename', 'migrate', 'upgrade'],
    filePatterns: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.py', '**/*.java', '**/*.go', '**/*.rs', '**/*.json', '**/*.yaml', '**/*.yml'],
    excludePatterns: ['**/*.test.*', '**/*.spec.*']
  },
  scribble: {
    name: 'scribble',
    description: 'Documentation',
    keywords: ['doc', 'document', 'readme', 'comment', 'guide', 'tutorial', 'example', 'changelog', 'license', 'contributing'],
    filePatterns: ['**/*.md', '**/*.txt', '**/*.rst', '**/*.adoc', '**/docs/**', '**/README*', '**/CHANGELOG*', '**/LICENSE*', '**/CONTRIBUTING*'],
    excludePatterns: []
  },
  tune: {
    name: 'tune',
    description: 'Performance improvements',
    keywords: ['optimize', 'performance', 'speed', 'fast', 'efficient', 'cache', 'memory', 'bundle', 'minify', 'compress', 'lazy', 'debounce', 'throttle', 'benchmark', 'profile'],
    filePatterns: ['**/*.js', '**/*.ts', '**/*.jsx', '**/*.tsx', '**/*.py', '**/*.java', '**/*.go', '**/*.rs', '**/*.json', '**/*.config.*'],
    excludePatterns: []
  },
  checkpoint: {
    name: 'checkpoint',
    description: 'Testing and validation',
    keywords: ['test', 'spec', 'coverage', 'unit', 'integration', 'e2e', 'cypress', 'playwright', 'jest', 'vitest', 'mocha', 'pytest', 'assert', 'mock', 'stub', 'fixture'],
    filePatterns: ['**/*.test.*', '**/*.spec.*', '**/__tests__/**', '**/__mocks__/**', '**/test/**', '**/tests/**', '**/e2e/**', '**/cypress/**', '**/playwright/**'],
    excludePatterns: []
  }
};

// Score thresholds
const MIN_CONFIDENCE = 0.3;
const AMBIGUITY_THRESHOLD = 0.15;

class CommitClassifier {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * Get staged files from git
   */
  getStagedFiles() {
    try {
      const output = execSync('git diff --cached --name-only', { encoding: 'utf-8' });
      return output.trim().split('\n').filter(f => f.length > 0);
    } catch (error) {
      console.error('Error getting staged files:', error.message);
      return [];
    }
  }

  /**
   * Get staged diff for a file
   */
  getFileDiff(file) {
    try {
      const output = execSync(`git diff --cached "${file}"`, { encoding: 'utf-8' });
      return output;
    } catch (error) {
      return '';
    }
  }

  /**
   * Get all staged diffs combined
   */
  getAllStagedDiff() {
    try {
      const output = execSync('git diff --cached', { encoding: 'utf-8' });
      return output;
    } catch (error) {
      return '';
    }
  }

  /**
   * Analyze file content for keywords
   */
  analyzeContent(content, keywords) {
    const lowerContent = content.toLowerCase();
    let score = 0;
    let matches = [];

    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const found = lowerContent.match(regex);
      if (found) {
        score += found.length;
        matches.push({ keyword, count: found.length });
      }
    }

    return { score, matches };
  }

  /**
   * Check if file matches patterns
   */
  matchesPattern(file, patterns) {
    if (!patterns || patterns.length === 0) return true;
    
    for (const pattern of patterns) {
      const regex = this.globToRegex(pattern);
      if (regex.test(file)) return true;
    }
    return false;
  }

  /**
   * Convert glob pattern to regex
   */
  globToRegex(glob) {
    const escaped = glob
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp(`^${escaped}$`, 'i');
  }

  /**
   * Check if file should be excluded
   */
  isExcluded(file, excludePatterns) {
    if (!excludePatterns || excludePatterns.length === 0) return false;
    
    for (const pattern of excludePatterns) {
      const regex = this.globToRegex(pattern);
      if (regex.test(file)) return true;
    }
    return false;
  }

  /**
   * Classify a single file
   */
  classifyFile(file, diff) {
    const scores = {};

    for (const [type, config] of Object.entries(COMMIT_TYPES)) {
      // Check if file matches patterns
      if (!this.matchesPattern(file, config.filePatterns)) {
        scores[type] = { score: 0, matches: [], reason: 'File pattern mismatch' };
        continue;
      }

      if (this.isExcluded(file, config.excludePatterns)) {
        scores[type] = { score: 0, matches: [], reason: 'File excluded' };
        continue;
      }

      // Analyze diff content
      const analysis = this.analyzeContent(diff, config.keywords);
      
      // Also check file name for hints
      const fileNameAnalysis = this.analyzeContent(file, config.keywords);
      
      const totalScore = analysis.score + fileNameAnalysis.score * 0.5;
      const allMatches = [...analysis.matches, ...fileNameAnalysis.matches];

      scores[type] = {
        score: totalScore,
        matches: allMatches,
        reason: totalScore > 0 ? 'Keyword match' : 'No relevant keywords found'
      };
    }

    return scores;
  }

  /**
   * Classify all staged changes
   */
  classifyChanges() {
    const files = this.getStagedFiles();
    
    if (files.length === 0) {
      return { type: null, description: '', confidence: 0, details: [] };
    }

    const allScores = {};
    const fileDetails = [];

    for (const file of files) {
      const diff = this.getFileDiff(file);
      const scores = this.classifyFile(file, diff);
      fileDetails.push({ file, scores });

      // Aggregate scores
      for (const [type, data] of Object.entries(scores)) {
        if (!allScores[type]) {
          allScores[type] = { score: 0, matches: [], files: [] };
        }
        allScores[type].score += data.score;
        allScores[type].matches.push(...data.matches);
        if (data.score > 0) {
          allScores[type].files.push(file);
        }
      }
    }

    // Find best match
    let bestType = null;
    let bestScore = 0;
    let secondBestScore = 0;

    for (const [type, data] of Object.entries(allScores)) {
      if (data.score > bestScore) {
        secondBestScore = bestScore;
        bestScore = data.score;
        bestType = type;
      } else if (data.score > secondBestScore) {
        secondBestScore = data.score;
      }
    }

    // Calculate confidence
    const totalScore = Object.values(allScores).reduce((sum, d) => sum + d.score, 0);
    const confidence = totalScore > 0 ? bestScore / totalScore : 0;

    // Check for ambiguity
    const isAmbiguous = (bestScore - secondBestScore) / bestScore < AMBIGUITY_THRESHOLD && bestScore > 0;

    // Generate description
    let description = '';
    if (bestType && bestScore > 0) {
      const config = COMMIT_TYPES[bestType];
      const topKeywords = allScores[bestType].matches
        .sort((a, b) => b.count - a.count)
        .slice(0, 3)
        .map(m => m.keyword);
      
      const actionVerb = topKeywords[0] || 'update';
      const affectedFiles = allScores[bestType].files.slice(0, 3);
      const fileNames = affectedFiles.map(f => path.basename(f)).join(', ');
      
      description = `${actionVerb} ${fileNames}`;
      if (affectedFiles.length > 3) {
        description += ` and ${affectedFiles.length - 3} more file(s)`;
      }
    }

    return {
      type: bestType && confidence >= MIN_CONFIDENCE ? bestType : null,
      description,
      confidence,
      isAmbiguous,
      allScores,
      fileDetails,
      totalFiles: files.length
    };
  }

  /**
   * Generate commit message
   */
  generateCommitMessage(classification) {
    if (!classification.type) {
      return 'chore: update files';
    }

    const prefix = classification.type;
    return `${prefix}: ${classification.description}`;
  }

  /**
   * Prompt user for confirmation
   */
  async promptUser(message, defaultValue = '') {
    return new Promise((resolve) => {
      const prompt = defaultValue ? `${message} [${defaultValue}]: ` : `${message}: `;
      this.rl.question(prompt, (answer) => {
        resolve(answer.trim() || defaultValue);
      });
    });
  }

  /**
   * Show classification details
   */
  showDetails(classification) {
    console.log('\n📊 Classification Analysis:');
    console.log('─'.repeat(50));
    
    for (const [type, data] of Object.entries(classification.allScores)) {
      if (data.score > 0) {
        const config = COMMIT_TYPES[type];
        const marker = type === classification.type ? '▶ ' : '  ';
        console.log(`${marker}${type.padEnd(12)} (${config.description}) - Score: ${data.score.toFixed(1)}`);
        if (data.matches.length > 0) {
          const keywords = data.matches
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(m => `${m.keyword}(${m.count})`)
            .join(', ');
          console.log(`    Keywords: ${keywords}`);
        }
        if (data.files.length > 0) {
          console.log(`    Files: ${data.files.slice(0, 3).join(', ')}${data.files.length > 3 ? '...' : ''}`);
        }
      }
    }
    
    console.log('─'.repeat(50));
    console.log(`Confidence: ${(classification.confidence * 100).toFixed(1)}%`);
    if (classification.isAmbiguous) {
      console.log('⚠️  Ambiguous classification - multiple categories detected');
    }
  }

  /**
   * Run the classifier
   */
  async run() {
    console.log('🔍 wHACKiest Commit Classifier');
    console.log('Analyzing staged changes...\n');

    const classification = this.classifyChanges();

    if (classification.totalFiles === 0) {
      console.log('No staged changes found.');
      process.exit(0);
    }

    console.log(`Found ${classification.totalFiles} staged file(s).`);

    this.showDetails(classification);

    const suggestedMessage = this.generateCommitMessage(classification);
    console.log(`\n💡 Suggested commit message:`);
    console.log(`   ${suggestedMessage}`);

    if (!classification.type || classification.confidence < MIN_CONFIDENCE) {
      console.log('\n⚠️  Low confidence classification. Please provide a custom message.');
    }

    // Get user input
    const userMessage = await this.promptUser('\nEnter commit message (or press Enter to accept)', suggestedMessage);

    // Validate format
    const commitRegex = /^(whack|unbreak|polish|brainwave|experiment|blueprint|scribble|tune|checkpoint): .+/;
    if (!commitRegex.test(userMessage)) {
      console.log('\n❌ Invalid format. Commit message must follow: <prefix>: <description>');
      console.log('Valid prefixes:', Object.keys(COMMIT_TYPES).join(', '));
      this.rl.close();
      process.exit(1);
    }

    // Write commit message to .git/COMMIT_EDITMSG for git to use
    const commitMsgPath = path.join(process.cwd(), '.git', 'COMMIT_EDITMSG');
    fs.writeFileSync(commitMsgPath, userMessage + '\n');

    console.log('\n✅ Commit message set successfully!');
    this.rl.close();
  }
}

// Run if executed directly
if (require.main === module) {
  const classifier = new CommitClassifier();
  classifier.run().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
}

module.exports = { CommitClassifier, COMMIT_TYPES };