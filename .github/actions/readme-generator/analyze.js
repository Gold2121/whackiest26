#!/usr/bin/env node
/**
 * Repository Analyzer for wHACKiest README Generator
 * Analyzes repository structure, files, and content to determine:
 * - Project type/category
 * - Technologies used
 * - Key features
 * - Existing documentation
 */

const fs = require('fs');
const path = require('path');
const ignore = require('ignore');
const yaml = require('js-yaml');

const REPO_ROOT = process.argv[2] || process.cwd();

// Project type definitions
const PROJECT_TYPES = {
  'ai-ml': {
    name: 'AI/ML Project',
    indicators: {
      files: ['requirements.txt', 'pyproject.toml', 'setup.py', 'environment.yml', 'conda.yaml'],
      patterns: ['**/*.ipynb', '**/model*.py', '**/train*.py', '**/inference*.py', '**/pipeline*.py'],
      keywords: ['tensorflow', 'pytorch', 'torch', 'keras', 'sklearn', 'scikit-learn', 'huggingface', 'transformers', 'openai', 'langchain', 'llm', 'embedding', 'vector', 'dataset', 'training', 'inference', 'model', 'neural', 'deep learning', 'machine learning'],
      configs: ['wandb', 'mlflow', 'tensorboard', 'hydra', 'omegaconf']
    },
    sections: ['overview', 'installation', 'usage', 'models', 'datasets', 'training', 'evaluation', 'inference', 'api', 'contributing', 'license']
  },
  'fintech': {
    name: 'FinTech Application',
    indicators: {
      files: ['package.json', 'pom.xml', 'build.gradle', 'go.mod', 'Cargo.toml'],
      patterns: ['**/payment*', '**/transaction*', '**/ledger*', '**/wallet*', '**/banking*', '**/exchange*'],
      keywords: ['payment', 'transaction', 'ledger', 'wallet', 'banking', 'exchange', 'trading', 'portfolio', 'compliance', 'kyc', 'aml', 'pci', 'encryption', 'audit', 'reconciliation', 'settlement', 'clearing'],
      configs: ['stripe', 'plaid', 'adyen', 'square', 'braintree']
    },
    sections: ['overview', 'features', 'architecture', 'security', 'compliance', 'installation', 'configuration', 'api', 'testing', 'deployment', 'monitoring', 'contributing', 'license']
  },
  'web-app': {
    name: 'Web Application',
    indicators: {
      files: ['package.json', 'next.config.js', 'nuxt.config.ts', 'vite.config.ts', 'webpack.config.js', 'angular.json'],
      patterns: ['**/pages/**', '**/components/**', '**/app/**', '**/src/**', '**/public/**'],
      keywords: ['react', 'vue', 'angular', 'svelte', 'next', 'nuxt', 'remix', 'astro', 'frontend', 'ui', 'dashboard', 'admin', 'authentication', 'authorization', 'routing', 'state management'],
      configs: ['tailwind', 'styled-components', 'emotion', 'chakra', 'mui', 'antd', 'bootstrap']
    },
    sections: ['overview', 'features', 'tech-stack', 'installation', 'development', 'building', 'deployment', 'environment', 'testing', 'project-structure', 'contributing', 'license']
  },
  'dev-tool': {
    name: 'Developer Tool',
    indicators: {
      files: ['package.json', 'Cargo.toml', 'go.mod', 'pyproject.toml', 'setup.py', 'pubspec.yaml'],
      patterns: ['**/cli/**', '**/bin/**', '**/commands/**', '**/*.cli.*'],
      keywords: ['cli', 'command', 'tool', 'utility', 'generator', 'builder', 'linter', 'formatter', 'bundler', 'compiler', 'transpiler', 'plugin', 'extension', 'scaffold', 'boilerplate', 'automation'],
      configs: ['commander', 'yargs', 'clap', 'cobra', 'click', 'typer', 'argparse']
    },
    sections: ['overview', 'installation', 'quick-start', 'commands', 'configuration', 'examples', 'integrations', 'api', 'contributing', 'license']
  },
  'mobile-app': {
    name: 'Mobile Application',
    indicators: {
      files: ['package.json', 'pubspec.yaml', 'build.gradle', 'Podfile', 'xcodeproj', 'xcworkspace'],
      patterns: ['**/android/**', '**/ios/**', '**/lib/**', '**/src/**'],
      keywords: ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios', 'mobile', 'app', 'expo', 'capacitor', 'ionic'],
      configs: ['expo', 'fastlane', 'eas', 'codemagic']
    },
    sections: ['overview', 'features', 'screenshots', 'installation', 'development', 'building', 'testing', 'deployment', 'architecture', 'contributing', 'license']
  },
  'backend-api': {
    name: 'Backend API Service',
    indicators: {
      files: ['package.json', 'go.mod', 'Cargo.toml', 'pom.xml', 'build.gradle', 'requirements.txt', 'pyproject.toml'],
      patterns: ['**/routes/**', '**/controllers/**', '**/handlers/**', '**/middleware/**', '**/services/**', '**/models/**', '**/database/**', '**/migrations/**'],
      keywords: ['api', 'rest', 'graphql', 'grpc', 'websocket', 'server', 'backend', 'microservice', 'database', 'orm', 'migration', 'authentication', 'authorization', 'rate limiting', 'caching'],
      configs: ['express', 'fastify', 'nestjs', 'koa', 'gin', 'echo', 'fiber', 'actix', 'axum', 'spring', 'fastapi', 'django', 'flask']
    },
    sections: ['overview', 'architecture', 'api-reference', 'installation', 'configuration', 'database', 'authentication', 'deployment', 'monitoring', 'testing', 'contributing', 'license']
  },
  'library-sdk': {
    name: 'Library/SDK',
    indicators: {
      files: ['package.json', 'Cargo.toml', 'go.mod', 'pyproject.toml', 'setup.py', 'pom.xml', 'build.gradle'],
      patterns: ['**/src/**', '**/lib/**', '**/include/**', '**/types/**'],
      keywords: ['library', 'sdk', 'package', 'module', 'export', 'api', 'interface', 'types', 'client', 'wrapper', 'binding'],
      configs: ['typescript', 'tsup', 'rollup', 'esbuild', 'cargo', 'setuptools', 'poetry']
    },
    sections: ['overview', 'installation', 'quick-start', 'api-reference', 'examples', 'configuration', 'typescript', 'versioning', 'contributing', 'license']
  },
  'game': {
    name: 'Game',
    indicators: {
      files: ['package.json', 'Cargo.toml', 'go.mod', 'pyproject.toml', 'project.godot', 'Game.csproj', 'build.gradle'],
      patterns: ['**/assets/**', '**/scenes/**', '**/scripts/**', '**/prefabs/**', '**/levels/**'],
      keywords: ['game', 'engine', 'unity', 'godot', 'unreal', 'phaser', 'pixi', 'three.js', 'bevy', 'macroquad', 'ggez', 'render', 'physics', 'entity', 'component', 'system', 'ecs'],
      configs: ['unity', 'godot', 'unreal', 'bevy', 'phaser']
    },
    sections: ['overview', 'features', 'screenshots', 'installation', 'controls', 'development', 'building', 'architecture', 'assets', 'contributing', 'license']
  },
  'data-science': {
    name: 'Data Science Project',
    indicators: {
      files: ['requirements.txt', 'pyproject.toml', 'environment.yml', 'setup.py'],
      patterns: ['**/*.ipynb', '**/notebooks/**', '**/data/**', '**/analysis/**', '**/visualization/**'],
      keywords: ['pandas', 'numpy', 'matplotlib', 'seaborn', 'plotly', 'jupyter', 'notebook', 'analysis', 'visualization', 'statistics', 'exploratory', 'etl', 'pipeline', 'dashboard'],
      configs: ['jupyter', 'streamlit', 'dash', 'panel', 'voila']
    },
    sections: ['overview', 'installation', 'data', 'analysis', 'visualization', 'results', 'reproducibility', 'contributing', 'license']
  },
  'documentation': {
    name: 'Documentation Site',
    indicators: {
      files: ['docusaurus.config.js', 'mkdocs.yml', 'vitepress.config.ts', 'docsify.config.js', 'gitbook.yaml'],
      patterns: ['**/docs/**', '**/content/**', '**/*.md', '**/*.mdx'],
      keywords: ['documentation', 'docs', 'guide', 'tutorial', 'reference', 'api-docs', 'changelog'],
      configs: ['docusaurus', 'mkdocs', 'vitepress', 'docsify', 'gitbook', 'nextra']
    },
    sections: ['overview', 'getting-started', 'guides', 'reference', 'contributing', 'license']
  }
};

