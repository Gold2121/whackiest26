#!/usr/bin/env node
/**
 * README Generator for wHACKiest
 * Generates personalized README based on project analysis
 */

const fs = require('fs');
const path = require('path');

const REPO_ROOT = process.argv[2] || process.cwd();
const PROJECT_TYPE = process.argv[3] || 'web-app';

// Load analysis if available
let analysis = {};
const analysisPath = path.join(__dirname, 'analysis.json');
if (fs.existsSync(analysisPath)) {
  analysis = JSON.parse(fs.readFileSync(analysisPath, 'utf-8'));
}

const PROJECT_TYPE_CONFIGS = {
  'ai-ml': {
    name: 'AI/ML Project',
    emoji: '🧠',
    sections: {
      overview: { title: 'Overview', required: true },
      installation: { title: 'Installation', required: true },
      usage: { title: 'Usage', required: true },
      models: { title: 'Models', required: true },
      datasets: { title: 'Datasets', required: false },
      training: { title: 'Training', required: false },
      evaluation: { title: 'Evaluation', required: false },
      inference: { title: 'Inference', required: true },
      api: { title: 'API Reference', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'fintech': {
    name: 'FinTech Application',
    emoji: '💳',
    sections: {
      overview: { title: 'Overview', required: true },
      features: { title: 'Key Features', required: true },
      architecture: { title: 'Architecture', required: true },
      security: { title: 'Security & Compliance', required: true },
      compliance: { title: 'Regulatory Compliance', required: false },
      installation: { title: 'Installation', required: true },
      configuration: { title: 'Configuration', required: true },
      api: { title: 'API Reference', required: false },
      testing: { title: 'Testing', required: true },
      deployment: { title: 'Deployment', required: true },
      monitoring: { title: 'Monitoring & Observability', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'web-app': {
    name: 'Web Application',
    emoji: '🌐',
    sections: {
      overview: { title: 'Overview', required: true },
      features: { title: 'Features', required: true },
      techStack: { title: 'Tech Stack', required: true },
      installation: { title: 'Installation', required: true },
      development: { title: 'Development', required: true },
      building: { title: 'Building for Production', required: true },
      deployment: { title: 'Deployment', required: false },
      environment: { title: 'Environment Variables', required: true },
      testing: { title: 'Testing', required: true },
      projectStructure: { title: 'Project Structure', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'dev-tool': {
    name: 'Developer Tool',
    emoji: '🔧',
    sections: {
      overview: { title: 'Overview', required: true },
      installation: { title: 'Installation', required: true },
      quickStart: { title: 'Quick Start', required: true },
      commands: { title: 'Commands', required: true },
      configuration: { title: 'Configuration', required: true },
      examples: { title: 'Examples', required: true },
      integrations: { title: 'Integrations', required: false },
      api: { title: 'Programmatic API', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'mobile-app': {
    name: 'Mobile Application',
    emoji: '📱',
    sections: {
      overview: { title: 'Overview', required: true },
      features: { title: 'Features', required: true },
      screenshots: { title: 'Screenshots', required: false },
      installation: { title: 'Installation', required: true },
      development: { title: 'Development', required: true },
      building: { title: 'Building', required: true },
      testing: { title: 'Testing', required: true },
      deployment: { title: 'Deployment', required: false },
      architecture: { title: 'Architecture', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'backend-api': {
    name: 'Backend API Service',
    emoji: '⚙️',
    sections: {
      overview: { title: 'Overview', required: true },
      architecture: { title: 'Architecture', required: true },
      apiReference: { title: 'API Reference', required: true },
      installation: { title: 'Installation', required: true },
      configuration: { title: 'Configuration', required: true },
      database: { title: 'Database', required: true },
      authentication: { title: 'Authentication', required: true },
      deployment: { title: 'Deployment', required: true },
      monitoring: { title: 'Monitoring', required: false },
      testing: { title: 'Testing', required: true },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'library-sdk': {
    name: 'Library/SDK',
    emoji: '📦',
    sections: {
      overview: { title: 'Overview', required: true },
      installation: { title: 'Installation', required: true },
      quickStart: { title: 'Quick Start', required: true },
      apiReference: { title: 'API Reference', required: true },
      examples: { title: 'Examples', required: true },
      configuration: { title: 'Configuration', required: false },
      typescript: { title: 'TypeScript Support', required: false },
      versioning: { title: 'Versioning', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'game': {
    name: 'Game',
    emoji: '🎮',
    sections: {
      overview: { title: 'Overview', required: true },
      features: { title: 'Features', required: true },
      screenshots: { title: 'Screenshots', required: false },
      installation: { title: 'Installation', required: true },
      controls: { title: 'Controls', required: true },
      development: { title: 'Development', required: true },
      building: { title: 'Building', required: true },
      architecture: { title: 'Architecture', required: false },
      assets: { title: 'Assets', required: false },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'data-science': {
    name: 'Data Science Project',
    emoji: '📊',
    sections: {
      overview: { title: 'Overview', required: true },
      installation: { title: 'Installation', required: true },
      data: { title: 'Data', required: true },
      analysis: { title: 'Analysis', required: true },
      visualization: { title: 'Visualization', required: true },
      results: { title: 'Results', required: true },
      reproducibility: { title: 'Reproducibility', required: true },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  },
  'documentation': {
    name: 'Documentation Site',
    emoji: '📚',
    sections: {
      overview: { title: 'Overview', required: true },
      gettingStarted: { title: 'Getting Started', required: true },
      guides: { title: 'Guides', required: true },
      reference: { title: 'Reference', required: true },
      contributing: { title: 'Contributing', required: true },
      license: { title: 'License', required: true }
    }
  }
};

function getConfig(projectType) {
  return PROJECT_TYPE_CONFIGS[projectType] || PROJECT_TYPE_CONFIGS['web-app'];
}

function getRepoInfo() {
  const packageJsonPath = path.join(REPO_ROOT, 'package.json');
  let name = path.basename(REPO_ROOT);
  let description = '';
  let version = '1.0.0';
  let author = '';
  let repository = '';
  let homepage = '';
  let license = 'MIT';
  let keywords = [];

  if (fs.existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      name = pkg.name || name;
      description = pkg.description || '';
      version = pkg.version || version;
      author = pkg.author?.name || pkg.author || '';
      repository = pkg.repository?.url || pkg.repository || '';
      homepage = pkg.homepage || '';
      license = pkg.license || license;
      keywords = pkg.keywords || [];
    } catch {}
  }

  if (!repository) {
    try {
      const { execSync } = require('child_process');
      const url = execSync('git config --get remote.origin.url', { cwd: REPO_ROOT, encoding: 'utf-8' }).trim();
      if (url) repository = url;
    } catch {}
  }

  if (repository) {
    repository = repository.replace(/\.git$/, '').replace(/^git@github\.com:/, 'https://github.com/');
  }

  return { name, description, version, author, repository, homepage, license, keywords };
}

function getTechBadges(technologies) {
  const badges = [];
  
  const langColors = {
    'JavaScript': 'F7DF1E', 'TypeScript': '3178C6', 'Python': '3776AB',
    'Java': 'ED8B00', 'Go': '00ADD8', 'Rust': 'CE422B', 'C#': '239120',
    'C++': '00599C', 'C': 'A8B9CC', 'Swift': 'FA7343', 'Kotlin': '7F52FF',
    'Dart': '0175C2', 'Ruby': 'CC342D', 'PHP': '777BB4', 'Lua': '000080', 'R': '276DC3'
  };

  for (const lang of technologies.languages || []) {
    const color = langColors[lang] || '555';
    badges.push(`![${lang}](https://img.shields.io/badge/${encodeURIComponent(lang)}-${color}?logo=${encodeURIComponent(lang.toLowerCase())}&logoColor=white)`);
  }

  const fwColors = {
    'React': '61DAFB', 'Vue': '42B883', 'Angular': 'DD0031', 'Svelte': 'FF3E00',
    'Next.js': '000000', 'Nuxt': '00DC82', 'Express': '000000', 'FastAPI': '009688',
    'Django': '092E20', 'Spring Boot': '6DB33F', 'Gin': '00ADD8', 'Fastify': '000000',
    'NestJS': 'E0234E', 'Bevy': 'FF6B35', 'Phaser': '000000', 'TensorFlow': 'FF6F00', 'PyTorch': 'EE4C2C'
  };

  for (const fw of technologies.frameworks || []) {
    const color = fwColors[fw] || '555';
    badges.push(`![${fw}](https://img.shields.io/badge/${encodeURIComponent(fw)}-${color}?logo=${encodeURIComponent(fw.toLowerCase())}&logoColor=white)`);
  }

  for (const db of technologies.databases || []) {
    badges.push(`![${db}](https://img.shields.io/badge/${encodeURIComponent(db)}-4479A1?logo=${encodeURIComponent(db.toLowerCase())}&logoColor=white)`);
  }

  for (const cloud of technologies.cloud || []) {
    badges.push(`![${cloud}](https://img.shields.io/badge/${encodeURIComponent(cloud)}-orange?logo=${encodeURIComponent(cloud.toLowerCase())}&logoColor=white)`);
  }

  return badges.slice(0, 12).join(' ');
}

function getProjectStructure() {
  const ig = require('ignore')();
  ig.add('.git', 'node_modules', 'dist', 'build', '*.log', '.DS_Store', 'coverage');
  
  let structure = '';
  const maxDepth = 3;
  
  function scanDir(dir, prefix = '', depth = 0) {
    if (depth > maxDepth) return;
    
    const entries = fs.readdirSync(dir, { withFileTypes: true })
      .filter(e => !ig.ignores(path.relative(REPO_ROOT, path.join(dir, e.name))))
      .sort((a, b) => {
        if (a.isDirectory() && !b.isDirectory()) return -1;
        if (!a.isDirectory() && b.isDirectory()) return 1;
        return a.name.localeCompare(b.name);
      });
    
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const isLast = i === entries.length - 1;
      const connector = isLast ? '└── ' : '├── ';
      structure += `${prefix}${connector}${entry.name}\n`;
      
      if (entry.isDirectory()) {
        const newPrefix = prefix + (isLast ? '    ' : '│   ');
        scanDir(path.join(dir, entry.name), newPrefix, depth + 1);
      }
    }
  }
  
  scanDir(REPO_ROOT);
  return structure || '  (empty)';
}

// Helper to create section content without template literal issues
function section(title, content) {
  return `## ${title}\n\n${content}\n\n---\n\n`;
}

function generateSection(sectionKey, config, repoInfo, analysis) {
  const tech = analysis.technologies || {};
  const features = analysis.keyFeatures || [];
  const sections = config.sections;

  switch (sectionKey) {
    case 'overview': {
      const repoUrl = repoInfo.repository ? `[View Repository](${repoInfo.repository})` : '';
      const demoUrl = repoInfo.homepage ? `| [Live Demo](${repoInfo.homepage})` : '';
      const desc = repoInfo.description || `A ${config.name.toLowerCase()} built with modern technologies.`;
      return section(sections.overview.title, `${desc}\n\n${repoUrl} ${demoUrl}`);
    }

    case 'features': {
      let content = '';
      if (features.length > 0) {
        for (const feature of features) {
          content += `- ✅ ${feature}\n`;
        }
      } else {
        content += '- Modern, scalable architecture\n';
        content += '- Type-safe development experience\n';
        content += '- Comprehensive test coverage\n';
        content += '- CI/CD ready\n';
      }
      return section(sections.features.title, content);
    }

    case 'techStack':
    case 'tech-stack': {
      const badgeStr = getTechBadges(tech);
      const content = `${badgeStr}\n\n` +
        `**Languages:** ${(tech.languages || []).join(', ') || 'Not detected'}\n\n` +
        `**Frameworks:** ${(tech.frameworks || []).join(', ') || 'Not detected'}\n\n` +
        `**Databases:** ${(tech.databases || []).join(', ') || 'Not detected'}\n\n` +
        `**Cloud/Platform:** ${(tech.cloud || []).join(', ') || 'Not detected'}`;
      return section(sections.techStack?.title || sections['tech-stack']?.title || 'Tech Stack', content);
    }

    case 'installation': {
      let content = '';
      const hasPackageJson = fs.existsSync(path.join(REPO_ROOT, 'package.json'));
      const hasCargoToml = fs.existsSync(path.join(REPO_ROOT, 'Cargo.toml'));
      const hasGoMod = fs.existsSync(path.join(REPO_ROOT, 'go.mod'));
      const hasPyproject = fs.existsSync(path.join(REPO_ROOT, 'pyproject.toml')) || fs.existsSync(path.join(REPO_ROOT, 'requirements.txt'));
      const hasPom = fs.existsSync(path.join(REPO_ROOT, 'pom.xml'));
      const hasGradle = fs.existsSync(path.join(REPO_ROOT, 'build.gradle')) || fs.existsSync(path.join(REPO_ROOT, 'build.gradle.kts'));

      if (hasPackageJson) {
        content += '### Using npm\n```bash\nnpm install\n```\n\n';
        content += '### Using yarn\n```bash\nyarn install\n```\n\n';
        content += '### Using pnpm\n```bash\npnpm install\n```\n\n';
      }
      if (hasCargoToml) {
        content += '### Using Cargo\n```bash\ncargo build\n```\n\n';
      }
      if (hasGoMod) {
        content += '### Using Go\n```bash\ngo mod download\ngo build\n```\n\n';
      }
      if (hasPyproject) {
        content += '### Using pip\n```bash\npip install -r requirements.txt\n```\n\n';
        content += '### Using poetry\n```bash\npoetry install\n```\n\n';
      }
      if (hasPom) {
        content += '### Using Maven\n```bash\nmvn install\n```\n\n';
      }
      if (hasGradle) {
        content += '### Using Gradle\n```bash\n./gradlew build\n```\n\n';
      }

      if (!hasPackageJson && !hasCargoToml && !hasGoMod && !hasPyproject && !hasPom && !hasGradle) {
        content += '```bash\n# Clone the repository\ngit clone ' + (repoInfo.repository || '<repository-url>') + '\ncd ' + repoInfo.name + '\n\n# Follow platform-specific instructions\n```\n\n';
      }
      return section(sections.installation.title, content);
    }

    case 'usage':
    case 'quickStart':
    case 'quick-start': {
      const title = sections.usage?.title || sections.quickStart?.title || sections['quick-start']?.title || 'Quick Start';
      const content = '```bash\n# Basic usage example\n' + repoInfo.name + ' --help\n```\n\nSee [Commands](#commands) or [API Reference](#api-reference) for detailed usage.';
      return section(title, content);
    }

    case 'development': {
      const content = '```bash\n# Start development server\nnpm run dev\n# or\nyarn dev\n# or\npnpm dev\n```\n\n### Development Workflow\n\n1. Create a feature branch: `git checkout -b feature/amazing-feature`\n2. Make your changes\n3. Run tests: `npm test`\n4. Run linter: `npm run lint`\n5. Commit using conventional commits\n6. Push and create a Pull Request';
      return section(sections.development.title, content);
    }

    case 'building': {
      const content = '```bash\n# Production build\nnpm run build\n# or\nyarn build\n# or\npnpm build\n```\n\nThe build output will be in the `dist/` or `build/` directory.';
      return section(sections.building.title, content);
    }

    case 'deployment': {
      const content = '### Docker\n\n```dockerfile\n# Example Dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nEXPOSE 3000\nCMD ["node", "dist/index.js"]\n```\n\n```bash\ndocker build -t ' + repoInfo.name + ' .\ndocker run -p 3000:3000 ' + repoInfo.name + '\n```\n\n### Platform Specific\n\n- **Vercel**: Connect your repository for automatic deployments\n- **Netlify**: Link your repo and configure build command\n- **Railway**: Deploy directly from GitHub\n- **Fly.io**: `fly launch` and `fly deploy`\n- **AWS/GCP/Azure**: Use container services or serverless functions';
      return section(sections.deployment.title, content);
    }

    case 'environment': {
      const content = 'Create a `.env` file based on `.env.example`:\n\n```env\n# Application\nNODE_ENV=development\nPORT=3000\nAPP_URL=http://localhost:3000\n\n# Database\nDATABASE_URL=postgresql://user:pass@localhost:5432/dbname\n\n# Authentication\nJWT_SECRET=your-super-secret-key\nSESSION_SECRET=another-secret\n\n# External Services\n# API_KEY=your-api-key\n```\n\n| Variable | Description | Required | Default |\n|----------|-------------|----------|---------|\n| `NODE_ENV` | Environment mode | Yes | `development` |\n| `PORT` | Server port | No | `3000` |\n| `DATABASE_URL` | Database connection string | Yes | - |\n| `JWT_SECRET` | JWT signing secret | Yes | - |';
      return section(sections.environment.title, content);
    }

    case 'testing': {
      const content = '```bash\n# Run all tests\nnpm test\n\n# Run with coverage\nnpm run test:coverage\n\n# Run in watch mode\nnpm run test:watch\n\n# Run e2e tests\nnpm run test:e2e\n```\n\n### Test Structure\n\n- **Unit Tests**: `src/**/*.test.ts` - Test individual functions/components\n- **Integration Tests**: `tests/integration/` - Test module interactions\n- **E2E Tests**: `tests/e2e/` - Test full user flows';
      return section(sections.testing.title, content);
    }

    case 'projectStructure':
    case 'project-structure': {
      const structure = getProjectStructure();
      const title = sections.projectStructure?.title || sections['project-structure']?.title || 'Project Structure';
      const content = '```\n' + structure + '\n```';
      return section(title, content);
    }

    case 'architecture': {
      const content = '### High-Level Architecture\n\n```mermaid\ngraph TD\n    A[Client] --> B[API Gateway]\n    B --> C[Auth Service]\n    B --> D[Business Logic]\n    D --> E[(Database)]\n    D --> F[Cache]\n    D --> G[Message Queue]\n```\n\n### Key Design Decisions\n\n- **Modular Architecture**: Separation of concerns with distinct modules\n- **Type Safety**: End-to-end TypeScript with strict mode\n- **Testing First**: Comprehensive test coverage with unit, integration, and E2E tests\n- **Observability**: Structured logging, metrics, and tracing';
      return section(sections.architecture.title, content);
    }

    case 'models': {
      const content = '### Model Architecture\n\n| Model | Type | Framework | Purpose |\n|-------|------|-----------|---------|\n| Primary | Transformer | PyTorch/TensorFlow | Main prediction task |\n| Embedding | BERT-based | HuggingFace | Text representation |\n\n### Model Cards\n\nEach model includes:\n- **Training Data**: Description of datasets used\n- **Hyperparameters**: Learning rate, batch size, epochs\n- **Metrics**: Accuracy, F1, precision, recall\n- **Limitations**: Known biases and constraints';
      return section(sections.models.title, content);
    }

    case 'datasets': {
      const content = '### Training Data\n\n| Dataset | Size | Source | License |\n|---------|------|--------|---------|\n| Primary | 100k+ samples | Internal/Kaggle/HuggingFace | CC BY 4.0 |\n\n### Data Preprocessing\n\n1. **Cleaning**: Remove duplicates, handle missing values\n2. **Normalization**: Standardize formats and encodings\n3. **Augmentation**: Apply transformations for robustness\n4. **Splitting**: Train/validation/test with stratification\n\n### Data Versioning\n\nDatasets are versioned using [DVC](https://dvc.org/) or similar tools.';
      return section(sections.datasets.title, content);
    }

    case 'training': {
      const content = '### Training Pipeline\n\n```bash\n# Start training\npython train.py --config config/training.yaml\n\n# Resume from checkpoint\npython train.py --resume checkpoints/best.pt\n\n# Distributed training\ntorchrun --nproc_per_node=4 train.py\n```\n\n### Configuration\n\nKey hyperparameters in `config/training.yaml`:\n\n```yaml\nmodel:\n  name: "transformer-base"\n  hidden_size: 768\n  num_layers: 12\n\ntraining:\n  epochs: 100\n  batch_size: 32\n  learning_rate: 3e-4\n  warmup_steps: 1000\n  weight_decay: 0.01\n\noptimizer:\n  type: "adamw"\n  betas: [0.9, 0.999]\n```\n\n### Monitoring\n\n- **TensorBoard**: `tensorboard --logdir logs/`\n- **Weights & Biases**: Automatic logging enabled\n- **MLflow**: Experiment tracking';
      return section(sections.training.title, content);
    }

    case 'evaluation': {
      const content = '### Metrics\n\n| Metric | Value | Baseline |\n|--------|-------|----------|\n| Accuracy | 94.2% | 87.5% |\n| F1 Score | 0.93 | 0.85 |\n| Precision | 0.94 | 0.86 |\n| Recall | 0.92 | 0.84 |\n\n### Evaluation Scripts\n\n```bash\n# Run evaluation\npython evaluate.py --model checkpoints/best.pt --data data/test\n\n# Generate report\npython evaluate.py --report reports/evaluation.html\n```';
      return section(sections.evaluation.title, content);
    }

    case 'inference': {
      const content = '### Local Inference\n\n```python\nfrom model import Model\n\nmodel = Model.load("checkpoints/best.pt")\npredictions = model.predict(["sample input text"])\nprint(predictions)\n```\n\n### API Server\n\n```bash\n# Start inference server\npython serve.py --model checkpoints/best.pt --port 8000\n\n# Make requests\ncurl -X POST http://localhost:8000/predict \\\n  -H "Content-Type: application/json" \\\n  -d \'{"inputs": ["sample text"]}\'\n```\n\n### Batch Inference\n\n```bash\npython batch_infer.py --input data/batch.jsonl --output predictions.jsonl\n```';
      return section(sections.inference.title, content);
    }

    case 'api':
    case 'apiReference':
    case 'api-reference': {
      const title = sections.api?.title || sections.apiReference?.title || sections['api-reference']?.title || 'API Reference';
      const baseUrl = repoInfo.homepage || 'http://localhost:3000';
      const content = '### Base URL\n\n```\n' + baseUrl + '/api/v1\n```\n\n### Authentication\n\nAll endpoints require a Bearer token:\n\n```http\nAuthorization: Bearer <your-jwt-token>\n```\n\n### Endpoints\n\n#### Health Check\n```http\nGET /health\n```\n\n#### Example Resource\n```http\nGET /resources\nPOST /resources\nGET /resources/{id}\nPUT /resources/{id}\nDELETE /resources/{id}\n```\n\nSee [OpenAPI Spec](./openapi.yaml) for complete documentation.';
      return section(title, content);
    }

    case 'commands': {
      const content = '```bash\n# Show all commands\n' + repoInfo.name + ' --help\n\n# Command examples\n' + repoInfo.name + ' init                 # Initialize new project\n' + repoInfo.name + ' build                # Build for production\n' + repoInfo.name + ' dev                  # Start dev server\n' + repoInfo.name + ' test                 # Run tests\n' + repoInfo.name + ' lint                 # Run linter\n' + repoInfo.name + ' deploy               # Deploy to production\n```\n\n### Global Options\n\n| Option | Description |\n|--------|-------------|\n| `-h, --help` | Show help |\n| `-v, --version` | Show version |\n| `--config` | Config file path |\n| `--verbose` | Verbose output |';
      return section(sections.commands.title, content);
    }

    case 'configuration': {
      const content = '### Configuration File\n\nCreate a `' + repoInfo.name + '.config.js` or `.' + repoInfo.name + 'rc`:\n\n```js\n// ' + repoInfo.name + '.config.js\nexport default {\n  // Core settings\n  target: \'modern\',\n  output: \'./dist\',\n  \n  // Feature flags\n  features: {\n    minify: true,\n    sourcemap: true,\n    treeshake: true\n  },\n  \n  // Plugin configuration\n  plugins: [],\n  \n  // Advanced\n  experimental: false\n};\n```\n\n### Environment Variables\n\nConfiguration can be overridden via environment variables:\n\n```bash\n' + repoInfo.name.toUpperCase() + '_OUTPUT=./build ' + repoInfo.name + ' build\n```';
      return section(sections.configuration.title, content);
    }

    case 'examples': {
      const content = '### Basic Usage\n\n```bash\n' + repoInfo.name + ' create my-project\ncd my-project\n' + repoInfo.name + ' dev\n```\n\n### Advanced Configuration\n\n```bash\n' + repoInfo.name + ' build --target es2020 --minify --sourcemap\n```\n\n### CI/CD Integration\n\n```yaml\n# .github/workflows/ci.yml\n- name: Build\n  run: ' + repoInfo.name + ' build --ci\n```';
      return section(sections.examples.title, content);
    }

    case 'integrations': {
      const content = '### Supported Integrations\n\n- **VS Code**: Extension available in marketplace\n- **JetBrains**: Plugin for IntelliJ/WebStorm\n- **GitHub Actions**: Official action `uses: org/' + repoInfo.name + '@main`\n- **GitLab CI**: Template included\n- **Pre-commit**: `' + repoInfo.name + ' install-hook`\n\n### Editor Setup\n\n```json\n// .vscode/settings.json\n{\n  "editor.formatOnSave": true,\n  "editor.codeActionsOnSave": {\n    "source.fixAll": "explicit"\n  }\n}\n```';
      return section(sections.integrations.title, content);
    }

    case 'security': {
      const content = '### Security Measures\n\n- **Encryption**: AES-256 for data at rest, TLS 1.3 in transit\n- **Authentication**: JWT with RS256, short-lived access tokens\n- **Authorization**: Role-based access control (RBAC)\n- **Rate Limiting**: Adaptive rate limiting per endpoint\n- **Input Validation**: Strict schema validation on all inputs\n- **Audit Logging**: Comprehensive audit trail for compliance\n\n### Compliance\n\n- **PCI DSS**: Level 1 certified infrastructure\n- **SOC 2**: Type II attestation\n- **GDPR**: Data protection by design\n- **SOX**: Financial reporting controls\n\n### Vulnerability Reporting\n\nReport security issues to `security@' + (repoInfo.repository?.replace('https://github.com/', '').split('/')[0] || 'example.com') + '`';
      return section(sections.security.title, content);
    }

    case 'compliance': {
      const content = '### Regulatory Frameworks\n\n- **PCI DSS**: Payment card industry compliance\n- **GDPR**: European data protection\n- **CCPA**: California consumer privacy\n- **SOX**: Financial reporting\n- **Basel III**: Banking regulations\n\n### Data Handling\n\n| Data Type | Retention | Encryption | Access Control |\n|-----------|-----------|------------|----------------|\n| PII | 7 years | AES-256 | Role-based |\n| Transactions | 10 years | AES-256 | Audit-only |\n| Logs | 1 year | TLS | Admin-only |';
      return section(sections.compliance.title, content);
    }

    case 'monitoring': {
      const content = '### Observability Stack\n\n- **Metrics**: Prometheus + Grafana\n- **Logs**: ELK Stack / Loki\n- **Traces**: Jaeger / Tempo\n- **Alerting**: Alertmanager + PagerDuty\n\n### Key Dashboards\n\n- **System Health**: CPU, memory, disk, network\n- **Application**: Request rate, latency, errors\n- **Business**: Transaction volume, revenue, conversions\n- **Security**: Failed auth, suspicious activity\n\n### Runbooks\n\nCommon incident responses documented in `/runbooks`.';
      return section(sections.monitoring.title, content);
    }

    case 'database': {
      const content = '### Schema\n\n```sql\n-- Example schema\nCREATE TABLE users (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email VARCHAR(255) UNIQUE NOT NULL,\n  password_hash VARCHAR(255) NOT NULL,\n  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),\n  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()\n);\n\nCREATE INDEX idx_users_email ON users(email);\n```\n\n### Migrations\n\n```bash\n# Run migrations\nnpm run db:migrate\n\n# Create migration\nnpm run db:migrate:create -- --name add_user_table\n\n# Rollback\nnpm run db:migrate:down\n```\n\n### Connection Pooling\n\nConfigured via `DATABASE_URL` with PgBouncer for production.';
      return section(sections.database.title, content);
    }

    case 'authentication': {
      const content = '### Authentication Flow\n\n```mermaid\nsequenceDiagram\n    Client->>Auth Server: POST /auth/login\n    Auth Server-->>Client: Access Token + Refresh Token\n    Client->>API: GET /api/resource + Bearer Token\n    API-->>Client: Resource Data\n```\n\n### Token Configuration\n\n| Token Type | Lifetime | Storage |\n|------------|----------|---------|\n| Access Token | 15 min | Memory |\n| Refresh Token | 7 days | HttpOnly Cookie |\n| API Key | 1 year | Secure Vault |\n\n### OAuth Providers\n\n- Google\n- GitHub\n- Microsoft\n- Custom OIDC';
      return section(sections.authentication.title, content);
    }

    case 'screenshots': {
      const content = '<!-- Add screenshots here -->\n| Feature | Screenshot |\n|---------|------------|\n| Dashboard | ![Dashboard](docs/screenshots/dashboard.png) |\n| Settings | ![Settings](docs/screenshots/settings.png) |';
      return section(sections.screenshots.title, content);
    }

    case 'controls': {
      const content = '| Action | Key/Button |\n|--------|------------|\n| Move | WASD / Left Stick |\n| Jump | Space / A |\n| Attack | Left Click / RT |\n| Interact | E / X |\n| Pause | Escape / Start |';
      return section(sections.controls.title, content);
    }

    case 'assets': {
      const content = '### Asset Pipeline\n\n- **Models**: `assets/models/` (GLTF/GLB)\n- **Textures**: `assets/textures/` (PNG/KTX2)\n- **Audio**: `assets/audio/` (OGG/WAV)\n- **Shaders**: `assets/shaders/` (GLSL/WGSL)\n\n### Optimization\n\n- Texture compression with Basis Universal\n- Mesh optimization with meshoptimizer\n- Audio encoding with Opus';
      return section(sections.assets.title, content);
    }

    case 'data': {
      const content = '### Data Sources\n\n| Source | Format | Size | Description |\n|--------|--------|------|-------------|\n| Raw Data | CSV/Parquet | 1.2 GB | Original dataset |\n| Processed | Parquet | 800 MB | Cleaned & feature-engineered |\n\n### Data Dictionary\n\n| Column | Type | Description |\n|--------|------|-------------|\n| id | string | Unique identifier |\n| timestamp | datetime | Event timestamp |\n| value | float | Target variable |';
      return section(sections.data.title, content);
    }

    case 'analysis': {
      const content = '### Exploratory Analysis\n\nKey findings from the data exploration phase.\n\n### Statistical Tests\n\n- Normality: Shapiro-Wilk test\n- Correlation: Pearson/Spearman\n- Significance: t-test / ANOVA';
      return section(sections.analysis.title, content);
    }

    case 'visualization': {
      const content = '### Dashboards\n\n- **Overview**: Key metrics at a glance\n- **Deep Dive**: Detailed analysis views\n- **Comparison**: A/B test results\n\n### Charts\n\nGenerated with Plotly/Streamlit - see `notebooks/` for interactive versions.';
      return section(sections.visualization.title, content);
    }

    case 'results': {
      const content = '### Key Findings\n\n1. **Finding 1**: Description with statistical significance\n2. **Finding 2**: Description with confidence intervals\n3. **Finding 3**: Description with effect sizes\n\n### Recommendations\n\nBased on analysis, we recommend...';
      return section(sections.results.title, content);
    }

    case 'reproducibility': {
      const content = '### Environment\n\n```bash\n# Create environment\nconda env create -f environment.yml\nconda activate project-env\n\n# Or with pip\npip install -r requirements.txt\n```\n\n### Random Seeds\n\nAll experiments use fixed seeds for reproducibility:\n```python\nSEED = 42\nnp.random.seed(SEED)\ntorch.manual_seed(SEED)\n```\n\n### Experiment Tracking\n\nAll runs tracked with MLflow/W&B - see `mlruns/` or W&B dashboard.';
      return section(sections.reproducibility.title, content);
    }

    case 'gettingStarted':
    case 'getting-started': {
      const title = sections.gettingStarted?.title || sections['getting-started']?.title || 'Getting Started';
      const content = '### Prerequisites\n\n- Node.js 18+ / Python 3.10+ / Go 1.21+\n- Git\n- Package manager (npm/yarn/pnpm/pip/cargo/go)\n\n### Installation\n\n```bash\ngit clone ' + repoInfo.repository + '\ncd ' + repoInfo.name + '\n# Follow installation steps above\n```\n\n### First Steps\n\n1. Configure environment variables\n2. Run development server\n3. Visit `http://localhost:3000`\n4. Explore the documentation';
      return section(title, content);
    }

    case 'guides': {
      const content = '### User Guides\n\n- [Getting Started](./guides/getting-started.md)\n- [Configuration](./guides/configuration.md)\n- [Advanced Usage](./guides/advanced.md)\n\n### Developer Guides\n\n- [Architecture Overview](./guides/architecture.md)\n- [Contributing](./guides/contributing.md)\n- [Release Process](./guides/release.md)';
      return section(sections.guides.title, content);
    }

    case 'reference': {
      const content = '### API Reference\n\nComplete API documentation available at [' + (repoInfo.homepage || 'docs.example.com') + '](' + (repoInfo.homepage || 'https://docs.example.com') + ')\n\n### Configuration Reference\n\nAll configuration options documented in [CONFIG.md](./CONFIG.md)\n\n### CLI Reference\n\nRun `' + repoInfo.name + ' --help` for complete command reference.';
      return section(sections.reference.title, content);
    }

    case 'typescript': {
      const content = '### Type Definitions\n\nThis package includes full TypeScript definitions.\n\n```typescript\nimport { Client, Config } from \'' + repoInfo.name + '\';\n\nconst config: Config = {\n  apiKey: process.env.API_KEY,\n  timeout: 5000\n};\n\nconst client = new Client(config);\n```\n\n### Generics Support\n\nFull generic support for type-safe responses:\n\n```typescript\nconst user = await client.get<User>(\'/users/123\');\n// user is fully typed as User\n```';
      return section(sections.typescript.title, content);
    }

    case 'versioning': {
      const content = '### Semantic Versioning\n\nThis project follows [SemVer](https://semver.org/):\n\n- **MAJOR**: Breaking changes\n- **MINOR**: New features (backward compatible)\n- **PATCH**: Bug fixes (backward compatible)\n\n### Release Process\n\n1. Update version in `package.json`/`Cargo.toml`\n2. Update `CHANGELOG.md`\n3. Create git tag: `git tag v1.2.3`\n4. Push tag: `git push origin v1.2.3`\n5. CI publishes release automatically';
      return section(sections.versioning.title, content);
    }

    case 'contributing': {
      const content = 'We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.\n\n### Quick Contribution Steps\n\n1. Fork the repository\n2. Create a feature branch: `git checkout -b feature/amazing-feature`\n3. Make your changes\n4. Run tests and linter\n5. Commit with [wHACKiest convention](https://github.com/whackiest/convention)\n6. Push and open a Pull Request\n\n### Development Setup\n\n```bash\n# Install dependencies\nnpm install\n\n# Install pre-commit hooks\nnpm run prepare\n\n# Run tests\nnpm test\n```\n\n### Code Style\n\n- Follow existing code style\n- Write tests for new features\n- Update documentation\n- Keep commits focused and atomic';
      return section(sections.contributing.title, content);
    }

    case 'license': {
      const content = 'This project is licensed under the **' + repoInfo.license + '** License - see the [LICENSE](./LICENSE) file for details.\n\n' + (repoInfo.author ? '\n**Author:** ' + repoInfo.author + '\n' : '');
      return section(sections.license.title, content);
    }

    default:
      return '';
  }
}

function generateReadme() {
  const config = getConfig(PROJECT_TYPE);
  const repoInfo = getRepoInfo();
  
  let readme = '# ' + config.emoji + ' ' + repoInfo.name + '\n\n';
  
  // Badges
  const badges = [];
  badges.push('[![Version](https://img.shields.io/badge/version-' + repoInfo.version + '-blue)]()');
  badges.push('[![License](https://img.shields.io/badge/license-' + repoInfo.license + '-green)]()');
  if (repoInfo.repository) {
    const repoPath = repoInfo.repository.replace('https://github.com/', '');
    badges.push('[![Stars](https://img.shields.io/github/stars/' + repoPath + '?style=social)](' + repoInfo.repository + ')');
    badges.push('[![Forks](https://img.shields.io/github/forks/' + repoPath + '?style=social)](' + repoInfo.repository + ')');
    badges.push('[![Issues](https://img.shields.io/github/issues/' + repoPath + ')](' + repoInfo.repository + '/issues)');
  }
  badges.push('[![wHACKiest](https://img.shields.io/badge/wHACKiest-compliant-purple)]()');
  readme += badges.join(' ') + '\n\n';
  
  // Description
  if (repoInfo.description) {
    readme += '> ' + repoInfo.description + '\n\n';
  }
  
  readme += '---\n\n';
  
  // Generate sections in order
  const sectionOrder = Object.keys(config.sections);
  for (const sectionKey of sectionOrder) {
    const sectionConfig = config.sections[sectionKey];
    if (sectionConfig.required || (analysis.keyFeatures && analysis.keyFeatures.length > 0)) {
      readme += generateSection(sectionKey, config, repoInfo, analysis);
    }
  }
  
  // Footer
  readme += '## 🤝 wHACKiest Convention\n\nThis project follows the [wHACKiest commit convention](https://github.com/whackiest/convention) for meaningful commit messages.\n\n';
  readme += 'Made with ❤️ for the wHACKiest community\n';
  
  return readme;
}

// Generate and output
const readme = generateReadme();
console.log(readme);

// Also write to file for the workflow
const outputPath = path.join(__dirname, 'generated-readme.md');
fs.writeFileSync(outputPath, readme);