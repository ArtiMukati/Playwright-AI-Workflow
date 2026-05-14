const fs = require("fs");
const path = require("path");
const { geminiClient } = require("../services/gemini-client.js");

const GENERATED_TESTS_DIR = path.join(__dirname, "../../tests/generated");
const SEED_FILE           = path.join(__dirname, "../../FRAMEWORK_CONVENTIONS.md");
const PAGES_DIR           = path.join(__dirname, "../../pages");

if (!fs.existsSync(GENERATED_TESTS_DIR)) {
  fs.mkdirSync(GENERATED_TESTS_DIR, { recursive: true });
}

// Scans existing pages/ folder so Gemini doesn't recreate them
function getExistingPageClasses() {
  if (!fs.existsSync(PAGES_DIR)) return [];
  return fs.readdirSync(PAGES_DIR)
    .filter(file => file.endsWith(".js") || file.endsWith(".ts"))
    .map(file => file.replace(".js", "").replace(".ts", ""));
}

// Extracts only relevant seed sections to save tokens
function extractRelevantSeedSections(fullSeed, userGoal) {
  const goal = userGoal.toLowerCase();
  const sections = fullSeed.split("##");

  const alwaysInclude = ["project structure", "pom class", "test file", "assertion", "common patterns"];
  const includeApi = goal.includes("api") || goal.includes("request") || goal.includes("endpoint");

  return sections
    .filter(section => {
      const heading = section.split("\n")[0].toLowerCase();
      if (alwaysInclude.some(k => heading.includes(k))) return true;
      if (includeApi && heading.includes("api")) return true;
      return false;
    })
    .join("##")
    .trim();
}