// Technology detection patterns
const TECH_PATTERNS = {
  languages: {
    'JavaScript': ['*.js', '*.jsx', '*.mjs', '*.cjs'],
    'TypeScript': ['*.ts', '*.tsx', '*.mts', '*.cts'],
    'Python': ['*.py', '*.pyx', '*.pyi'],
    'Java': ['*.java'],
    'Go': ['*.go'],
    'Rust': ['*.rs'],
    'C#': ['*.cs'],
    'C++': ['*.cpp', '*.cc', '*.cxx', '*.hpp', '*.h'],
    'C': ['*.c', '*.h'],
    'Swift': ['*.swift'],
    'Kotlin': ['*.kt', '*.kts'],
    'Dart': ['*.dart'],
    'Ruby': ['*.rb'],
    'PHP': ['*.php'],
    'Lua': ['*.lua'],
    'R': ['*.r', '*.R'],
    'Shell': ['*.sh', '*.bash', '*.zsh'],
    'SQL': ['*.sql'],
    'HTML': ['*.html', '*.htm'],
    'CSS': ['*.css', '*.scss', '*.sass', '*.less'],
    'Vue': ['*.vue'],
    'Svelte': ['*.svelte'],
    'Astro': ['*.astro']
  },
  frameworks: {
    'React': ['react', 'next', 'gatsby', 'remix', 'react-native'],
    'Vue': ['vue', 'nuxt', 'vitepress'],
    'Angular': ['@angular', 'angular'],
    'Svelte': ['svelte', 'sveltekit'],
    'Astro': ['astro'],
    'Next.js': ['next'],
    'Nuxt': ['nuxt'],
    'Remix': ['@remix-run', 'remix'],
    'Gatsby': ['gatsby'],
    'Express': ['express'],
    'Fastify': ['fastify'],
    'NestJS': ['@nestjs', 'nest'],
    'Koa': ['koa'],
    'Hono': ['hono'],
    'FastAPI': ['fastapi'],
    'Django': ['django'],
    'Flask': ['flask'],
    'Spring Boot': ['spring-boot', 'springboot'],
    'Gin': ['gin-gonic/gin'],
    'Echo': ['labstack/echo'],
    'Fiber': ['gofiber/fiber'],
    'Actix': ['actix-web'],
    'Axum': ['axum'],
    'Bevy': ['bevy'],
    'Unity': ['unity'],
    'Godot': ['godot'],
    'Unreal': ['unreal'],
    'Phaser': ['phaser'],
    'PixiJS': ['pixi.js', 'pixijs'],
    'Three.js': ['three'],
    'TensorFlow': ['tensorflow'],
    'PyTorch': ['torch'],
    'Keras': ['keras'],
    'Scikit-learn': ['scikit-learn', 'sklearn'],
    'Hugging Face': ['transformers', 'huggingface'],
    'LangChain': ['langchain'],
    'LlamaIndex': ['llama-index', 'llamaindex'],
    'Jupyter': ['jupyter', 'ipykernel'],
    'Streamlit': ['streamlit'],
    'Docusaurus': ['docusaurus'],
    'VitePress': ['vitepress'],
    'MkDocs': ['mkdocs'],
    'Tailwind CSS': ['tailwindcss'],
    'Styled Components': ['styled-components'],
    'Emotion': ['@emotion'],
    'Chakra UI': ['@chakra-ui'],
    'MUI': ['@mui'],
    'Ant Design': ['antd'],
    'Bootstrap': ['bootstrap'],
    'Testing Library': ['@testing-library'],
    'Jest': ['jest'],
    'Vitest': ['vitest'],
    'Cypress': ['cypress'],
    'Playwright': ['playwright'],
    'Pytest': ['pytest'],
    'ESLint': ['eslint'],
    'Prettier': ['prettier'],
    'TypeScript': ['typescript'],
    'Webpack': ['webpack'],
    'Vite': ['vite'],
    'Rollup': ['rollup'],
    'esbuild': ['esbuild'],
    'Turbo': ['turbo'],
    'Nx': ['nx'],
    'Docker': ['dockerfile', 'docker-compose'],
    'Kubernetes': ['kubernetes', 'k8s'],
    'GitHub Actions': ['.github/workflows'],
    'GitLab CI': ['.gitlab-ci.yml'],
    'CircleCI': ['.circleci'],
    'Jenkins': ['Jenkinsfile'],
    'Terraform': ['*.tf'],
    'Ansible': ['*.yml', 'ansible']
  },
  databases: {
    'PostgreSQL': ['postgres', 'pg'],
    'MySQL': ['mysql'],
    'MongoDB': ['mongodb', 'mongoose'],
    'Redis': ['redis', 'ioredis'],
    'SQLite': ['sqlite', 'better-sqlite3'],
    'Supabase': ['supabase'],
    'Firebase': ['firebase'],
    'PlanetScale': ['planetscale'],
    'Prisma': ['prisma'],
    'Drizzle': ['drizzle-orm'],
    'TypeORM': ['typeorm'],
    'Sequelize': ['sequelize'],
    'Knex': ['knex'],
    'SQLAlchemy': ['sqlalchemy'],
    'Django ORM': ['django.db'],
    'GORM': ['gorm.io'],
    'Ent': ['entgo.io/ent'],
    'SeaORM': ['sea-orm'],
    'Diesel': ['diesel'],
    'MongoEngine': ['mongoengine']
  },
  cloud: {
    'AWS': ['aws', 'amazon web services'],
    'GCP': ['gcp', 'google cloud'],
    'Azure': ['azure'],
    'Vercel': ['vercel'],
    'Netlify': ['netlify'],
    'Railway': ['railway'],
    'Render': ['render'],
    'Fly.io': ['fly.io', 'flyio'],
    'Cloudflare': ['cloudflare', 'workers'],
    'DigitalOcean': ['digitalocean'],
    'Heroku': ['heroku']
  }
};

