/**
 * wHACKiest Brownie Challenge 1 - Main Entry Point
 * Intelligent Commit Classification & Personalized README Generation
 */

const { CommitClassifier, COMMIT_TYPES } = require('./scripts/commit-classifier.js');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class WhackiestChallenge {
  constructor(options = {}) {
    this.repoRoot = options.repoRoot || process.cwd();
    this.classifier = new CommitClassifier();
  }

  /**
   * Install pre-commit hook in current repository
   */
  installHook() {
    try {
      const installScript = path.join(__dirname, 'scripts', 'install-hook.js');
      execSync(`node "${installScript}"`, { 
        cwd: this.repoRoot, 
        stdio: 'inherit' 
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Uninstall pre-commit hook
   */
  uninstallHook() {
    try {
      const installScript = path.join(__dirname, 'scripts', 'install-hook.js');
      execSync(`node "${installScript}" --uninstall`, { 
        cwd: this.repoRoot, 
        stdio: 'inherit' 
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Classify current staged changes
   */
  async classifyChanges() {
    // Temporarily change to repo root
    const originalCwd = process.cwd();
    process.chdir(this.repoRoot);
    
    try {
      const classification = this.classifier.classifyChanges();
      const suggestedMessage = this.classifier.generateCommitMessage(classification);
      
      return {
        success: true,
        classification,
        suggestedMessage
      };
    } finally {
      process.chdir(originalCwd);
    }
  }

  /**
   * Analyze repository for README generation
   */
  analyzeRepository() {
    try {
      const analyzeScript = path.join(__dirname, '.github', 'actions', 'readme-generator', 'analyze.js');
      const output = execSync(`node "${analyzeScript}" "${this.repoRoot}"`, { 
        encoding: 'utf-8' 
      });
      return { success: true, analysis: JSON.parse(output) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate README for repository
   */
  generateReadme(projectType) {
    try {
      const generateScript = path.join(__dirname, '.github', 'actions', 'readme-generator', 'generate.js');
      const output = execSync(`node "${generateScript}" "${this.repoRoot}" "${projectType}"`, { 
        encoding: 'utf-8' 
      });
      return { success: true, readme: output };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Full workflow: analyze and generate README
   */
  generatePersonalizedReadme() {
    const analysisResult = this.analyzeRepository();
    if (!analysisResult.success) {
      return analysisResult;
    }

    const projectType = analysisResult.analysis.projectType;
    const generateResult = this.generateReadme(projectType);
    
    if (!generateResult.success) {
      return generateResult;
    }

    // Write README to repo
    const readmePath = path.join(this.repoRoot, 'README.md');
    fs.writeFileSync(readmePath, generateResult.readme);

    return {
      success: true,
      projectType,
      analysis: analysisResult.analysis,
      readmePath
    };
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const challenge = new WhackiestChallenge();

  switch (command) {
    case 'install':
      console.log('🔧 Installing wHACKiest pre-commit hook...');
      const installResult = challenge.installHook();
      console.log(installResult.success ? '✅ Hook installed!' : `❌ Failed: ${installResult.error}`);
      break;

    case 'uninstall':
      console.log('🗑️ Uninstalling wHACKiest pre-commit hook...');
      const uninstallResult = challenge.uninstallHook();
      console.log(uninstallResult.success ? '✅ Hook removed!' : `❌ Failed: ${uninstallResult.error}`);
      break;

    case 'classify':
      console.log('🔍 Classifying staged changes...');
      const classifyResult = await challenge.classifyChanges();
      if (classifyResult.success) {
        console.log('\n📊 Classification Result:');
        console.log(`   Type: ${classifyResult.classification.type || 'unknown'}`);
        console.log(`   Confidence: ${(classifyResult.classification.confidence * 100).toFixed(1)}%`);
        console.log(`   Suggested: ${classifyResult.suggestedMessage}`);
      } else {
        console.log(`❌ Failed: ${classifyResult.error}`);
      }
      break;

    case 'analyze':
      console.log('🧠 Analyzing repository...');
      const analyzeResult = challenge.analyzeRepository();
      if (analyzeResult.success) {
        console.log('\n📋 Analysis Result:');
        console.log(JSON.stringify(analyzeResult.analysis, null, 2));
      } else {
        console.log(`❌ Failed: ${analyzeResult.error}`);
      }
      break;

    case 'readme':
      const projectType = args[1];
      console.log('📝 Generating README...');
      const readmeResult = challenge.generateReadme(projectType);
      if (readmeResult.success) {
        console.log('\n📄 Generated README:');
        console.log(readmeResult.readme);
      } else {
        console.log(`❌ Failed: ${readmeResult.error}`);
      }
      break;

    case 'generate-readme':
    case 'auto-readme':
      console.log('🤖 Auto-generating personalized README...');
      const autoResult = challenge.generatePersonalizedReadme();
      if (autoResult.success) {
        console.log(`\n✅ README generated for ${autoResult.projectType} project!`);
        console.log(`   Saved to: ${autoResult.readmePath}`);
      } else {
        console.log(`❌ Failed: ${autoResult.error}`);
      }
      break;

    case 'test':
      console.log('🧪 Running tests...');
      execSync('node tests/classifier.test.js', { stdio: 'inherit' });
      break;

    default:
      console.log(`
🧠 wHACKiest Brownie Challenge 1
Intelligent Commit Classification & Personalized README Generation

Usage:
  whackiest <command> [options]

Commands:
  install           Install pre-commit hook
  uninstall         Remove pre-commit hook
  classify          Classify staged changes
  analyze           Analyze repository structure
  readme <type>     Generate README for project type
  auto-readme       Auto-detect type and generate README
  test              Run test suite

Project Types:
  web-app, backend-api, dev-tool, ai-ml, fintech, mobile-app,
  library-sdk, game, data-science, documentation

Examples:
  whackiest install
  whackiest classify
  whackiest auto-readme
  whackiest readme web-app
  whackiest test
      `);
  }
}

// Export for programmatic use
module.exports = { WhackiestChallenge, COMMIT_TYPES };

// Run CLI if executed directly
if (require.main === module) {
  main().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
}