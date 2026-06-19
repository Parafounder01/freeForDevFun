#!/usr/bin/env node

// 10 Developer Test Cases for freeForDevFun MCP Server
// Run: node tests/mcp-tests.js

import { spawn } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(__dirname, "..", "build", "index.js");

let passed = 0;
let failed = 0;

function sendRequest(proc, request) {
  return new Promise((resolvePromise, reject) => {
    const data = JSON.stringify(request) + "\n";
    let response = "";

    const onData = (chunk) => {
      response += chunk.toString();
      try {
        const parsed = JSON.parse(response);
        resolvePromise(parsed);
      } catch {
        // incomplete JSON, wait for more
      }
    };

    proc.stdout.on("data", onData);
    proc.stdin.write(data);

    setTimeout(() => {
      proc.stdout.removeListener("data", onData);
      reject(new Error("Timeout waiting for response"));
    }, 5000);
  });
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${name}: ${err.message}`);
    failed++;
  }
}

async function runTests() {
  console.log("\n🧪 freeForDevFun — 10 Developer Test Cases\n");

  const proc = spawn("node", [serverPath], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  proc.stderr.on("data", () => {}); // swallow stderr

  // Wait for server to be ready
  await new Promise((r) => setTimeout(r, 500));

  const req = (id, method, params) =>
    sendRequest(proc, { jsonrpc: "2.0", id, method, params });

  try {
    // ── Test 1: List all tools ──
    await test("List all available tools", async () => {
      const res = await req(1, "tools/list", {});
      const names = res.result.tools.map((t) => t.name).sort();
      const expected = ["compare_services", "get_categories", "get_service", "get_services_by_category", "search_services"];
      if (JSON.stringify(names) !== JSON.stringify(expected)) {
        throw new Error(`Expected tools ${expected.join(", ")}, got ${names.join(", ")}`);
      }
    });

    // ── Test 2: Search for database services ──
    await test("Search for 'database' returns relevant results", async () => {
      const res = await req(2, "tools/call", {
        name: "search_services",
        arguments: { query: "database", limit: 5 },
      });
      const data = JSON.parse(res.result.content[0].text);
      if (data.total === 0) throw new Error("Expected at least 1 database result");
      if (data.results.length > 5) throw new Error("Limit not respected");
      const hasRelevant = data.results.some(
        (s) => s.name.toLowerCase().includes("db") || s.description.toLowerCase().includes("database"),
      );
      if (!hasRelevant) throw new Error("Results don't seem relevant to 'database'");
    });

    // ── Test 3: Search with category filter ──
    await test("Search filtered by category works", async () => {
      const res = await req(3, "tools/call", {
        name: "search_services",
        arguments: { query: "hosting", category: "Web Hosting", limit: 5 },
      });
      const data = JSON.parse(res.result.content[0].text);
      const allInCategory = data.results.every((s) =>
        s.category.toLowerCase().includes("web hosting"),
      );
      if (!allInCategory) throw new Error("Not all results are in 'Web Hosting' category");
    });

    // ── Test 4: Get categories list ──
    await test("get_categories returns all categories", async () => {
      const res = await req(4, "tools/call", {
        name: "get_categories",
        arguments: {},
      });
      const cats = JSON.parse(res.result.content[0].text);
      if (cats.length < 40) throw new Error(`Expected 40+ categories, got ${cats.length}`);
      if (!cats.find((c) => c.name === "PaaS")) throw new Error("Missing 'PaaS' category");
      if (!cats.find((c) => c.name === "Email")) throw new Error("Missing 'Email' category");
    });

    // ── Test 5: Get services in 'PaaS' category ──
    await test("get_services_by_category 'PaaS' returns platform services", async () => {
      const res = await req(5, "tools/call", {
        name: "get_services_by_category",
        arguments: { category: "PaaS" },
      });
      const data = JSON.parse(res.result.content[0].text);
      if (data.category !== "PaaS") throw new Error("Wrong category returned");
      if (data.services.length < 3) throw new Error("Expected 3+ PaaS services");
      if (!data.services.find((s) => s.name === "Heroku")) throw new Error("Missing Heroku");
      if (!data.services.find((s) => s.name === "Vercel")) throw new Error("Missing Vercel");
    });

    // ── Test 6: Get single service details ──
    await test("get_service for 'Supabase' returns correct details", async () => {
      const res = await req(6, "tools/call", {
        name: "get_service",
        arguments: { name: "Supabase" },
      });
      const data = JSON.parse(res.result.content[0].text);
      if (data.services.length === 0) throw new Error("Supabase not found");
      const supabase = data.services[0];
      if (!supabase.url.includes("supabase.com")) throw new Error("Wrong URL");
      if (supabase.category !== "BaaS") throw new Error("Wrong category");
      if (!supabase.freeTier.toLowerCase().includes("free")) throw new Error("Missing free tier info");
    });

    // ── Test 7: Compare services ──
    await test("compare_services between Vercel, Netlify, Cloudflare Pages", async () => {
      const res = await req(7, "tools/call", {
        name: "compare_services",
        arguments: { names: ["Vercel", "Netlify", "Cloudflare Pages"] },
      });
      const data = JSON.parse(res.result.content[0].text);
      if (data.compared < 3) throw new Error(`Expected 3 comparisons, got ${data.compared}`);
      const names = data.services.map((s) => s.name);
      if (!names.some((n) => n.includes("Vercel"))) throw new Error("Missing Vercel");
      if (!names.some((n) => n.includes("Netlify"))) throw new Error("Missing Netlify");
    });

    // ── Test 8: Read resource (categories) ──
    await test("Resource freefor://categories returns structured data", async () => {
      const res = await req(8, "resources/read", {
        uri: "freefor://categories",
      });
      const cats = JSON.parse(res.result.contents[0].text);
      if (!Array.isArray(cats)) throw new Error("Expected array of categories");
      if (!cats[0].slug) throw new Error("Missing slug field");
      if (!cats[0].services) throw new Error("Missing service count");
    });

    // ── Test 9: Read resource (stats) ──
    await test("Resource freefor://stats returns aggregate stats", async () => {
      const res = await req(9, "resources/read", {
        uri: "freefor://stats",
      });
      const stats = JSON.parse(res.result.contents[0].text);
      if (stats.totalCategories < 40) throw new Error("Low category count");
      if (stats.totalServices < 200) throw new Error(`Expected 200+ services, got ${stats.totalServices}`);
      if (!stats.topCategories || stats.topCategories.length < 5) throw new Error("Missing top categories");
    });

    // ── Test 10: Prompt messages ──
    await test("Prompt 'find-free-service' generates correct message", async () => {
      const res = await req(10, "prompts/get", {
        name: "find-free-service",
        arguments: { need: "send transactional emails", tech_stack: "Node.js" },
      });
      if (!res.result.description.includes("send transactional emails")) {
        throw new Error("Description missing user input");
      }
      const msg = res.result.messages[0].content.text;
      if (!msg.includes("send transactional emails")) throw new Error("Message missing need");
      if (!msg.includes("Node.js")) throw new Error("Message missing tech stack");
    });

    // Cleanup
    proc.kill();

    // Summary
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`  ${passed} passed  |  ${failed} failed  |  ${passed + failed} total`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
    process.exit(failed > 0 ? 1 : 0);

  } catch (err) {
    proc.kill();
    console.error(`\n💥 Fatal error: ${err.message}`);
    process.exit(1);
  }
}

runTests();
