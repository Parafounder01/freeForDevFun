#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  Tool,
  Resource,
  Prompt,
  PromptArgument,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";
import { categories, getCategoryBySlug, searchServices, getAllServices } from "./data.js";

// ─── Tool Definitions ───────────────────────────────────────────────

const TOOL_SEARCH_SERVICES: Tool = {
  name: "search_services",
  description: "Search for free developer services/tools by keyword across all categories",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search keyword (e.g., 'database', 'hosting', 'email', 'analytics', 'AI')",
      },
      category: {
        type: "string",
        description: "Optional category to narrow search (e.g., 'Monitoring', 'PaaS', 'Email')",
      },
      limit: {
        type: "number",
        description: "Maximum number of results to return (default 10, max 50)",
        default: 10,
      },
    },
    required: ["query"],
  },
};

const TOOL_GET_CATEGORIES: Tool = {
  name: "get_categories",
  description: "List all available service categories from free-for.dev",
  inputSchema: {
    type: "object",
    properties: {
      search: {
        type: "string",
        description: "Optional search term to filter categories",
      },
    },
  },
};

const TOOL_GET_SERVICES_BY_CATEGORY: Tool = {
  name: "get_services_by_category",
  description: "Get all free services in a specific category",
  inputSchema: {
    type: "object",
    properties: {
      category: {
        type: "string",
        description: "Category slug or name (e.g., 'PaaS', 'Email', 'APIs-Data-and-ML', 'Monitoring')",
      },
      limit: {
        type: "number",
        description: "Maximum number of services to return (default 20, max 50)",
        default: 20,
      },
    },
    required: ["category"],
  },
};

const TOOL_GET_SERVICE: Tool = {
  name: "get_service",
  description: "Get detailed information about a specific service by name",
  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "Name of the service (e.g., 'Supabase', 'Vercel', 'Cloudflare')",
      },
    },
    required: ["name"],
  },
};

const TOOL_COMPARE_SERVICES: Tool = {
  name: "compare_services",
  description: "Compare multiple services side by side",
  inputSchema: {
    type: "object",
    properties: {
      names: {
        type: "array",
        items: { type: "string" },
        description: "Array of service names to compare (e.g., ['Vercel', 'Netlify', 'Cloudflare Pages'])",
      },
    },
    required: ["names"],
  },
};

// ─── Resource Definitions ───────────────────────────────────────────

const RESOURCE_ALL_CATEGORIES: Resource = {
  uri: "freefor://categories",
  name: "All Categories",
  description: "Complete list of all free-for.dev categories with service counts",
  mimeType: "application/json",
};

const RESOURCE_STATS: Resource = {
  uri: "freefor://stats",
  name: "Service Statistics",
  description: "Aggregate statistics about the free-for.dev database",
  mimeType: "application/json",
};

// ─── Prompt Definitions ─────────────────────────────────────────────

const PROMPT_FIND_SERVICE: Prompt = {
  name: "find-free-service",
  description: "Help find the right free service for a specific development need",
  arguments: [
    {
      name: "need",
      description: "What you need (e.g., 'host a Postgres database', 'send transactional emails', 'monitor uptime')",
      required: true,
    } as PromptArgument,
    {
      name: "tech_stack",
      description: "Your tech stack or language (e.g., 'Node.js', 'Python', 'React')",
      required: false,
    } as PromptArgument,
  ],
};

const PROMPT_COMPARE: Prompt = {
  name: "compare-free-services",
  description: "Compare multiple free services for the same use case",
  arguments: [
    {
      name: "use_case",
      description: "What you're trying to do (e.g., 'deploy a web app', 'store images', 'track errors')",
      required: true,
    } as PromptArgument,
  ],
};

// ─── Server Setup ───────────────────────────────────────────────────

