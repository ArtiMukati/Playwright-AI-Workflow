const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config(); // Loads your GEMINI_API_KEY seamlessly from the root .env file

// Ensure the API Key is present in the runtime environment
if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in environment variables. Check your root .env file.");
}

/**
 * Service to manage all interactions with Google Gemini AI models.
 */
class GeminiClientService {
  constructor() {
    // Initialize client with API key from environment
    this.ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.modelName = 'gemini-2.5-flash'; // High-speed, tool-optimized free tier model
  }

  formatMcpToolsToGemini(mcpTools) {
    return mcpTools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: this.sanitizeSchema(tool.inputSchema)
    }));
  }
  

  sanitizeSchema(schema) {
  if (!schema || typeof schema !== "object") return schema;

  // Top-level fields to strip entirely
  const BLOCKED_KEYS = [
    "$schema",
    "additionalProperties",
    "propertyNames",
    "$defs",
    "$ref",
    "if",
    "then",
    "else",
    "not",
    "allOf",
    "anyOf",
    "oneOf",
    "const",
    "examples",
    "default"
  ];

  if (Array.isArray(schema)) {
    return schema.map(item => this.sanitizeSchema(item));
  }

  const cleaned = {};
  for (const [key, value] of Object.entries(schema)) {
    if (BLOCKED_KEYS.includes(key)) continue;
    cleaned[key] = this.sanitizeSchema(value);
  }
  return cleaned;
}
async generateCode(prompt) {
  try {
    const model = this.ai.getGenerativeModel({ model: this.modelName });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("❌ Gemini code generation failed:", error.message);
    throw error;
  }
}
  /**
   * Routes a test request to Gemini alongside dynamically provided MCP tools.
   * @param {string} userGoal - Natural language QA instruction (e.g. "Run login tests").
   * @param {Array} mcpTools - Raw list of tools discovered from the Playwright MCP server.
   * @returns {Promise<Object|null>} - Returns structural function call data or a text response.
   */
  async getNextAction(userGoal, mcpTools) {
  try {
    const formattedDeclarations = this.formatMcpToolsToGemini(mcpTools);

    // ✅ Correct JS SDK pattern: getGenerativeModel → generateContent
    const model = this.ai.getGenerativeModel({
      model: this.modelName,
      tools: [{ functionDeclarations: formattedDeclarations }]
    });

    const result = await model.generateContent(userGoal);
    const response = result.response;

    // ✅ JS SDK exposes a clean helper for function calls
    const functionCalls = response.functionCalls();

    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      return {
        type: "TOOL_CALL",
        call: {
          name: call.name,
          args: call.args
        }
      };
    }

    return {
      type: "TEXT_RESPONSE",
      text: response.text() || "No response"
    };

  } catch (error) {
    console.error("❌ Failed to process action via Gemini Client API:", error.message);
    throw error;
  }
}

}
module.exports = { geminiClient: new GeminiClientService() };