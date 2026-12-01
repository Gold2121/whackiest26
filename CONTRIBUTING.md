# Contributing to wHACKiest Brownie Challenge 1

Thank you for your interest in contributing! This document outlines the process and standards for contributing to this project.

## 🎯 wHACKiest Commit Convention

All commits **must** follow the wHACKiest convention:

```
<prefix>: <description>
```

| Prefix | Purpose | When to Use |
|--------|---------|-------------|
| `whack` | New features | Adding new functionality, endpoints, components |
| `unbreak` | Bug fixes | Fixing defects, resolving issues, hotfixes |
| `polish` | UI/UX improvements | Visual changes, animations, accessibility, responsive design |
| `brainwave` | AI/ML implementations | Model training, inference, pipelines, embeddings |
| `experiment` | Experiments & prototypes | Proof of concepts, research spikes, trial approaches |
| `blueprint` | Architecture & refactoring | Restructuring, design patterns, migrations, upgrades |
| `scribble` | Documentation | README, comments, guides, changelogs, licenses |
| `tune` | Performance improvements | Optimization, caching, bundling, profiling |
| `checkpoint` | Testing & validation | Unit tests, integration tests, e2e tests, fixtures |

### Examples

```bash
# Good commits
whack: add user authentication with JWT
unbreak: fix memory leak in data processor
polish: improve mobile navigation menu
brainwave: implement sentence embedding pipeline
experiment: test new caching strategy
blueprint: migrate to modular architecture
scribble: update API documentation
tune: optimize database query performance
checkpoint: add integration tests for payment flow

# Bad commits (don't do this)
fix: stuff
update: things
wip: work in progress
commit: changes
```

## 🔧 Development Setup

### Prerequisites

- Node.js 18+
- npm 9+ (or yarn/pnpm)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/whackiest/brownie-challenge-1
cd brownie-challenge-1

# Install dependencies
npm install

# Install pre-commit hook (automatic via prepare)
npm run prepare
```

### Verify Setup

```bash
# Test the classifier
npm run test:classifier

# Stage a test file
echo "// test" > test-file.js
git add test-file.js

# Run classifier - should suggest a commit type
npm run test:classifier

# Clean up
git reset HEAD test-file.js
rm test-file.js
```

## 🧪 Testing

### Run Tests

```bash
# Test commit classifier
npm run test:classifier

# Test README analyzer
npm run readme:analyze

# Test README generator (specify project type)
npm run readme:generate web-app
```

### Test Scenarios

Create test cases for the classifier:

```bash
# Test feature detection
mkdir -p src/features/auth
echo "export function login() { /* implement login */ }" > src/features/auth/login.js
git add src/features/auth/login.js
npm run test:classifier
# Should suggest: whack: add login authentication

# Test bug fix detection
echo "// fix: resolve null pointer in user service" > src/services/user.js
git add src/services/user.js
npm run test:classifier
# Should suggest: unbreak: resolve null pointer user service

# Test documentation detection
echo "# New Feature Guide\n\nHow to use the new feature." > docs/new-feature.md
git add docs/new-feature.md
npm run test:classifier
# Should suggest: scribble: update new feature guide
```

## 📝 Code Style

### JavaScript/Node.js

- Use ES modules (`import`/`export`)
- Use `const`/`let`, avoid `var`
- Async/await over promises
- Descriptive variable names
- JSDoc comments for public functions

### File Organization

```
scripts/
  commit-classifier.js    # Main classifier logic
  install-hook.js         # Hook installer
.github/
  actions/readme-generator/
    analyze.js            # Repository analysis
    generate.js           # README generation
```

## 🚀 Pull Request Process

### Before Submitting

1. **Run tests**: `npm run test:classifier && npm run readme:analyze`
2. **Check formatting**: Ensure code follows project style
3. **Update documentation**: Update README if adding features
4. **Write commit messages**: Follow wHACKiest convention

### PR Title Format

Use wHACKiest convention in PR titles:

```
whack: add support for monorepo detection
unbreak: fix false positive in experiment classification
polish: improve classifier confidence display
```

### PR Description Template

```markdown
## Summary
Brief description of changes

## Type
- [ ] whack - New feature
- [ ] unbreak - Bug fix
- [ ] polish - UI/UX improvement
- [ ] brainwave - AI/ML feature
- [ ] experiment - Prototype/research
- [ ] blueprint - Architecture/refactor
- [ ] scribble - Documentation
- [ ] tune - Performance
- [ ] checkpoint - Testing

## Changes
- Change 1
- Change 2

## Testing
- [ ] Classifier tests pass
- [ ] README generation works
- [ ] Manual testing completed

## Screenshots (if applicable)
```

## 🐛 Reporting Issues

Use the issue templates:

- **Bug Report**: For classifier misclassifications, generator errors
- **Feature Request**: New project types, additional detections
- **Documentation**: Unclear docs, missing examples

## 💡 Ideas for Contribution

### Classifier Improvements
- [ ] Better multi-language support
- [ ] Monorepo detection
- [ ] Custom convention support
- [ ] ML-based classification

### README Generator
- [ ] More project types (IoT, Blockchain, etc.)
- [ ] Diagram generation (Mermaid)
- [ ] Multi-language README support
- [ ] Badge customization

### Infrastructure
- [ ] CI/CD pipeline
- [ ] Automated releases
- [ ] VS Code extension
- [ ] GitHub App integration

## 📞 Getting Help

- Open a [Discussion](https://github.com/whackiest/brownie-challenge-1/discussions)
- Check existing [Issues](https://github.com/whackiest/brownie-challenge-1/issues)
- Review the [wHACKiest Convention](https://github.com/whackiest/convention)

## 🏆 Recognition

Contributors will be recognized in:
- README contributors section
- Release notes
- wHACKiest community highlights

---

**Thank you for making every commit count!** 🎯