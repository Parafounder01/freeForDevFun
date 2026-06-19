# freeForDevFun MCP Server

An MCP (Model Context Protocol) server that provides AI assistants with access to a curated database of free developer tools, services, and resources from free-for.dev.

## What is freeForDevFun?

**freeForDevFun** is an MCP server that helps developers discover free tools and services for building applications. It wraps the free-for.dev database into an easy-to-query interface that AI assistants can use to recommend the best free options for any development need.

## Why Use It?

- 🔍 **Discover** free services across 50+ categories
- ⚡ **Search** by keyword, category, or service name
- 📊 **Compare** multiple services side-by-side
- 🚀 **Build faster** with pre-configured free-tier recommendations
- 🤖 **AI-ready** with MCP protocol support for Claude, OpenCode, and other AI tools

## Where to Use It

### 1. OpenCode (CLI)
```bash
opencode
```
Then ask: *"use freeForDevFun to find free database services"*

### 2. Claude Desktop
Add to your MCP config:
```json
{
  "mcpServers": {
    "freeForDevFun": {
      "command": "node",
      "args": ["C:\\Users\\user\\AppData\\Local\\freeForDevFun\\build\\index.js"]
    }
  }
}
```

### 3. Other MCP Clients
Any MCP-compatible client can connect via stdio transport.

## Installation

### Global Install (Windows)
```powershell
# The server is already installed at:
C:\Users\user\AppData\Local\freeForDevFun

# OpenCode config is at:
C:\Users\user\.config\opencode\opencode.jsonc
```

### Local Development
```bash
git clone https://github.com/Parafounder01/freeForDevFun.git
cd freeForDevFun
npm install
npm run build
```

## Project Structure

```
freeForDevFun/
├── src/
│   ├── index.ts          # MCP server entry point
│   ├── data.ts           # Embedded service database
│   └── types.ts          # TypeScript type definitions
├── tests/
│   └── mcp-tests.js      # 10 test cases
├── prompt-cheatsheet.md  # 100 prompt examples
├── package.json
├── tsconfig.json
└── README.md
```

## Available Tools

| Tool | Description |
|------|-------------|
| `search_services` | Search by keyword across all services |
| `get_categories` | List all service categories |
| `get_services_by_category` | Get services in a specific category |
| `get_service` | Get details on a specific service |
| `compare_services` | Compare 2+ services side-by-side |

## 30 Best Prompts

### 🔍 Discovery (1-10)

1. **"Find free database services"**
   ```
   use freeForDevFun to find all free database services. I need a PostgreSQL-compatible option.
   ```

2. **"Find free hosting"**
   ```
   use freeForDevFun to search for free web hosting options for a React app.
   ```

3. **"Find free email services"**
   ```
   use freeForDevFun to find free email sending services for transactional emails.
   ```

4. **"Find free AI services"**
   ```
   use freeForDevFun to find free generative AI services and APIs.
   ```

5. **"Find free monitoring"**
   ```
   use freeForDevFun to search for services related to "monitoring" and "alerting".
   ```

6. **"Find free storage"**
   ```
   use freeForDevFun to find free cloud storage options with S3-compatible API.
   ```

7. **"Find free authentication"**
   ```
   use freeForDevFun to find free authentication and user management services.
   ```

8. **"Find free CI/CD"**
   ```
   use freeForDevFun to find free CI/CD tools for a GitHub repository.
   ```

9. **"Find free logging"**
   ```
   use freeForDevFun to find free log management services.
   ```

10. **"Find free API testing"**
    ```
    use freeForDevFun to find free API testing and mocking tools.
    ```

### 📊 Comparisons (11-20)

11. **"Compare Vercel vs Netlify vs Cloudflare Pages"**
    ```
    use freeForDevFun to compare Vercel, Netlify, and Cloudflare Pages for hosting a Next.js app.
    ```

12. **"Compare Supabase vs Firebase"**
    ```
    use freeForDevFun to compare Supabase and Firebase for a React Native app backend.
    ```

13. **"Compare MongoDB Atlas vs PlanetScale vs Neon"**
    ```
    use freeForDevFun to compare MongoDB Atlas, PlanetScale, and Neon for a small web app database.
    ```

14. **"Compare Sentry vs Rollbar vs Bugsnag"**
    ```
    use freeForDevFun to compare Sentry, Rollbar, and Bugsnag for error tracking.
    ```

15. **"Compare SendGrid vs Mailgun vs Resend"**
    ```
    use freeForDevFun to compare SendGrid, Mailgun, and Resend for transactional emails.
    ```

16. **"Compare GitHub Actions vs CircleCI vs GitLab CI"**
    ```
    use freeForDevFun to compare GitHub Actions, CircleCI, and GitLab CI for a small team.
    ```

17. **"Compare Algolia vs Meilisearch vs Typesense"**
    ```
    use freeForDevFun to compare Algolia, Meilisearch, and Typesense for site search.
    ```

18. **"Compare Datadog vs New Relic vs Grafana"**
    ```
    use freeForDevFun to compare Datadog, New Relic, and Grafana Cloud for monitoring.
    ```

19. **"Compare Auth0 vs Clerk vs Supabase Auth"**
    ```
    use freeForDevFun to compare Auth0, Clerk, and Supabase Auth for user authentication.
    ```

20. **"Compare Heroku vs Railway vs Render"**
    ```
    use freeForDevFun to compare Heroku, Railway, and Render for deploying a Node.js API.
    ```

### 🚀 Project Setup (21-30)

21. **"Set up a free full-stack app"**
    ```
    use freeForDevFun to recommend free services for building a full-stack app (frontend + backend + database).
    ```

22. **"Set up a free static site"**
    ```
    use freeForDevFun to recommend free services for hosting a static website.
    ```

23. **"Set up a free API backend"**
    ```
    use freeForDevFun to recommend free services for building and hosting a REST API.
    ```

24. **"Set up a free mobile app backend"**
    ```
    use freeForDevFun to recommend free services for a mobile app backend.
    ```

25. **"Set up a free SaaS"**
    ```
    use freeForDevFun to recommend free services for launching a SaaS MVP.
    ```

26. **"Set up a free portfolio site"**
    ```
    use freeForDevFun to recommend free services for hosting a developer portfolio.
    ```

27. **"Set up a free blog"**
    ```
    use freeForDevFun to recommend free services for starting a developer blog.
    ```

28. **"Set up a free e-commerce site"**
    ```
    use freeForDevFun to recommend free services for a small e-commerce site.
    ```

29. **"Set up a free analytics pipeline"**
    ```
    use freeForDevFun to recommend free services for collecting and analyzing user analytics.
    ```

30. **"Set up a free monitoring stack"**
    ```
    use freeForDevFun to recommend free services for monitoring a production app.
    ```

## How to Interact

### Example 1: Search
```
use freeForDevFun to find free database services
```

### Example 2: Compare
```
use freeForDevFun to compare Vercel, Netlify, and Cloudflare Pages
```

### Example 3: Category Browse
```
use freeForDevFun to show me all services in the PaaS category
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
node tests/mcp-tests.js

# Start server (stdio)
npm start
```

## License

Apache License 2.0
