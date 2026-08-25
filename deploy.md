# 🚀 Complete Deployment Guide: Agentflow AI

This guide walks you step-by-step through deploying your fullstack application:
- **Backend (Node.js/Express + Socket.IO + LangGraph):** Deployed on **[Render](https://render.com)**
- **Frontend (Next.js 15 + React Flow + TailwindCSS):** Deployed on **[Vercel](https://vercel.com)**
- **Database:** **[MongoDB Atlas](https://www.mongodb.com/atlas)** *(Optional: In-memory fallback works out-of-the-box)*

---

## 📋 Table of Contents
1. [Pre-Deployment Checklist](#1-pre-deployment-checklist)
2. [Step 1: Initialize Git & Push to GitHub](#step-1-initialize-git--push-to-github)
3. [Step 2: Deploy Backend to Render](#step-2-deploy-backend-to-render)
4. [Step 3: Deploy Frontend to Vercel](#step-3-deploy-frontend-to-vercel)
5. [Step 4: Connect Backend & Frontend (Final Handshake)](#step-4-connect-backend--frontend-final-handshake)
6. [Step 5: Verification & Testing](#step-5-verification--testing)
7. [🛠️ Troubleshooting & Pro Tips](#️-troubleshooting--pro-tips)

---

## 1. Pre-Deployment Checklist

Before starting, make sure you have:
- [x] A **GitHub** account ([github.com](https://github.com))
- [x] A **Render** account ([render.com](https://render.com))
- [x] A **Vercel** account ([vercel.com](https://vercel.com))
- [x] *(Recommended)* A **MongoDB Atlas** cluster URI (`mongodb+srv://...`)
  > **Note on MongoDB Atlas:** In MongoDB Atlas -> **Network Access**, ensure you add `0.0.0.0/0` (Allow Access from Anywhere) so Render's dynamic IP addresses can connect.
- [x] AI API Keys (e.g. `GEMINI_API_KEY` or `OPENROUTER_API_KEY`)

---

## Step 1: Initialize Git & Push to GitHub

The `.gitignore` files are already configured to protect all sensitive keys (`.env`, `.env.local`), `node_modules`, and `.next` build folders.

Open your terminal in the project root folder (`Project Automation`):

```bash
# 1. Initialize Git repository
git init

# 2. Check status to ensure .env and node_modules are ignored
git status

# 3. Add all files to staging
git add .

# 4. Commit files
git commit -m "feat: initial commit ready for Render and Vercel deployment"

# 5. Create a new repository on GitHub (e.g., https://github.com/your-username/agentflow-ai)
# Rename the default branch to main
git branch -M main

# 6. Add your GitHub remote URL
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPOSITORY_NAME>.git

# 7. Push code to GitHub
git push -u origin main
```

---

## Step 2: Deploy Backend to Render

### Option A: Manual Web Service Setup (Recommended)

1. Log in to your **[Render Dashboard](https://dashboard.render.com/)**.
2. Click **New +** in the top right and select **Web Service**.
3. Select **Build and deploy from a Git repository** and connect your GitHub repo.
4. Fill in the service configuration:

| Setting | Value |
| :--- | :--- |
| **Name** | `agentflow-backend` (or your preferred name) |
| **Region** | Choose the region closest to your users (e.g., *Singapore*, *Frankfurt*, *Oregon*) |
| **Branch** | `main` |
| **Root Directory** | `server` ⚠️ *(Crucial!)* |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` (or higher) |

5. Scroll down to **Environment Variables** and add the following:

| Key | Value | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `10000` | Render assigns this automatically, or fallback to 5001 |
| `CLIENT_URL` | `http://localhost:3000` | *We will update this to your Vercel URL in Step 4* |
| `JWT_SECRET` | `generate_any_random_32_char_string` | Secure random string |
| `CREDENTIAL_ENCRYPTION_KEY` | `generate_exact_32_chars_key_1234` | Exact 32 characters for credential encryption |
| `MONGO_URI` | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/agentflow` | MongoDB Atlas URI *(Optional fallback)* |
| `GEMINI_API_KEY` | `your_gemini_api_key` | Optional / Recommended for AI agents |
| `OPENROUTER_API_KEY`| `your_openrouter_api_key` | Optional |
| `REDIS_URL` | *(Leave blank or Upstash URL)* | Redis BullMQ queue URL |

6. In **Advanced Settings**:
   - **Health Check Path**: `/api/health`
   - **Auto-Deploy**: `Yes` / `On Commit` *(Automatically triggers a new deployment on every `git push`)*
7. Click **Create Web Service**.
8. Wait ~2-3 minutes for the build to finish. Once live, Render will give you a backend URL like:
   ```
   https://agentflow-backend-xxxx.onrender.com
   ```

### Quick Verification:
Open `https://agentflow-backend-xxxx.onrender.com/api/health` in your browser. You should see:
```json
{
  "ok": true,
  "name": "agentflow-ai",
  "status": "healthy",
  "timestamp": "2026-08-25T15:33:09.123Z",
  "langGraph": "not-installed",
  "database": "mongodb",
  "encryption": true
}
```

---

## Step 3: Deploy Frontend to Vercel

1. Log in to your **[Vercel Dashboard](https://vercel.com/dashboard)**.
2. Click **Add New...** -> **Project**.
3. Import your GitHub repository (`agentflow-ai`).
4. In the **Configure Project** screen:

### ⚙️ Project Settings:
- **Framework Preset**: `Next.js` *(Auto-detected)*
- **Root Directory**: Click **Edit** and select `client` ⚠️ *(Crucial!)*

### 🔑 Environment Variables:
Expand the **Environment Variables** section and add the two backend endpoints:

| Key | Value |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `https://<YOUR-RENDER-BACKEND-URL>.onrender.com/api` |
| `NEXT_PUBLIC_SOCKET_URL` | `https://<YOUR-RENDER-BACKEND-URL>.onrender.com` |

*(Replace `<YOUR-RENDER-BACKEND-URL>` with your actual Render URL from Step 2 without any trailing slash).*

5. Click **Deploy**.
6. Vercel will build and deploy the Next.js frontend in ~45 seconds. You will receive your live frontend URL, such as:
   ```
   https://agentflow-client.vercel.app
   ```

---

## Step 4: Connect Backend & Frontend (Final Handshake)

Now that your frontend URL is live, update your backend's CORS whitelist on Render:

1. Return to your **Render Dashboard** -> Select `agentflow-backend`.
2. Go to **Environment** tab.
3. Update the `CLIENT_URL` variable to your new Vercel domain:
   ```
   CLIENT_URL = https://agentflow-client.vercel.app
   ```
   *(You can also set comma-separated values like `https://agentflow-client.vercel.app,http://localhost:3000`)*
4. Click **Save Changes**. Render will automatically redeploy with the updated config.

---

## Step 5: Verification & Testing

1. Open your live Vercel URL in your browser: `https://agentflow-client.vercel.app`.
2. Test User Registration / Login:
   - Go to `/register` and create an account.
3. Test Visual Workflow Builder:
   - Navigate to `/workflows` -> Click **Create Workflow**.
   - Drag and drop triggers & AI agent nodes.
   - Click **Save Workflow**.
4. Test Live Execution & Real-Time Socket Streaming:
   - Click **Run Workflow** on any workflow.
   - Observe real-time execution logs streaming via Socket.IO.

---

## 🛠️ Troubleshooting & Pro Tips

### 1. Render Free Tier Cold Starts
- **Symptom:** First request after 15 minutes of inactivity takes 30-50 seconds to respond.
- **Solution:** This is normal on Render's free tier. You can use a free uptime monitor (like [UptimeRobot](https://uptimerobot.com/) or [cron-job.org](https://cron-job.org)) to ping `https://<your-render-url>/api/health` every 10 minutes to keep it awake.

### 2. MongoDB Atlas Connection Timeout (`MongooseServerSelectionError`)
- **Fix:** In MongoDB Atlas:
  1. Go to **Security** -> **Network Access**.
  2. Click **+ Add IP Address**.
  3. Click **Allow Access from Anywhere** (`0.0.0.0/0`).
  4. Save and retry.

### 3. Real-Time WebSockets on Render
- Socket.IO is configured to support both `websocket` and `polling` transports automatically.
- No special reverse-proxy settings are required on Render.

### 4. Updating Code in the Future
- Any future commits pushed to GitHub (`git push origin main`) will automatically trigger a zero-downtime rebuild on both **Render** and **Vercel**!

---

🎉 **Congratulations! Your Agentflow AI platform is now globally deployed and production-ready!**
