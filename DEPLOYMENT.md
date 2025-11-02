# 🚀 Deployment Guide

## Step 1: Initialize Git Repository

Open PowerShell in your project directory and run:

```powershell
cd "c:\Users\Omara\Desktop\prototype\vite-project"
git init
git add .
git commit -m "Initial commit: Dental Clinical Decision Support System"
```

## Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `dental-clinical-decision-support`
3. Description: "Clinical decision support tool for dental professionals"
4. Choose Public or Private
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

## Step 3: Push to GitHub

Copy the commands from GitHub (they'll look like this):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/dental-clinical-decision-support.git
git branch -M main
git push -u origin main
```

## Step 4: Deploy to Vercel (RECOMMENDED - Easiest)

### Option A: Vercel CLI (Quick)
```powershell
# Install Vercel CLI globally
npm install -g vercel

# Deploy
vercel
```
Follow the prompts and your site will be live in minutes!

### Option B: Vercel Website (Recommended)
1. Go to https://vercel.com
2. Sign up/Login with GitHub
3. Click "New Project"
4. Import your `dental-clinical-decision-support` repository
5. Vercel will auto-detect Vite settings
6. Click "Deploy"
7. Your site will be live at: `https://dental-clinical-decision-support.vercel.app`

## Step 5: Deploy to Netlify (Alternative)

### Option A: Drag & Drop (Simplest)
```powershell
# Build the project first
npm run build
```
1. Go to https://app.netlify.com/drop
2. Drag the `dist` folder from your project
3. Your site is live!

### Option B: GitHub Integration (Automated)
1. Go to https://app.netlify.com
2. Click "New site from Git"
3. Choose GitHub and your repository
4. Build settings are already configured (netlify.toml)
5. Click "Deploy site"
6. Your site will be live at: `https://your-site-name.netlify.app`

## Step 6: Deploy to GitHub Pages (Free Hosting)

```powershell
# Install gh-pages
npm install --save-dev gh-pages

# Update vite.config.js - add base path
# Change: export default defineConfig({
# To: export default defineConfig({
#       base: '/dental-clinical-decision-support/',

# Add to package.json scripts:
# "predeploy": "npm run build",
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

Your site will be live at: `https://YOUR_USERNAME.github.io/dental-clinical-decision-support/`

## 🎉 You're Done!

Your application is now live and accessible to anyone!

## 📊 Recommended: Vercel

**Why Vercel?**
- ✅ Automatic HTTPS
- ✅ Free tier is generous
- ✅ Automatic deployments on git push
- ✅ Global CDN
- ✅ Zero configuration
- ✅ Custom domain support

## 🔧 Updating Your Deployment

After you push to GitHub:
- **Vercel/Netlify**: Automatically redeploys
- **GitHub Pages**: Run `npm run deploy` again

## 🌐 Custom Domain (Optional)

After deployment, you can add a custom domain:
- Vercel: Settings → Domains
- Netlify: Domain settings → Add custom domain
- GitHub Pages: Settings → Pages → Custom domain

## 💡 Tips

1. Always test locally first: `npm run build && npm run preview`
2. Check the browser console for errors
3. Vercel/Netlify provide deployment logs if something fails
4. Your NLM API calls work in production (no API key needed)

## 🆘 Troubleshooting

**Build fails?**
- Check `npm run build` locally first
- Ensure all dependencies are in package.json

**Blank page?**
- Check browser console for errors
- Verify base path in vite.config.js

**Need help?**
- Vercel Discord: https://vercel.com/discord
- Netlify Forums: https://answers.netlify.com/