const server = new Server(
  {
    name: "freeForDevFun",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

// ─── Tool Handlers ──────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    TOOL_SEARCH_SERVICES,
    TOOL_GET_CATEGORIES,
    TOOL_GET_SERVICES_BY_CATEGORY,
    TOOL_GET_SERVICE,
    TOOL_COMPARE_SERVICES,
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "search_services": {
      const query = String(args?.query || "").trim();
      const categoryFilter = args?.category ? String(args.category).trim() : "";
      const limit = Math.min(Math.max(Number(args?.limit) || 10, 1), 50);

      if (!query) {
        throw new McpError(ErrorCode.InvalidParams, "query is required");
      }

      let results = searchServices(query);
      if (categoryFilter) {
        const catLower = categoryFilter.toLowerCase();
        results = results.filter(s => s.category.toLowerCase().includes(catLower));
      }

      const limited = results.slice(0, limit);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                query,
                total: results.length,
                shown: limited.length,
                results: limited,
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    case "get_categories": {
      const search = args?.search ? String(args.search).trim().toLowerCase() : "";
      let list = categories;
      if (search) {
        list = categories.filter(
          c =>
            c.name.toLowerCase().includes(search) ||
            c.description.toLowerCase().includes(search) ||
            c.slug.toLowerCase().includes(search),
        );
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              list.map(c => ({
                name: c.name,
                slug: c.slug,
                description: c.description,
                serviceCount: c.services.length,
              })),
              null,
              2,
            ),
          },
        ],
      };
    }

    case "get_services_by_category": {
      const categoryInput = String(args?.category || "").trim();
      const limit = Math.min(Math.max(Number(args?.limit) || 20, 1), 50);

      if (!categoryInput) {
        throw new McpError(ErrorCode.InvalidParams, "category is required");
      }

      // Try slug first, then name match
      let cat = getCategoryBySlug(categoryInput);
      if (!cat) {
        cat =
          categories.find(
            c => c.name.toLowerCase() === categoryInput.toLowerCase(),
          ) || null;
      }
      if (!cat) {
        cat =
          categories.find(
            c =>
              c.name.toLowerCase().includes(categoryInput.toLowerCase()) ||
              c.slug.includes(categoryInput.toLowerCase()),
          ) || null;
      }

      if (!cat) {
        throw new McpError(
          ErrorCode.InvalidParams,
          `Category "${categoryInput}" not found. Use get_categories to see all available categories.`,
        );
      }

      const services = cat.services.slice(0, limit);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                category: cat.name,
                description: cat.description,
                total: cat.services.length,
                shown: services.length,
                services,
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    case "get_service": {
      const serviceName = String(args?.name || "").trim().toLowerCase();

      if (!serviceName) {
        throw new McpError(ErrorCode.InvalidParams, "name is required");
      }

      const allServices = getAllServices();
      const exact = allServices.find(s => s.name.toLowerCase() === serviceName);
      const matches = exact
        ? [exact]
        : allServices.filter(s => s.name.toLowerCase().includes(serviceName));

      if (matches.length === 0) {
        throw new McpError(
          ErrorCode.InvalidParams,
          `Service "${serviceName}" not found. Try search_services with a broader keyword.`,
        );
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                found: matches.length,
                services: matches,
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    case "compare_services": {
      const names = args?.names;
      if (!Array.isArray(names) || names.length < 2) {
        throw new McpError(
          ErrorCode.InvalidParams,
          "At least 2 service names are required for comparison",
        );
      }

      const allServices = getAllServices();
      const found = names
        .map(n => {
          const nameLower = n.toLowerCase();
          return (
            allServices.find(s => s.name.toLowerCase() === nameLower) ||
            allServices.find(s => s.name.toLowerCase().includes(nameLower))
          );
        })
        .filter(Boolean);

      if (found.length < 2) {
        throw new McpError(
          ErrorCode.InvalidParams,
          `Could not find enough services to compare. Found ${found.length} of ${names.length} requested.`,
        );
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                compared: found.length,
                services: found,
              },
              null,
              2,
            ),
          },
        ],
      };
    }

    default:
      throw new McpError(
        ErrorCode.MethodNotFound,
        `Unknown tool: ${name}`,
      );
  }
});

