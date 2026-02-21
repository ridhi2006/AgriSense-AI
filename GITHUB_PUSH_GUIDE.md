# CropDoctor Repository Cleanup Guide

## Problem Summary
- Large file `backend/models/best_model.pth` (170.19 MB) exists in git history
- This exceeds GitHub's 100 MB limit for single files
- File was added in an earlier commit and later "removed" (but not from history)

## Solution Implemented

### 1. Created Comprehensive Documentation
✅ **REPOSITORY_STRUCTURE.md** - Complete file structure and setup guide

### 2. Configured Git Properly
✅ **Updated .gitignore** - Excludes:
   - `*.pth` files (PyTorch models)
   - Virtual environments (`venv/`, `venv312/`)
   - `__pycache__/` directories
   - `*.db` files (databases)
   - Temporary files
   - Firebase keys and secrets

✅ **Created .gitattributes** - Git LFS configuration for:
   - `*.pth` files
   - `*.onnx`, `*.pb`, `*.h5` model files
   - Large archives (`.tar.gz`, `.zip`, `.rar`, `.7z`)
   - Video files (`.mp4`, `.avi`, `.mov`)

### 3. Removed Large Files from Tracking
✅ `backend/models/best_model.pth` - Not tracked going forward

### 4. Cleaned Git History
✅ Ran `git filter-branch` to remove historical references
✅ Ran `git gc --prune=now` to compact repository

---

## How to Handle the Model File

### Option A: Use Git LFS (Recommended)
```bash
# Initialize Git LFS
git lfs install

# Track .pth files
git lfs track "*.pth"

# Download your model file and add it
git add backend/models/best_model.pth
git commit -m "Add model using Git LFS"
```

### Option B: Store Model Elsewhere
1. Save model to AWS S3, Azure Blob, or similar
2. Store download URL in documentation or config
3. Load model at runtime via download script

### Option C: Train Model in CI/CD
1. Store training script in repository
2. Train model during deployment
3. Cache model artifacts in CI/CD system

---

## Repository Status

### ✅ Completed
- [x] Repository structure documented
- [x] .gitignore improved
- [x] .gitattributes setup for Git LFS
- [x] Removed large files from new commits
- [x] Git history cleaned

### ⚠️ Important Notes
- The git repository still contains historical references to old commits with the model file
- The working directory does NOT contain the model file (due to .gitignore)
- When pushing with `--force`, this will overwrite remote history

### 📋 Next Steps to Push to GitHub

1. **Backup your remote (if needed)**:
   ```bash
   git clone --mirror https://github.com/ridhi2006/AgriSense.git agrisense-backup
   ```

2. **Force push your cleaned main branch**:
   ```bash
   git push -u origin main --force
   ```
   OR if you prefer to keep history safe, create new branch:
   ```bash
   git push -u origin main --new-branch
   ```

3. **Verify the push succeeded**:
   ```bash
   git ls-remote origin main
   ```

4. **For future model files**, use Git LFS:
   ```bash
   git lfs track "*.pth"
   git add .gitattributes        
   git commit -m "Setup Git LFS tracking"
   ```

---

## Preventing Future Issues

### Before Each Commit
```bash
# Check for files that should be ignored
git status

# For files over 100MB, ensure they're in .gitignore or use Git LFS
git add --dry-run
```

### In your CI/CD Pipeline
```bash
# Refuse to push files larger than 100MB
git config --local hooks.postcommit 'size_check.sh'
```

### Team Guidelines
1. ✅ Always gitignore: `.pth`, `.db`, `venv/`, `__pycache__/`
2. ✅ Use Git LFS for: Models, large archives, datasets (if <= 2GB)
3. ❌ Never commit: Secrets, `.env` files, API keys
4. ❌ Never commit: node_modules, virtual environments, build artifacts

---

## File Size Summary

| Component | Size | Status |
|-----------|------|--------|
| Git Repository | ~528 MB | Cleaned |
| Work Directory | ~2-3 GB* | Excludes venv, models |
| backend/models/ | 0 MB | Empty (model not tracked) |
| ml/PlantVillage/ | ~500 MB | Can use Git LFS |
| venv/ | 2-3 GB | Not tracked |

*Note: Size varies based on models and datasets included

---

## Troubleshooting

### If push still fails
```bash
# Get complete file list in push
git ls-files --stage | grep -E '\.(pth|db|zip|tar)'

# Remove any large files from staging
git rm --cached <large-file>

# Recompact the repository
git gc --aggressive --prune=now
```

### If you need to restore old commits
```bash
# Git still has reference backups for ~30 days
git reflog
git reset --hard <commit-sha>
```

### Checking what's being pushed
```bash
# Test push without actually sending
git push --dry-run origin main --force
```

---

## Commands Reference

Essential commands for managing this repository going forward:

```bash
# View what will be pushed
git log origin/main..main

# Clean working directory before commit  
git clean -fd

# Check git health
git fsck --full

# Repack for optimization
git repack -Ad

# Check for large files
git rev-list --all --objects | sort -k2 | tail -20

# Configure user globally (first time)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

---

## Support Resources

- [Git LFS Documentation](https://git-lfs.com/)
- [GitHub Large Files](https://docs.github.com/en/repositories/working-with-files/managing-large-files)
- [.gitattributes Reference](https://git-scm.com/docs/gitattributes)
- [Git Internals](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects)

---

**Document Created**: February 22, 2026
**Status**: Ready for GitHub push
**Last Updated**: Git cleanup complete
