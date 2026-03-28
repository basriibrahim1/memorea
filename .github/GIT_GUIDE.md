# Git Ignore Template for Memorea

## Files to Ignore

### 1. Sensitive Files (Never Commit)
```
.env
.env.local
.env.*.local
```

### 2. Build Outputs
```
.next/
out/
build/
```

### 3. Dependencies
```
node_modules/
```

### 4. Database Files
```
*.db
*.db-journal
memorea.db
```

### 5. IDE & Editor
```
.idea/
.vscode/
.DS_Store
*.swp
```

### 6. Logs
```
*.log
npm-debug.log*
yarn-debug.log*
```

### 7. Cache
```
.cache/
.turbo/
.vercel/
```

---

## Files to Commit

### ✅ Required Files
```
package.json
package-lock.json (or yarn.lock)
next.config.mjs
tsconfig.json
tailwind.config.js
drizzle.config.ts
```

### ✅ Source Code
```
src/
app/
components/
lib/
services/
stores/
types/
```

### ✅ Database
```
drizzle/
drizzle/schema.ts
drizzle/meta/ (migration metadata)
```

### ✅ Configuration
```
.env.local.example
.gitignore
README.md
docs/
```

### ✅ Public Assets
```
public/
```

---

## Setup Instructions

### 1. Initialize Git
```bash
git init
```

### 2. Add .gitignore
```bash
# .gitignore already created
```

### 3. Create .env.local
```bash
cp .env.local.example .env.local
# Edit .env.local with your values
```

### 4. Initial Commit
```bash
git add .
git commit -m "Initial commit: Memorea v1.0.0"
```

### 5. Create .gitattributes (Optional)
```bash
# Add this file for consistent line endings
echo "* text=auto" > .gitattributes
```

---

## Recommended Git Configuration

### Global Git Config
```bash
# Set your identity
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Set default branch
git config --global init.defaultBranch main

# Enable color
git config --global color.ui true

# Set default editor
git config --global core.editor "code --wait"
```

### Git Aliases
```bash
# Useful aliases
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.unstage "reset HEAD --"
git config --global alias.last "log -1 HEAD"
git config --global alias.lg "log --oneline --graph --decorate"
```

---

## Branch Strategy

### Recommended Branches
```
main          - Production-ready code
develop       - Development branch
feature/*     - New features
bugfix/*      - Bug fixes
hotfix/*      - Urgent production fixes
release/*     - Release preparation
```

### Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature develop

# Commit changes
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature

# Create pull request
# Merge to develop after review

# Deploy to production
git checkout main
git merge develop
git push origin main
```

---

## Commit Message Convention

### Format
```
type(scope): subject

body (optional)

footer (optional)
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples
```
feat(auth): add social login with Google
fix(cart): resolve cart total calculation error
docs(readme): update installation instructions
refactor(products): optimize product queries
chore(deps): update dependencies to latest
```

---

## Security Checklist

### Before Committing
- [ ] No `.env` or `.env.local` files
- [ ] No API keys or secrets
- [ ] No database files
- [ ] No sensitive configuration
- [ ] No personal credentials

### Scan for Secrets
```bash
# Install git-secrets
git clone https://github.com/awslabs/git-secrets.git
cd git-secrets
sudo make install

# Scan repository
git-secrets --scan
```

---

## Additional Resources

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