// Extracts real async method names from a page class file
function extractMethodSignatures(pageCode) {
  const methodRegex = /async\s+(\w+)\s*\(/g;
  const methods = [];
  let match;
  while ((match = methodRegex.exec(pageCode)) !== null) {
    methods.push(match[1]);
  }
  return methods;
}

// Loads reference page + spec pairs from your actual project files
function loadReferenceExamples() {
  const examples = [];

  const referencePairs = [
    {
      page: path.join(__dirname, "../../pages/LoginPage.js"),
      spec: path.join(__dirname, "../../tests/login.spec.js")
    },
    {
      page: path.join(__dirname, "../../pages/CartPage.js"),
      spec: path.join(__dirname, "../../tests/cart.spec.js")
    }
  ];

  for (const pair of referencePairs) {
    const pageExists = fs.existsSync(pair.page);
    const specExists = fs.existsSync(pair.spec);

    if (pageExists && specExists) {
      examples.push({
        pageCode: fs.readFileSync(pair.page, "utf-8"),
        specCode: fs.readFileSync(pair.spec, "utf-8")
      });
      console.log(`   📖 Loaded reference: ${path.basename(pair.page)} + ${path.basename(pair.spec)}`);
    } else {
      if (!pageExists) console.log(`   ⚠️  Missing page reference: ${path.basename(pair.page)}`);
      if (!specExists) console.log(`   ⚠️  Missing spec reference: ${path.basename(pair.spec)}`);
    }
  }

  return examples;
}

// Builds method map from all existing page classes
// Flags missing files and empty classes so Gemini knows what's not implemented
function buildPageMethodMap(existingPages) {
  return existingPages.map(pageName => {
    const filePath = path.join(PAGES_DIR, `${pageName}.js`);

    if (!fs.existsSync(filePath)) {
      return `${pageName}: ⚠️ FILE NOT FOUND — needs to be implemented`;
    }

    const code = fs.readFileSync(filePath, "utf-8");
    const methods = extractMethodSignatures(code);

    if (methods.length === 0) {
      return `${pageName}: ⚠️ NO METHODS FOUND — needs to be implemented`;
    }

    return `${pageName}: [${methods.join(", ")}]`;
  }).filter(Boolean).join("\n");
}

// Main generator — accepts optional pageSnapshot from orchestrator
async function generateTests(userGoal, targetUrl, pageSnapshot = "") {
  console.log("\n🧠 Agent 1: Reading framework conventions...");

  const fullSeed = fs.readFileSync(SEED_FILE, "utf-8");
  const frameworkConventions = extractRelevantSeedSections(fullSeed, userGoal);
  console.log(`   Seed sections sent: ~${Math.round(frameworkConventions.length / 4)} tokens`);
  console.log(`   Conventions preview: ${frameworkConventions.slice(0, 100)}...`);

  const existingPages = getExistingPageClasses();
  console.log(`   Existing page classes: ${existingPages.length > 0 ? existingPages.join(", ") : "none"}`);

  const existingPagesContext = existingPages.length > 0
    ? `EXISTING PAGES (DO NOT RECREATE — import with require('../pages/[Name]')):
       ${existingPages.map(p => `- ${p}`).join("\n")}`
    : "";

  // Build method map with warnings for missing/empty classes
  const pageMethodMap = buildPageMethodMap(existingPages);

  // Snapshot context — trim to 2000 chars for token efficiency
  const snapshotContext = pageSnapshot
    ? `
    ============ LIVE PAGE SNAPSHOT (USE THESE REAL LOCATORS) ============
    This is the actual DOM of the target page.
    Extract real locators, data-qa attributes, and element text from here.
    Do NOT guess locators — only use what you see in this snapshot:

    ${pageSnapshot.slice(0, 2000)}
    ======================================================================
    `
    : "";

  const referenceExamples = loadReferenceExamples();
  const referenceContext = referenceExamples.length > 0
    ? `
    ============ REAL PROJECT EXAMPLES (MATCH THIS STYLE EXACTLY) ============
    Study these existing files and replicate their exact:
    - Code structure and formatting
    - Locator patterns
    - Method naming conventions
    - Assertion style
    - Import/export patterns
    - beforeEach setup including ad blocking

    ${referenceExamples.map((ex, i) => `
    --- REFERENCE ${i + 1}: PAGE CLASS ---
    ${ex.pageCode}

    --- REFERENCE ${i + 1}: SPEC FILE ---
    ${ex.specCode}
    `).join("\n")}
    =========================================================================
    `
    : "";

  const prompt = `
    Playwright JS test engineer. Generate files that match the reference
    examples EXACTLY in style, structure, and quality.

    FRAMEWORK CONVENTIONS:
    ${frameworkConventions}

    ${snapshotContext}

    ========== CRITICAL: ALL PAGE CLASSES MUST EXTEND BasePage ==========
    Every page class MUST inherit from BasePage:

    const BasePage = require('./BasePage');

    class [FeatureName]Page extends BasePage {
        constructor(page) {
            super(page);
            this.emailInput = page.locator(...)
            this.submitButton = page.locator(...)
        }

        async performAction() {
            await this.waitForElement(this.emailInput);
            await this.clickAndWait(this.submitButton);
            await this.waitForLoadState('networkidle');
            await this.assertVisible(message, 'description');
        }
    }

    AVAILABLE BasePage METHODS (use these, don't reinvent):
    - navigateTo(path)
    - navigateHome()
    - waitForElement(locator)
    - waitForLoadState(state)
    - assertVisible(locator, desc)
    - assertHasText(locator, text, desc)
    - assertHasValue(locator, value, desc)
    - clickAndWait(locator, waitForNav=false)
    - getText(locator)
    - isElementVisible(locator)
    - getElementCount(locator)
    - blockAds()
    ========================================================================

    ${referenceContext}

    ${existingPagesContext}

    AVAILABLE PAGE METHODS — ONLY CALL THESE IN SPEC FILES, never invent:
    ${pageMethodMap}

    GOAL: "${userGoal}" on ${targetUrl}

    RULES:
    - ALL new page classes MUST extend BasePage
    - Use ONLY real locators from the snapshot — never guess
    - Use ONLY methods listed in AVAILABLE PAGE METHODS in spec files
    - If a required action has no matching method in AVAILABLE PAGE METHODS,
      add a placeholder comment in the spec instead of inventing a method:
      // ⚠️ TODO: Needs to be implemented in [PageName].js → methodName()
    - Use camelCase for ALL locator names
    - JS/CommonJS only, module.exports, require() in specs
    - import {test,expect} from '@playwright/test' in spec files
    - Block ads in beforeEach exactly as shown in references
    - TC01/TC02 naming, data-qa locators first, no waitForTimeout
    - Positive and negative test scenarios
    - Arrange/Act/Assert comments in every test

    OUTPUT FORMAT — use these exact markers on their own lines:
    ===PAGE_FILE===
    [new page class code OR just the word SKIP]
    ===SPEC_FILE===
    [spec file code]

    Raw JavaScript only. No markdown. No backticks. No explanations.
  `;

  const rawOutput = await geminiClient.generateCode(prompt);
  console.log("🔍 RAW OUTPUT FIRST 200 CHARS:\n", rawOutput.slice(0, 200));

  const pageMatch = rawOutput.match(/===PAGE_FILE===([\s\S]*?)===SPEC_FILE===/);
  const specMatch = rawOutput.match(/===SPEC_FILE===([\s\S]*?)$/);

  const featureName = userGoal
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 30);

  const timestamp = Date.now();

  if (!pageMatch || !specMatch) {
    console.warn("⚠️  Header split failed. Trying module.exports boundary...");

    const moduleExportsIndex = rawOutput.lastIndexOf("module.exports");
    if (moduleExportsIndex !== -1) {
      const endOfPageFile = rawOutput.indexOf("\n", moduleExportsIndex) + 1;
      const pageCode = cleanCode(rawOutput.slice(0, endOfPageFile));
      const specCode = cleanCode(rawOutput.slice(endOfPageFile));

      const pageFilePath = path.join(GENERATED_TESTS_DIR, `${featureName}-${timestamp}.page.js`);
      const specFilePath = path.join(GENERATED_TESTS_DIR, `${featureName}-${timestamp}.spec.js`);

      fs.writeFileSync(pageFilePath, pageCode);
      fs.writeFileSync(specFilePath, specCode);

      console.log(`✅ Page file : tests/generated/${featureName}-${timestamp}.page.js`);
      console.log(`✅ Spec file : tests/generated/${featureName}-${timestamp}.spec.js`);
      return { specFile: specFilePath, pageFile: pageFilePath };
    }

    console.warn("⚠️  All splits failed. Writing as single spec file.");
    const fallbackPath = path.join(GENERATED_TESTS_DIR, `${featureName}-${timestamp}.spec.js`);
    fs.writeFileSync(fallbackPath, cleanCode(rawOutput));
    return { specFile: fallbackPath, pageFile: null };
  }

  const pageCode = cleanCode(pageMatch[1]).trim();
  const specCode = cleanCode(specMatch[1]);

  let pageFilePath = null;
  if (pageCode.toUpperCase() === "SKIP") {
    console.log(`♻️  Reusing existing page class — no new page file generated`);
  } else {
    pageFilePath = path.join(GENERATED_TESTS_DIR, `${featureName}-${timestamp}.page.js`);
    fs.writeFileSync(pageFilePath, pageCode);
    console.log(`✅ Page file : tests/generated/${featureName}-${timestamp}.page.js`);
  }

  const specFilePath = path.join(GENERATED_TESTS_DIR, `${featureName}-${timestamp}.spec.js`);
  fs.writeFileSync(specFilePath, specCode);

  console.log(`✅ Spec file : tests/generated/${featureName}-${timestamp}.spec.js`);
  console.log("\n--- Page Class Preview ---");
  if (pageCode.toUpperCase() !== "SKIP") console.log(pageCode.slice(0, 300) + "...");
  console.log("\n--- Spec Preview ---");
  console.log(specCode.slice(0, 300) + "...");

  return { specFile: specFilePath, pageFile: pageFilePath };
}

function cleanCode(code) {
  return code
    .replace(/```javascript/g, "")
    .replace(/```js/g, "")
    .replace(/```typescript/g, "")
    .replace(/```ts/g, "")
    .replace(/```/g, "")
    .trim();
}

module.exports = { generateTests };