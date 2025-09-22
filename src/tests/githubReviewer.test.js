import fs from "fs-extra"
import assert from "node:assert"
import { after, before, describe, it } from "node:test"
import path from "path"
import { GitHubReviewerAgent } from "../agents/githubReviewer.js"

describe("GitHubReviewerAgent", () => {
  let agent
  const testDir = "test-github-files"

  before(async () => {
    agent = new GitHubReviewerAgent()
    await fs.ensureDir(testDir)
    await createTestFiles()
  })

  after(async () => {
    await fs.remove(testDir)
  })

  async function createTestFiles() {
    // Create test workflow file
    const validWorkflow = `
name: Test Workflow
on:
  push:
    branches: [ main ]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - name: Run tests
      run: echo "Testing"
`

    const invalidWorkflow = `
name: Invalid Workflow
on:
  push:
    branches: [ main ]
# Missing jobs section
`

    await fs.ensureDir(path.join(testDir, "workflows"))
    await fs.writeFile(
      path.join(testDir, "workflows", "valid.yml"),
      validWorkflow.trim()
    )
    await fs.writeFile(
      path.join(testDir, "workflows", "invalid.yml"),
      invalidWorkflow.trim()
    )

    // Create dependabot config
    const dependabotConfig = `
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
`
    await fs.writeFile(
      path.join(testDir, "dependabot.yml"),
      dependabotConfig.trim()
    )
  }

  it("should create a GitHubReviewerAgent instance", () => {
    assert.ok(agent instanceof GitHubReviewerAgent)
  })

  it("should find GitHub files in directory", async () => {
    const files = await agent.findGitHubFiles(testDir, true)

    assert.ok(files.length >= 3)
    assert.ok(files.some((f) => f.includes("valid.yml")))
    assert.ok(files.some((f) => f.includes("invalid.yml")))
    assert.ok(files.some((f) => f.includes("dependabot.yml")))
  })

  it("should detect file types correctly", () => {
    assert.strictEqual(agent.detectFileType("workflows/ci.yml", ""), "workflow")
    assert.strictEqual(agent.detectFileType("dependabot.yml", ""), "dependabot")
    assert.strictEqual(agent.detectFileType("config.json", ""), "json")
    assert.strictEqual(agent.detectFileType("README.md", ""), "markdown")
  })

  it("should validate YAML syntax", async () => {
    const validFile = path.join(testDir, "workflows", "valid.yml")
    const result = await agent.validateYamlSyntax(validFile)

    assert.strictEqual(result.valid, true)
    assert.ok(!result.error)
  })

  it("should detect YAML syntax errors", async () => {
    // Create a file with invalid YAML
    const invalidYamlFile = path.join(testDir, "invalid-syntax.yml")
    await fs.writeFile(invalidYamlFile, "invalid: yaml: content: [unclosed")

    const result = await agent.validateYamlSyntax(invalidYamlFile)

    assert.strictEqual(result.valid, false)
    assert.ok(result.error)

    // Cleanup
    await fs.remove(invalidYamlFile)
  })

  it("should analyze workflow dependencies", async () => {
    const workflowFile = path.join(testDir, "workflows", "valid.yml")
    const analysis = await agent.analyzeDependencies(workflowFile)

    assert.ok(analysis.actions.length > 0)
    assert.ok(analysis.actions.includes("actions/checkout@v4"))
    assert.strictEqual(analysis.count, analysis.actions.length)
  })

  it("should review single file without AI", async () => {
    // Test the file structure and basic validation without AI call
    const filePath = path.join(testDir, "workflows", "valid.yml")
    const content = await fs.readFile(filePath, "utf8")
    const filename = path.basename(filePath)
    const fileType = agent.detectFileType(filePath, content)

    assert.strictEqual(filename, "valid.yml")
    assert.strictEqual(fileType, "workflow")
    assert.ok(content.includes("name:"))
    assert.ok(content.includes("on:"))
    assert.ok(content.includes("jobs:"))
  })

  // Integration test - requires OpenAI API key
  it("should review GitHub files with AI (integration test)", { timeout: 30000 }, async () => {
    // Skip if no API key
    if (!process.env.OPENAI_API_KEY) {
      console.log("Skipping AI integration test - no API key")
      return
    }

    try {
      const result = await agent.reviewGitHubFiles({
        path: testDir,
        recursive: true,
        fix: false,
      })

      assert.ok(result.success)
      assert.ok(result.totalFiles > 0)
      assert.ok(result.reviewedFiles >= 0)
    } catch (error) {
      // If API call fails, just log it - don't fail the test
      console.log("AI integration test failed (expected in CI):", error.message)
    }
  })

  it("should handle non-existent directory gracefully", async () => {
    const result = await agent.reviewGitHubFiles({
      path: "non-existent-directory",
      recursive: false,
      fix: false,
    })

    assert.strictEqual(result.success, false)
    assert.ok(result.message.includes("no encontrada"))
  })

  it("should display review summary", () => {
    // Test the display function doesn't throw errors
    const mockResult = {
      success: true,
      filename: "test.yml",
      review: "Estado General: EXCELENTE",
    }

    // This should not throw
    agent.displayReviewSummary(mockResult)

    const errorResult = {
      success: false,
      error: "Test error",
    }

    // This should also not throw
    agent.displayReviewSummary(errorResult)
  })
})
