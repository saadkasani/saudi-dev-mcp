#!/usr/bin/env node
/**
 * Entry point: creates the MCP server and registers each tool.
 *
 * How a tool works:
 *   1. name         - what the AI calls it
 *   2. description  - the AI reads this to decide WHEN to use the tool, so write it clearly
 *   3. inputSchema  - zod describes the inputs; the SDK validates them for us
 *   4. handler      - calls our plain function and returns the result as text
 *
 * The real logic lives in src/tools/*.ts as normal functions,
 * so we can test it without starting a server.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { validateSaudiIban } from "./tools/iban.js";
import { calculateVat } from "./tools/vat.js";

const server = new McpServer({
  name: "saudi-dev-mcp",
  version: "0.1.0",
});

server.registerTool(
  "validate_saudi_iban",
  {
    title: "Validate Saudi IBAN",
    description:
      "Checks whether a Saudi IBAN (starts with SA, 24 characters) is valid using the ISO 13616 mod-97 checksum, and returns the bank name. Spaces and dashes are allowed.",
    inputSchema: {
      iban: z.string().describe("The IBAN to check, e.g. SA03 8000 0000 6080 1016 7519"),
    },
  },
  async ({ iban }) => {
    const result = validateSaudiIban(iban);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.registerTool(
  "calculate_saudi_vat",
  {
    title: "Calculate Saudi VAT (15%)",
    description:
      "Calculates Saudi VAT at 15%. Use mode 'exclusive' when the amount does not include VAT yet, and 'inclusive' to extract VAT from an amount that already includes it. Amounts are in SAR, rounded to 2 decimals.",
    inputSchema: {
      amount: z.number().nonnegative().describe("Amount in SAR"),
      mode: z.enum(["exclusive", "inclusive"]).default("exclusive"),
    },
  },
  async ({ amount, mode }) => {
    try {
      const result = calculateVat(amount, mode);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      // isError tells the AI the call failed, so it can explain or retry
      return {
        isError: true,
        content: [{ type: "text", text: (err as Error).message }],
      };
    }
  },
);

// stdio: the AI app starts this program and talks to it through stdin/stdout.
// Never use console.log here: stdout is reserved for the protocol. Use console.error for logs.
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("saudi-dev-mcp running on stdio");
