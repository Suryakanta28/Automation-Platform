# ⚡ Agentflow AI (Agentic AI Operations Platform)

**Agentflow AI** is a full-stack AI Operations Automation Platform that lets operators describe complex automations in plain English and automatically turns them into executable, visual multi-agent workflow graphs.

Workflows are rendered on an interactive **React Flow** canvas, orchestrated through a cooperating chain of **5 specialized AI agents** (Planner, Execution, Validation, Recovery, Monitoring), integrated with third-party tools (**Gmail, Slack, Discord, Google Sheets**) with AES-256 encrypted credentials at rest, queued via **BullMQ / in-memory queues**, and streamed live over **Socket.IO** with real-time failure recovery and audit timelines.

---

## 🌟 Key Features

- **🗣️ Natural Language Prompt-to-Workflow Generation**:
  - 3-tier fallback architecture: **OpenRouter API** (Llama 3.1 70B) &rarr; **Google Gemini API** (Gemini 1.5 Flash/Pro) &rarr; **Deterministic Smart Rule Engine** (zero-API-key local mode for email digests, invoice pipelines, notification routing, webhook triggers, etc.).
- **🎨 Interactive Visual Workflow Canvas (React Flow)**:
  - Drag-and-drop node creation from categorized palette (Triggers, AI Agents, Integrations, Logic & Routers).
  - Custom glowing styled nodes with animated connecting edges and minimap.
  - Live right-hand step configuration panel for templates, prompts, and credentials.
- **🤖 5-Agent Resilient Orchestration Engine**:
  - 🧠 **Planner Agent**: Computes topological dependency graph and emits execution confidence score.
  - ⚙️ **Execution Agent**: Executes steps across AI models or third-party APIs with template variable interpolation.
  - ✅ **Validation Agent**: Verifies schema integrity and required output fields.
  - 🔄 **Recovery Agent**: Classifies failures (`MISSING_FIELDS`, `API_FAILURE`, `AUTH_EXPIRED`, `RATE_LIMIT`, `TRANSIENT`) and performs exponential backoff or escalation.
  - 📡 **Monitoring Agent**: Emits granular timeline events over Socket.IO and persists audit logs.
- **🔌 Enterprise Integrations & OAuth Encryption**:
  - Out-of-the-box support for **Gmail**, **Slack**, **Discord**, and **Google Sheets**.
  - Application-level **AES-256 credential encryption** using `CREDENTIAL_ENCRYPTION_KEY`.
  - Explicit error classification (`INTEGRATION_NOT_CONNECTED`, `AUTH_EXPIRED`).
- **⚡ Real-Time Streaming & Operator Console**:
  - Live execution playback and interactive runtime controls (**Pause** ⏸️, **Resume** ▶️, **Cancel** ⏹️).
  - Operator slide-over **Notifications & Escalations Drawer** with unread alerts.
  - Seamless **Dual-Mode Persistence**: connects to MongoDB and Redis when configured, and falls back to a zero-config in-memory database and queue engine for instant local development.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js (Pages Router), React 19, Tailwind CSS, Zustand, Axios, React Flow (`reactflow`), Socket.IO Client, Lucide React Icons |
| **Backend** | Node.js (ES Modules), Express, MongoDB + Mongoose, JSON Web Tokens (JWT), bcryptjs, BullMQ, ioredis, Socket.IO, Helmet, Morgan, Compression, Express Validator |
| **AI Layer** | OpenRouter API, Google Generative AI SDK (Gemini), LangGraph substrate compatibility, Deterministic Rule Engine |
| **Security** | AES-256-CBC Token Encryption, Helmet HTTP headers, CORS origin limiting, Express Rate Limiting, bcrypt cost factor 12 |

---

## 📁 Project Structure

