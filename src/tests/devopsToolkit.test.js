import fs from "fs-extra"
import assert from "node:assert"
import { after, before, describe, it } from "node:test"
import path from "path"
import { DevOpsToolkit } from "../utils/devopsToolkit.js"

describe("DevOpsToolkit", () => {
  let toolkit
  const testDir = "test-devops-toolkit"

  before(async () => {
    toolkit = new DevOpsToolkit()
    await fs.ensureDir(testDir)
    await createTestFiles()
  })

  after(async () => {
    await fs.remove(testDir)
  })

  async function createTestFiles() {
    // Create test package.json
    const packageJson = {
      name: "test-project",
      version: "1.0.0",
      dependencies: {
        express: "^4.18.0",
        lodash: "^4.17.21",
      },
      devDependencies: {
        jest: "^29.0.0",
        eslint: "^8.0.0",
      },
    }
    await fs.writeJson(path.join(testDir, "package.json"), packageJson)

    // Create test requirements.txt
    const requirements = `
django==4.2.0
requests>=2.28.0
pytest==7.4.0
`
    await fs.writeFile(
      path.join(testDir, "requirements.txt"),
      requirements.trim()
    )

    // Create test YAML files
    const validYaml = `
name: Test Workflow
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
`
    await fs.writeFile(path.join(testDir, "valid.yml"), validYaml.trim())

    const invalidYaml = `
name: Invalid YAML
on:
  push:
    branches: [main
# Missing closing bracket
`
    await fs.writeFile(path.join(testDir, "invalid.yml"), invalidYaml)

    // Create docker-compose.yml
    const dockerCompose = `
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
  db:
    image: postgres:13
    environment:
      POSTGRES_DB: myapp
`
    await fs.writeFile(
      path.join(testDir, "docker-compose.yml"),
      dockerCompose.trim()
    )

    // Create test code files with potential security issues
    const jsFileWithSecrets = `
const config = {
  apiKey: "hardcoded-api-key-123",
  password: "secret-password",
  token: "ghp_1234567890abcdef"
};
`
    await fs.writeFile(path.join(testDir, "config.js"), jsFileWithSecrets)

    // Create sensitive files
    await fs.writeFile(path.join(testDir, ".env"), "API_KEY=secret123")
    await fs.writeFile(path.join(testDir, "private.key"), "fake-private-key")
  }

  it("should create a DevOpsToolkit instance", () => {
    assert.ok(toolkit instanceof DevOpsToolkit)
  })

  it("should validate valid YAML file", async () => {
    const result = await toolkit.validateYaml(path.join(testDir, "valid.yml"))

    assert.strictEqual(result.valid, true)
    assert.ok(result.parsed)
    assert.ok(result.parsed.name)
  })

  it("should detect invalid YAML file", async () => {
    const result = await toolkit.validateYaml(path.join(testDir, "invalid.yml"))

    assert.strictEqual(result.valid, false)
    assert.ok(result.error)
  })

  it("should handle non-existent YAML file", async () => {
    const result = await toolkit.validateYaml(
      path.join(testDir, "non-existent.yml")
    )

    assert.strictEqual(result.valid, false)
    assert.ok(result.error.includes("no encontrado"))
  })

  it("should validate GitHub workflow structure", async () => {
    const validWorkflow = {
      name: "Test Workflow",
      on: { push: { branches: ["main"] } },
      jobs: {
        test: {
          "runs-on": "ubuntu-latest",
          steps: [{ uses: "actions/checkout@v4" }],
        },
      },
    }

    const result = await toolkit.validateGitHubWorkflow(
      validWorkflow,
      path.join(testDir, "valid.yml")
    )

    assert.ok(Array.isArray(result.issues))
    assert.strictEqual(typeof result.secretsCount, "number")
  })

  it("should detect workflow issues", async () => {
    const invalidWorkflow = {
      name: "Invalid Workflow",
      // Missing 'on' and 'jobs'
    }

    const result = await toolkit.validateGitHubWorkflow(
      invalidWorkflow,
      path.join(testDir, "invalid.yml")
    )

    assert.ok(result.issues.length > 0)
    assert.ok(result.issues.some((issue) => issue.includes("on")))
    assert.ok(result.issues.some((issue) => issue.includes("jobs")))
  })

  it("should validate docker-compose structure", async () => {
    const validCompose = {
      version: "3.8",
      services: {
        app: {
          build: ".",
          ports: ["3000:3000"],
        },
      },
    }

    const result = await toolkit.validateDockerCompose(
      validCompose,
      path.join(testDir, "docker-compose.yml")
    )

    assert.ok(Array.isArray(result.issues))
  })

  it("should detect docker-compose issues", async () => {
    const invalidCompose = {
      services: {
        app: {
          // Missing 'image' or 'build'
        },
      },
    }

    const result = await toolkit.validateDockerCompose(
      invalidCompose,
      path.join(testDir, "docker-compose.yml")
    )

    assert.ok(result.issues.length > 0)
  })

  it("should analyze dependencies from package.json", async () => {
    // Change to test directory temporarily
    const originalCwd = process.cwd()
    process.chdir(testDir)

    try {
      const analysis = await toolkit.analyzeDependencies()

      assert.ok(analysis.packageManagers.includes("npm"))
      assert.ok(analysis.dependencies.npm)
      assert.strictEqual(analysis.dependencies.npm.dependencies.length, 2)
      assert.strictEqual(analysis.dependencies.npm.devDependencies.length, 2)
      assert.strictEqual(analysis.dependencies.npm.total, 4)
    } finally {
      process.chdir(originalCwd)
    }
  })

  it("should perform security scan", async () => {
    const report = await toolkit.securityScan(testDir)

    assert.ok(report.issues)
    assert.ok(report.recommendations)
    assert.ok(report.summary)
    assert.ok(typeof report.summary.total === "number")

    // Should detect sensitive files
    const sensitiveFileIssues = report.issues.filter(
      (issue) => issue.type === "sensitive_file"
    )
    assert.ok(sensitiveFileIssues.length > 0)

    // Should detect hardcoded secrets
    const secretIssues = report.issues.filter(
      (issue) => issue.type === "hardcoded_secret"
    )
    assert.ok(secretIssues.length > 0)
  })

  it("should find code files", async () => {
    // Change to test directory temporarily
    const originalCwd = process.cwd()
    process.chdir(testDir)

    try {
      const files = await toolkit.findCodeFiles()

      assert.ok(Array.isArray(files))
      assert.ok(files.some((file) => file.includes("config.js")))
    } finally {
      process.chdir(originalCwd)
    }
  })

  it("should generate Dockerfile", async () => {
    const dockerfilePath = await toolkit.generateDockerfile({
      baseImage: "node:18-alpine",
      port: 3000,
      installCommand: "pnpm ci",
      startCommand: "pnpm start",
    })

    assert.ok(await fs.pathExists(dockerfilePath))

    const content = await fs.readFile(dockerfilePath, "utf8")
    assert.ok(content.includes("FROM node:18-alpine"))
    assert.ok(content.includes("EXPOSE 3000"))
    assert.ok(content.includes("pnpm ci"))
    assert.ok(content.includes("pnpm start"))

    // Cleanup
    await fs.remove(dockerfilePath)
  })

  it("should generate docker-compose.yml", async () => {
    const composePath = await toolkit.generateDockerCompose({
      serviceName: "test-app",
      port: 3000,
      environment: { NODE_ENV: "production" },
    })

    assert.ok(await fs.pathExists(composePath))

    const content = await fs.readFile(composePath, "utf8")
    assert.ok(content.includes("test-app:"))
    assert.ok(content.includes("3000:3000"))
    assert.ok(content.includes("NODE_ENV: production"))

    // Cleanup
    await fs.remove(composePath)
  })

  it("should optimize Dockerfile", async () => {
    // Create a basic Dockerfile first
    const dockerfilePath = await toolkit.generateDockerfile()

    const result = await toolkit.optimizeDockerfile(dockerfilePath)

    assert.ok(Array.isArray(result.optimizations))
    assert.ok(typeof result.optimizedContent === "string")

    // Should create .dockerignore if it doesn't exist
    assert.ok(await fs.pathExists(".dockerignore"))

    // Cleanup
    await fs.remove(dockerfilePath)
    await fs.remove(".dockerignore")
  })

  it("should handle errors gracefully", async () => {
    // Test with non-existent file
    const result = await toolkit.validateYaml("non-existent-file.yml")
    assert.strictEqual(result.valid, false)
    assert.ok(result.error)
  })
})
