const fs = require('fs');
const path = require('path');
const { geminiClient } = require('../services/gemini-client.js');

const PAGES_DIR = path.join(__dirname, '../../pages');

async function fixFailure(specFile, errorMessage) {
  console.log(`\n🔧 Agent 3: Fixing ${specFile}...`);

  const lastGenPageFile = specFile.replace('.spec.js', '.page.js');
  const pageCode = fs.existsSync(lastGenPageFile)
    ? fs.readFileSync(lastGenPageFile, 'utf-8')
    : '// No page file generated yet';

  const prompt = `
    Playwright test engineer:

    I generated this spec file:
    ${fs.readFileSync(specFile, 'utf-8')}

    It failed with this error:
    ${errorMessage}

    Here is the current version of the page class it uses:
    ${pageCode}

    Please update ONLY the page class to fix the specific error.
    - Add any missing methods that the spec calls
    - Update locators to match real elements

    ===PAGE_FILE===
    [updated page class code]
    ===END===

    Raw code only. No explanations.
  `;

  const fixedCode = await geminiClient.generateCode(prompt);
  const pageFileMatch = fixedCode.match(/===PAGE_FILE===([\s\S]+)===END===/);
  if (!pageFileMatch) throw new Error('Gemini response missing page file delimiters');

  const updatedPageCode = pageFileMatch[1].trim();
  const pageClassName = lastGenPageFile.split('/').pop().replace('.page.js', '');
  const finalPagePath = path.join(PAGES_DIR, `${pageClassName}.js`);

  fs.writeFileSync(finalPagePath, updatedPageCode);
  console.log(`✅ Updated page class: ${finalPagePath}`);
}

module.exports = { fixFailure };