class RepositoryAnalyzer {
  constructor(repoRoot) {
    this.repoRoot = repoRoot;
    this.ig = ignore();
    this.loadGitignore();
    this.files = [];
    this.contentCache = new Map();
  }

  loadGitignore() {
    const gitignorePath = path.join(this.repoRoot, '.gitignore');
    if (fs.existsSync(gitignorePath)) {
      const content = fs.readFileSync(gitignorePath, 'utf-8');
      this.ig.add(content);
    }
    // Always ignore these
    this.ig.add('.git');
    this.ig.add('node_modules');
    this.ig.add('dist');
    this.ig.add('build');
    this.ig.add('*.log');
    this.ig.add('.DS_Store');
    this.ig.add('coverage');
    this.ig.add('.nyc_output');
    this.ig.add('*.min.js');
    this.ig.add('*.min.css');
  }

  shouldIgnore(file) {
    const relative = path.relative(this.repoRoot, file);
    return this.ig.ignores(relative);
  }

  scanFiles() {
    const scanDir = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (this.shouldIgnore(fullPath)) continue;
        
        if (entry.isDirectory()) {
          scanDir(fullPath);
        } else if (entry.isFile()) {
          this.files.push(fullPath);
        }
      }
    };
    
    scanDir(this.repoRoot);
    return this.files;
  }

  readFile(file) {
    if (this.contentCache.has(file)) {
      return this.contentCache.get(file);
    }
    try {
      const content = fs.readFileSync(file, 'utf-8');
      this.contentCache.set(file, content);
      return content;
    } catch {
      return '';
    }
  }

  getFileExtension(file) {
    return path.extname(file).toLowerCase();
  }

  detectLanguages() {
    const languages = new Set();
    for (const [lang, patterns] of Object.entries(TECH_PATTERNS.languages)) {
      for (const file of this.files) {
        const ext = this.getFileExtension(file);
        if (patterns.some(p => p === `*${ext}` || file.endsWith(ext))) {
          languages.add(lang);
          break;
        }
      }
    }
    return Array.from(languages);
  }

  detectTechnologies() {
    const detected = {
      frameworks: [],
      databases: [],
      cloud: [],
      tools: []
    };

    // Read key config files
    const configFiles = this.files.filter(f => {
      const name = path.basename(f).toLowerCase();
      return name.includes('package.json') || 
             name.includes('requirements') || 
             name.includes('pyproject.toml') ||
             name.includes('cargo.toml') ||
             name.includes('go.mod') ||
             name.includes('pom.xml') ||
             name.includes('build.gradle') ||
             name.includes('composer.json') ||
             name.includes('gemfile');
    });

    let allConfigContent = '';
    for (const file of configFiles) {
      allConfigContent += this.readFile(file) + '\n';
    }

    // Also check source files for imports
    const sourceFiles = this.files.filter(f => {
      const ext = this.getFileExtension(f);
      return ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.go', '.rs', '.cs', '.php', '.rb'].includes(ext);
    }).slice(0, 100); // Limit to first 100 files

    for (const file of sourceFiles) {
      allConfigContent += this.readFile(file) + '\n';
    }

    const lowerContent = allConfigContent.toLowerCase();

    // Detect frameworks
    for (const [name, keywords] of Object.entries(TECH_PATTERNS.frameworks)) {
      if (keywords.some(k => lowerContent.includes(k.toLowerCase()))) {
        detected.frameworks.push(name);
      }
    }

    // Detect databases
    for (const [name, keywords] of Object.entries(TECH_PATTERNS.databases)) {
      if (keywords.some(k => lowerContent.includes(k.toLowerCase()))) {
        detected.databases.push(name);
      }
    }

    // Detect cloud
    for (const [name, keywords] of Object.entries(TECH_PATTERNS.cloud)) {
      if (keywords.some(k => lowerContent.includes(k.toLowerCase()))) {
        detected.cloud.push(name);
      }
    }

    return detected;
  }

  classifyProjectType() {
    const scores = {};
    const allContent = this.getAllContent();

    for (const [type, config] of Object.entries(PROJECT_TYPES)) {
      let score = 0;
      const details = {
        fileMatches: [],
        keywordMatches: [],
        configMatches: []
      };

      // Check indicator files
      for (const indicatorFile of config.indicators.files) {
        const matches = this.files.filter(f => {
          const basename = path.basename(f).toLowerCase();
          return basename === indicatorFile.toLowerCase() || basename.includes(indicatorFile.toLowerCase());
        });
        if (matches.length > 0) {
          score += 10;
          details.fileMatches.push(...matches.map(m => path.relative(this.repoRoot, m)));
        }
      }

      // Check file patterns
      for (const pattern of config.indicators.patterns) {
        const regex = this.globToRegex(pattern);
        const matches = this.files.filter(f => regex.test(path.relative(this.repoRoot, f)));
        if (matches.length > 0) {
          score += 5 * Math.min(matches.length, 5);
          details.fileMatches.push(...matches.slice(0, 5).map(m => path.relative(this.repoRoot, m)));
        }
      }

      // Check keywords in content
      for (const keyword of config.indicators.keywords) {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = allContent.match(regex);
        if (matches) {
          score += Math.min(matches.length, 10);
          details.keywordMatches.push({ keyword, count: matches.length });
        }
      }

      // Check config keywords
      for (const configKeyword of config.indicators.configs) {
        if (allContent.toLowerCase().includes(configKeyword.toLowerCase())) {
          score += 8;
          details.configMatches.push(configKeyword);
        }
      }

      scores[type] = { score, details };
    }

    // Find best match
    let bestType = 'web-app'; // default
    let bestScore = 0;

    for (const [type, data] of Object.entries(scores)) {
      if (data.score > bestScore) {
        bestScore = data.score;
        bestType = type;
      }
    }

    return {
      type: bestType,
      score: bestScore,
      allScores: scores,
      config: PROJECT_TYPES[bestType]
    };
  }

  globToRegex(glob) {
    const escaped = glob
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*/g, '___DOUBLE_STAR___')
      .replace(/\*/g, '[^/]*')
      .replace(/___DOUBLE_STAR___/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp(`^${escaped}$`, 'i');
  }

  getAllContent() {
    let content = '';
    const textFiles = this.files.filter(f => {
      const ext = this.getFileExtension(f);
      return ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.go', '.rs', '.cs', '.php', '.rb', '.json', '.yaml', '.yml', '.toml', '.md', '.txt', '.html', '.css', '.scss', '.vue', '.svelte'].includes(ext);
    }).slice(0, 200);

    for (const file of textFiles) {
      content += this.readFile(file) + '\n';
    }
    return content;
  }

  extractKeyFeatures() {
    const features = [];
    const allContent = this.getAllContent().toLowerCase();

    // Look for feature indicators
    const featurePatterns = [
      /(?:feature|functionality|capability|module)\s*[:\-]\s*([^\n.]+)/gi,
      /(?:add|implement|support|enable)\s+([a-z][\w\s]{2,30})/gi,
      /(?:api|endpoint|route)\s+(?:for|to)\s+([^\n.]+)/gi,
      /(?:component|module|service)\s+(?:for|handling)\s+([^\n.]+)/gi
    ];

    for (const pattern of featurePatterns) {
      let match;
      while ((match = pattern.exec(allContent)) !== null) {
        const feature = match[1].trim();
        if (feature.length > 3 && feature.length < 80) {
          features.push(feature.charAt(0).toUpperCase() + feature.slice(1));
        }
      }
    }

    // Also check package.json scripts, makefile targets, etc.
    const configFiles = this.files.filter(f => {
      const name = path.basename(f).toLowerCase();
      return name === 'package.json' || name === 'makefile' || name === 'justfile' || name === 'taskfile.yml';
    });

    for (const file of configFiles) {
      const content = this.readFile(file);
      if (file.endsWith('package.json')) {
        try {
          const pkg = JSON.parse(content);
          if (pkg.scripts) {
            for (const [name, cmd] of Object.entries(pkg.scripts)) {
              if (!name.startsWith('_') && name.length > 1) {
                features.push(`${name}: ${cmd}`);
              }
            }
          }
        } catch {}
      }
    }

    // Deduplicate and limit
    return [...new Set(features)].slice(0, 10);
  }

  checkExistingReadme() {
    const readmeFiles = this.files.filter(f => {
      const name = path.basename(f).toLowerCase();
      return name.startsWith('readme') || name.startsWith('read_me');
    });
    return readmeFiles.length > 0;
  }

  analyze() {
    console.error('Scanning repository...');
    this.scanFiles();
    console.error(`Found ${this.files.length} files`);

    const classification = this.classifyProjectType();
    const technologies = this.detectTechnologies();
    const languages = this.detectLanguages();
    const keyFeatures = this.extractKeyFeatures();
    const hasReadme = this.checkExistingReadme();

    const result = {
      projectType: classification.type,
      projectTypeName: classification.config.name,
      confidence: classification.score,
      technologies: {
        languages,
        frameworks: technologies.frameworks,
        databases: technologies.databases,
        cloud: technologies.cloud
      },
      keyFeatures,
      hasReadme,
      sections: classification.config.sections,
      fileCount: this.files.length,
      analyzedAt: new Date().toISOString()
    };

    return result;
  }
}

// Run analysis
const analyzer = new RepositoryAnalyzer(REPO_ROOT);
const result = analyzer.analyze();
console.log(JSON.stringify(result, null, 2));