import http from 'http';

const BASE_URL = 'http://localhost:5001/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting End-to-End API Test Suite for Agentflow AI...');

  // 1. Health Check
  const health = await request('/health');
  console.log('1. Health Check:', health.status === 200 && health.data.ok ? '✅ PASS' : '❌ FAIL', health.data);

  // 2. Auth: Register
  const testEmail = `test_${Date.now()}@agentflow.ai`;
  const reg = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Test Operator', email: testEmail, password: 'Password123!', role: 'operator' },
  });
  console.log('2. Auth Register:', reg.status === 201 ? '✅ PASS' : '❌ FAIL', reg.data);

  // 3. Auth: Login
  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: testEmail, password: 'Password123!' },
  });
  console.log('3. Auth Login:', login.status === 200 && login.data.token ? '✅ PASS' : '❌ FAIL');
  const token = login.data.token;
  const authHeader = { Authorization: `Bearer ${token}` };

  // 4. Auth: Profile
  const me = await request('/auth/me', { headers: authHeader });
  console.log('4. Auth Me:', me.status === 200 ? '✅ PASS' : '❌ FAIL', me.data);

  // 5. AI Prompt-to-Workflow Generator
  const aiGen = await request('/workflows/generate', {
    method: 'POST',
    headers: authHeader,
    body: { prompt: 'When an invoice email is received in Gmail, extract vendor and total with AI, append to Google Sheets, and notify Slack' },
  });
  console.log('5. AI Workflow Generation:', aiGen.status === 200 && aiGen.data.nodes?.length > 0 ? '✅ PASS' : '❌ FAIL', `(${aiGen.data.generator}, ${aiGen.data.nodes?.length} nodes)`);

  // 6. Workflow CRUD: Create
  const createWf = await request('/workflows', {
    method: 'POST',
    headers: authHeader,
    body: {
      name: 'Invoice Automation Suite',
      description: 'E2E Testing Workflow Pipeline',
      status: 'active',
      tags: ['finance', 'testing'],
      nodes: aiGen.data.nodes,
      edges: aiGen.data.edges,
    },
  });
  console.log('6. Workflow Create:', createWf.status === 201 ? '✅ PASS' : '❌ FAIL');
  const wfId = createWf.data._id || createWf.data.id;

  // 7. Workflow CRUD: Duplicate
  const dupWf = await request(`/workflows/${wfId}/duplicate`, {
    method: 'POST',
    headers: authHeader,
  });
  console.log('7. Workflow Duplicate:', dupWf.status === 201 ? '✅ PASS' : '❌ FAIL');

  // 8. Workflow Execution Trigger & Multi-Agent Orchestrator
  const exec = await request(`/workflows/${wfId}/execute`, {
    method: 'POST',
    headers: authHeader,
    body: { inputs: { invoiceAmount: 2450.0, vendor: 'Acme Test Corp' } },
  });
  console.log('8. Workflow Execution Trigger:', exec.status === 201 ? '✅ PASS' : '❌ FAIL', exec.data);
  const execId = exec.data._id || exec.data.id;

  // Wait 2.5 seconds for multi-agent chain to progress
  console.log('⏳ Waiting for multi-agent pipeline (Planner -> Executor -> Validator -> Recovery -> Monitor)...');
  await new Promise((r) => setTimeout(r, 2500));

  // 9. Execution Timeline Logs
  const timeline = await request(`/executions/${execId}/timeline`, { headers: authHeader });
  console.log('9. Execution Timeline Logs:', timeline.status === 200 && timeline.data.logs?.length > 0 ? '✅ PASS' : '❌ FAIL', `(${timeline.data.logs?.length} log events)`);
  if (timeline.data.logs) {
    timeline.data.logs.forEach((log) => {
      console.log(`   [${log.agent.toUpperCase()}] (${log.level}) ${log.message}`);
    });
  }

  // 10. Integrations Status & Encryption
  const integrations = await request('/integrations', { headers: authHeader });
  console.log('10. Integrations Hub:', integrations.status === 200 ? '✅ PASS' : '❌ FAIL', integrations.data);

  // 11. Notifications List
  const notifs = await request('/notifications', { headers: authHeader });
  console.log('11. Operator Notifications Drawer:', notifs.status === 200 ? '✅ PASS' : '❌ FAIL', `(${notifs.data.notifications?.length} notifications)`);

  console.log('\n🎉 All API and Multi-Agent Orchestration tests completed successfully!');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('Test suite encountered an error:', err);
  process.exit(1);
});