// ─── Resource Handlers ──────────────────────────────────────────────

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const categoryResources: Resource[] = categories.map((cat) => ({
    uri: `freefor://category/${cat.slug}`,
    name: `${cat.name}`,
    description: `${cat.services.length} services - ${cat.description}`,
    mimeType: "application/json",
  }));

  const serviceResources: Resource[] = getAllServices().slice(0, 200).map((svc) => ({
    uri: `freefor://service/${svc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`,
    name: svc.name,
    description: `${svc.category}: ${svc.description.substring(0, 80)}...`,
    mimeType: "application/json",
  }));

  return {
    resources: [RESOURCE_ALL_CATEGORIES, RESOURCE_STATS, ...categoryResources, ...serviceResources],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;

  if (uri === "freefor://categories") {
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(
            categories.map(c => ({
              name: c.name,
              slug: c.slug,
              description: c.description,
              services: c.services.length,
            })),
            null,
            2,
          ),
        },
      ],
    };
  }

  if (uri === "freefor://stats") {
    const all = getAllServices();
    const totalCategories = categories.length;
    const totalServices = all.length;

    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(
            {
              totalCategories,
              totalServices,
              topCategories: categories
                .map(c => ({ name: c.name, count: c.services.length }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10),
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  // freefor://category/{slug}
  const categoryMatch = uri.match(/^freefor:\/\/category\/(.+)$/);
  if (categoryMatch) {
    const slug = categoryMatch[1];
    const cat = getCategoryBySlug(slug);
    if (!cat) {
      throw new McpError(ErrorCode.InvalidParams, `Category not found: ${slug}`);
    }
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(cat, null, 2),
        },
      ],
    };
  }

  // freefor://service/{slug}
  const serviceMatch = uri.match(/^freefor:\/\/service\/(.+)$/);
  if (serviceMatch) {
    const slug = serviceMatch[1];
    const all = getAllServices();
    const svc = all.find(s => s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") === slug);
    if (!svc) {
      throw new McpError(ErrorCode.InvalidParams, `Service not found: ${slug}`);
    }
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(svc, null, 2),
        },
      ],
    };
  }

  throw new McpError(ErrorCode.InvalidParams, `Resource not found: ${uri}`);
});

// ─── Prompt Handlers ────────────────────────────────────────────────

server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: [PROMPT_FIND_SERVICE, PROMPT_COMPARE],
}));

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "find-free-service") {
    const need = args?.need || "a development service";
    const techStack = args?.tech_stack ? ` My tech stack is: ${args.tech_stack}.` : "";

    return {
      description: `Find free services for: ${need}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I need help finding a free service for: ${need}.${techStack}\n\nCan you search the free-for.dev database and recommend the best free options? I want to know:\n1. Which services fit my need\n2. Their free tier limits\n3. Any important caveats\n4. Recommendations based on popularity or reliability`,
          },
        },
      ],
    };
  }

  if (name === "compare-free-services") {
    const useCase = args?.use_case || "a development task";

    return {
      description: `Compare services for: ${useCase}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I'm trying to find the best free service for: ${useCase}.\n\nPlease search for relevant options in the free-for.dev database and compare them side-by-side. I'd like to see:\n1. The top 3-4 services that fit this use case\n2. Their free tier limits compared\n3. Recommendations on which is best for different scenarios (e.g., hobby project, startup, enterprise)`,
          },
        },
      ],
    };
  }

  throw new McpError(ErrorCode.InvalidParams, `Unknown prompt: ${name}`);
});

// ─── Start Server ───────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("freeForDevFun MCP server running on stdio");
}

main().catch((err) => {
  console.error("Server error:", err);
  process.exit(1);
});