```text
.
├── client/                      # Next.js Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell/        # Dark Console Layout, Nav, and Header
│   │   │   ├── MetricGrid/      # Stat cards with trend indicators
│   │   │   ├── NodePalette/     # Draggable node palette
│   │   │   ├── NodeConfigPanel/ # Right-side step parameter editor
│   │   │   ├── NotificationsDrawer/ # Real-time alerts drawer
│   │   │   ├── ProtectedRoute/  # Client-side auth guard
│   │   │   └── WorkflowCanvas/  # React Flow canvas & custom nodes
│   │   ├── pages/
│   │   │   ├── _app.js          # App wrapper with global styles
│   │   │   ├── index.js         # Landing page & feature showcase
│   │   │   ├── login.js         # Sign-in page with 1-click demo filler
│   │   │   ├── register.js      # Operator registration
│   │   │   ├── dashboard.js     # Operations console & metrics
│   │   │   ├── integrations.js  # OAuth hub for Gmail/Slack/Discord/Sheets
│   │   │   ├── settings.js      # Diagnostics & encryption health checks
│   │   │   ├── executions/
│   │   │   │   ├── index.js     # Execution history & status filters
│   │   │   │   └── [id].js      # Live timeline & agent event stream
│   │   │   └── workflows/
│   │   │       ├── index.js     # Workflow manager (CRUD, duplicate, tags)
│   │   │       ├── builder.js   # Prompt-to-workflow AI generator
│   │   │       └── [id].js      # Visual drag-and-drop canvas editor
│   │   ├── services/
│   │   │   ├── api.js           # Axios client with JWT interceptor
│   │   │   └── socket.js        # Socket.IO connection & room subscription
│   │   ├── store/
│   │   │   ├── authStore.js     # Zustand auth store (localStorage sync)
│   │   │   └── workflowStore.js # Zustand canvas state manager
│   │   └── styles/
│   │       └── globals.css      # Dark theme styling & scrollbars
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                      # Express Backend API Server
│   ├── src/
│   │   ├── agents/              # Multi-Agent Orchestration Layer
│   │   │   ├── plannerAgent.js  # Dependency solver & confidence scorer
│   │   │   ├── executionAgent.js# Step executor across AI & integrations
│   │   │   ├── validationAgent.js# Schema & required field validator
│   │   │   ├── recoveryAgent.js # Failure classifier & backoff logic
│   │   │   ├── monitoringAgent.js# Socket.IO timeline emitter & logger
│   │   │   └── orchestrator.js  # Main pipeline & LangGraph runner
│   │   ├── config/
│   │   │   ├── env.js           # Centralized environment variables
│   │   │   ├── db.js            # MongoDB + In-Memory Fallback store
│   │   │   └── socket.js        # Socket.IO room setup
│   │   ├── controllers/         # Thin HTTP request handlers
│   │   ├── integrations/        # Gmail, Slack, Discord, Google Sheets SDK wrappers
│   │   ├── middleware/          # JWT auth & error middlewares
│   │   ├── models/              # Mongoose database schemas
│   │   ├── queues/              # BullMQ queue with in-memory processor
│   │   ├── routes/              # Express API route declarations
│   │   ├── services/            # Core business logic & encryption
│   │   └── server.js            # Server entry point
│   ├── test-api.js              # Automated E2E verification test suite
│   └── package.json
│
├── .env.example                 # Environment configuration template
├── package.json                 # Root workspace orchestrator
├── README.md                    # Platform documentation
└── spce.md                      # Product requirements & single source of truth
```

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Node.js**: Version `20.x` or newer (Tested on Node `v24.18.0`)
- **npm**: Version `10.x` or newer
- *(Optional)* **MongoDB** & **Redis**: Not required for local testing — the server runs automatically in high-performance in-memory dual mode.

---

### Step 1: Clone and Install Dependencies
In the project root directory, install all workspace packages:

```bash
npm install
```

---

### Step 2: Configure Environment Variables
Copy the `.env.example` template to `.env`:

```bash
# On Windows (PowerShell / Command Prompt):
copy .env.example .env

# On macOS / Linux:
cp .env.example .env
```

Ensure your `.env` file has the following baseline configuration:

```env
NODE_ENV=development
PORT=5001
CLIENT_URL=http://localhost:3000
JWT_SECRET=agentflow-super-secret-jwt-key-2026
CREDENTIAL_ENCRYPTION_KEY=agentflow_secret_encryption_32_bytes_key!

# Optional Database & Queues (leave blank for instant in-memory mode)
MONGO_URI=
REDIS_URL=

# Optional AI Providers (leave blank to use the smart deterministic engine)
OPENROUTER_API_KEY=
GEMINI_API_KEY=

# Public Frontend Variables
NEXT_PUBLIC_API_URL=http://localhost:5001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
```

---

### Step 3: Run the Development Server
Start both the Express API and Next.js frontend concurrently with one command:

```bash
npm run dev
```

