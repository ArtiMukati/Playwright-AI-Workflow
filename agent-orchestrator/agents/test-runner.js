const { execSync } = require('child_process');

async function runTests(specFile) {
  console.log(`\n▶️  Agent 2: Running ${specFile}...`);

  try {
    execSync(`npx playwright test ${specFile} --reporter=list --timeout=60000`, { stdio: 'inherit' });    return { status: 'passed' };
  } catch (err) {
    return {
      status: 'failed',
      error: err.stdout.toString() || err.message
    };
  }
}

module.exports = { runTests };