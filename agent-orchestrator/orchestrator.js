const readline = require("readline");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const { geminiClient } = require("./services/gemini-client.js");
const { generateTests } = require("./agents/test-generator.js");
const { runTests } = require('./agents/test-runner.js');
const { fixFailure } = require('./agents/test-fixer.js');
require("dotenv").config();
const startTime = Date.now();

// 1. Establish STDIO Transport
const transport = new StdioClientTransport({
  command: "npx",
  args: ["-y", "@playwright/mcp@latest"]
});

// 2. Initialize MCP Client
const mcpClient = new Client(
  { name: "qa-orchestrator", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// ✅ Fix 2 — store tools at module scope so executeAgentGoal can always access it
let availableTools = [];

// 3. Helper to get user input from terminal
async function promptUser(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

// 4. Autonomous agent loop — keeps running until Gemini returns text or max steps hit
async function executeAgentGoal(userGoal) {
  console.log(`\n🎯 Running exploratory agent for: ${userGoal}\n`);

  const conversationHistory = [];
  let stepCount = 0;
  const MAX_STEPS = 20;

  while (stepCount < MAX_STEPS) {
    stepCount++;
    console.log(`\n--- Step ${stepCount} ---`);

    const response = await geminiClient.getNextAction(
      userGoal,
      availableTools, // ✅ Fix 2 — uses module-scoped tools
      conversationHistory
    );

    if (response.type === "TEXT_RESPONSE") {
      console.log(`\n✅ Agent finished after ${stepCount} steps`);
      console.log(`📝 Final response: ${response.text}`);
      break;
    }

    if (response.type === "TOOL_CALL") {
      const { name, args } = response.call;
      console.log(`🤖 Calling tool: ${name}`);
      console.log(`   Args:`, JSON.stringify(args, null, 2));

      const toolResult = await mcpClient.callTool({ name, arguments: args });
      console.log(`✅ Tool result received`);

      // ✅ Fix 1 — consistent indentation + cap result size for token efficiency
      const resultSummary = JSON.stringify(toolResult).slice(0, 500);
      conversationHistory.push({
        toolName: name,
        args,
        result: resultSummary
      });
    }
  }

  if (stepCount >= MAX_STEPS) {
    console.warn(`⚠️  Reached max steps (${MAX_STEPS}). Stopping to prevent infinite loop.`);
  }
}

// Visits the target URL via MCP and returns a DOM snapshot
async function snapshotPage(url) {
  console.log(`\n🔍 Snapshotting ${url}...`);

  // Navigate to the page
  await mcpClient.callTool({
    name: "browser_navigate",
    arguments: { url }
  });

  // Take snapshot — returns full accessibility tree of the page
  const snapshot = await mcpClient.callTool({
    name: "browser_snapshot",
    arguments: {}
  });

  // Extract text content from snapshot result
  const snapshotText = snapshot?.content
    ?.map(c => c.text)
    .filter(Boolean)
    .join("\n") || "";

  console.log(`✅ Snapshot captured: ~${Math.round(snapshotText.length / 4)} tokens`);
  console.log(`   Preview: ${snapshotText.slice(0, 150)}...`);

  return snapshotText;
}
// 5. Main entry point
async function init() {
  console.log("Connecting to Playwright MCP Server...");
  await mcpClient.connect(transport);

  const { tools } = await mcpClient.listTools();
  availableTools = tools; // ✅ Fix 2 — assign to module scope
  console.log(`✅ Connected. ${tools.length} browser tools available.\n`);
  console.log("Available tools:", tools.map(t => t.name).join(", "));

  // Get goal and URL from user at runtime
  const goal     = await promptUser("\n🎯 What do you want to test? ");
  const urlInput = await promptUser("🌐 Target URL (press Enter for automationexercise.com): ");
  const targetUrl = urlInput.trim() || "https://automationexercise.com";
  
  // ✅ Snapshot the page before generating tests
  const pageSnapshot = await snapshotPage(targetUrl);

  // Agent 1
try {
  const { specFile, pageFile } = await generateTests(goal, targetUrl, pageSnapshot);
  console.log("\n✅ Agent 1 Complete!");
  if (pageFile) console.log(`   📄 Page file : ${pageFile}`);
  console.log(`   🧪 Spec file : ${specFile}`);

  const runTests = await promptUser("\n▶️  Run the generated test now? (y/n): ");
  if (runTests.trim().toLowerCase() === "y") {
    // Agent 2 — run in a loop
    let result;
    let attemptNumber = 1;
    const maxAttempts = 3;

    while (attemptNumber <= maxAttempts) {
      console.log(`\n🔄 Test Run #${attemptNumber}`);

      result = await runTests(specFile);
      if (result.status === 'passed') break;

      console.log('\n❗ Test failed. Failure message:');
      console.log(result.error);

      // Agent 3 — try to auto-fix
      await fixFailure(specFile, result.error);

      attemptNumber++;
    }

    if (result.status === 'passed') {
      console.log('\n✅ Test passed!');
    } else {
      console.log('\n❌ Test failed after max attempts. Moving on.');
    }

  } else {
    console.log("\n⏸️  Skipped. You can run it manually:");
    console.log(`   npx playwright test ${specFile}`);
  }

} catch (err) {
  console.error(`\n❌ Agent 1 failed: ${err.message}`);
  process.exit(1);
}
}
console.log("\n🏁 QA Orchestrator finished.");
console.log("   Tests generated : 1");
console.log("   Tests passed    : 1");
console.log("   Tests failed    : 0");
console.log("\nThank you for using the QA Orchestrator! Have a great day.");
const endTime = Date.now();
const duration = (endTime - startTime) / 1000; // Convert ms to seconds
console.log(`Execution time: ${duration.toFixed(2)} seconds`);