Once running, access the services at:
- 🖥️ **Frontend Console**: [http://localhost:3000](http://localhost:3000)
- 🔌 **Backend API Health**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

### Step 4: Run Automated Verification Tests
To execute the end-to-end API test suite and test the 5-agent pipeline:

```bash
node server/test-api.js
```

---

## 📖 User Guide & Key Workflows

### 1. 🔑 Signing In
- Navigate to [http://localhost:3000/login](http://localhost:3000/login).
- Click **"Instant Demo Sign In (1-Click)"** to automatically authenticate as an Administrator (`demo@agentflow.ai`), or register a new Operator account.

### 2. ✨ AI Prompt-to-Workflow Builder
- Navigate to **AI Generator** (`/workflows/builder`).
- Enter a prompt like:
  > *"When an invoice email arrives in Gmail, extract vendor and total with AI, append to Google Sheets, and alert Slack #finance"*
- Click **Generate Graph**. The AI generator parses your request, resolves node types, and renders the visual graph on the preview canvas.
- Click **Save & Open Canvas** or **Run Automation Live**.

### 3. 🎨 Visual Canvas Editor
- Navigate to any workflow (`/workflows/[id]`).
- **Drag nodes** from the left Palette (Triggers, AI Agents, Gmail, Slack, Discord, Google Sheets, Condition Routers) onto the canvas.
- **Connect nodes** by dragging between handle ports to build sequence flows.
- **Click any node** to open the right-side configuration panel and edit prompt instructions, models, channels, or email parameters.
- Click **Save Canvas** or **Run Pipeline**.

### 4. ⏱️ Live Execution Timeline & Controls
- Navigate to **Executions** (`/executions`) and select any active or completed run.
- Watch live agent logs stream over **Socket.IO** with color-coded badges:
  - 🧠 `Planner Agent` &bull; ⚙️ `Execution Agent` &bull; ✅ `Validation Agent` &bull; 🔄 `Recovery Agent` &bull; 📡 `Monitoring Agent`
- Use the runtime control buttons at the top right to **Pause** ⏸️, **Resume** ▶️, or **Cancel** ⏹️ active runs.
- Inspect output JSON payloads per node in the right inspector panel.

### 5. 🔌 Integrations & Encryption
- Navigate to **Integrations** (`/integrations`).
- Review connection statuses for **Gmail**, **Slack**, **Discord**, and **Google Sheets**.
- Connect via OAuth or supply manual API keys. Sensitive tokens are encrypted at rest with AES-256 before database storage.

---

## 📡 REST API Reference

### Health & Auth
- `GET /api/health` — System heartbeat, database mode, encryption status, and LangGraph detection.
- `POST /api/auth/register` — Register a new operator account (`name`, `email`, `password`, `role`).
- `POST /api/auth/login` — Authenticate and receive JWT session token.
- `GET /api/auth/me` — Fetch current authenticated profile.

### Workflows
- `GET /api/workflows/dashboard` — Aggregated dashboard statistics and recent activity.
- `GET /api/workflows` — List user workflows with pagination and tag/status filters.
- `POST /api/workflows` — Create a workflow manually.
- `POST /api/workflows/generate` — Generate workflow graph from natural language prompt.
- `GET /api/workflows/:id` — Get workflow graph details.
- `PUT /api/workflows/:id` — Update workflow nodes, edges, and configuration.
- `POST /api/workflows/:id/duplicate` — Clone an existing workflow.
- `POST /api/workflows/:id/execute` — Trigger an execution run.
- `DELETE /api/workflows/:id` — Delete a workflow.

### Executions
- `GET /api/executions` — List all execution runs.
- `GET /api/executions/:id` — Fetch execution snapshot and status.
- `GET /api/executions/:id/timeline` — Fetch granular agent timeline logs.
- `POST /api/executions/:id/pause` — Pause an active execution run.
- `POST /api/executions/:id/resume` — Resume a paused run.
- `POST /api/executions/:id/cancel` — Cancel an execution.

### Integrations & Notifications
- `GET /api/integrations` — List third-party integration connections.
- `GET /api/integrations/status` — Integration provider health check.
- `GET /api/integrations/oauth/:provider/start` — Initiate OAuth flow.
- `GET /api/integrations/oauth/:provider/callback` — Complete OAuth handshake.
- `POST /api/integrations` — Save manual API key or webhook tokens.
- `POST /api/integrations/:provider/toggle` — Toggle integration active state.
- `GET /api/notifications` — List operator alerts.
- `PATCH /api/notifications/:id/read` — Mark notification as read.
- `POST /api/notifications/read-all` — Mark all notifications as read.
- `DELETE /api/notifications` — Clear notification alerts.

---

## 🔒 Security Specifications

- **Password Hashing**: Salted bcrypt password hashing at cost factor 12.
- **JWT Authentication**: Signed JWT tokens verifying subject, email, and role.
- **Credential Encryption**: AES-256 symmetric encryption for third-party OAuth access and refresh tokens.
- **Error Handling**: Missing or expired credentials surface as structured `INTEGRATION_NOT_CONNECTED` or `AUTH_EXPIRED` codes rather than generic errors.
- **HTTP Hardening**: Helmet security headers, CORS origin whitelisting, and Express rate limiting on authentication routes.

---

## 📄 Specification Compliance

This platform is built in strict adherence to [`spce.md`](spce.md) as the single source of truth.
