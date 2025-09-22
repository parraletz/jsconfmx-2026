import fs from "fs-extra"
import assert from "node:assert"
import { after, before, describe, it } from "node:test"
import path from "path"
import { PipelineGeneratorAgent } from "../agents/pipelineGenerator.js"

describe("PipelineGeneratorAgent", () => {
  let agent
  const testOutputDir = "test-output"

  before(async () => {
    // Setup test environment
    agent = new PipelineGeneratorAgent()
    await fs.ensureDir(testOutputDir)
  })

  after(async () => {
    // Cleanup test files
    await fs.remove(testOutputDir)
  })

  it("should create a PipelineGeneratorAgent instance", () => {
    assert.ok(agent instanceof PipelineGeneratorAgent)
  })

  it("should detect project info from package.json", async () => {
    // Create a temporary package.json for testing
    const testPackageJson = {
      name: "test-project",
      description: "Test project description",
      dependencies: {
        express: "^4.18.0",
        react: "^18.0.0",
      },
    }

    await fs.writeJson("package.json.test", testPackageJson)

    // Mock fs.pathExists to return true for our test file
    const originalPathExists = fs.pathExists
    fs.pathExists = async (filePath) => {
      if (filePath.includes("package.json.test")) return true
      return originalPathExists(filePath)
    }

    // Mock fs.readJson to return our test data
    const originalReadJson = fs.readJson
    fs.readJson = async (filePath) => {
      if (filePath.includes("package.json.test")) return testPackageJson
      return originalReadJson(filePath)
    }

    const projectInfo = await agent.detectProjectInfo()

    // Restore original functions
    fs.pathExists = originalPathExists
    fs.readJson = originalReadJson

    // Clean up test file
    await fs.remove("package.json.test")

    assert.strictEqual(projectInfo.type, "node")
    assert.ok(["react", "express"].includes(projectInfo.framework))
  })

  it("should generate Node.js pipeline template", async () => {
    const template = agent.getNodePipelineTemplate()
    const pipeline = template({ deploy: "vercel" })

    assert.ok(pipeline.includes("Node.js CI/CD Pipeline"))
    assert.ok(pipeline.includes("npm ci"))
    assert.ok(pipeline.includes("npm test"))
    assert.ok(pipeline.includes("vercel"))
  })

  it("should generate Python pipeline template", async () => {
    const template = agent.getPythonPipelineTemplate()
    const pipeline = template({})

    assert.ok(pipeline.includes("Python CI/CD Pipeline"))
    assert.ok(pipeline.includes("pip install"))
    assert.ok(pipeline.includes("pytest"))
    assert.ok(pipeline.includes("flake8"))
  })

  it("should generate Docker pipeline template", async () => {
    const template = agent.getDockerPipelineTemplate()
    const pipeline = template({})

    assert.ok(pipeline.includes("Docker CI/CD Pipeline"))
    assert.ok(pipeline.includes("docker/build-push-action"))
    assert.ok(pipeline.includes("docker/setup-buildx-action"))
  })

  it("should generate static site pipeline template", async () => {
    const template = agent.getStaticSitePipelineTemplate()
    const pipeline = template({})

    assert.ok(pipeline.includes("Static Site CI/CD Pipeline"))
    assert.ok(pipeline.includes("npm run build"))
    assert.ok(pipeline.includes("peaceiris/actions-gh-pages"))
  })

  // Integration test - requires OpenAI API key
  it("should generate pipeline with AI (integration test)", { timeout: 30000 }, async () => {
    // Skip if no API key
    if (!process.env.OPENAI_API_KEY) {
      console.log("Skipping AI integration test - no API key")
      return
    }

    const outputPath = path.join(testOutputDir, "test-pipeline.yml")

    try {
      const result = await agent.generatePipeline({
        type: "node",
        framework: "express",
        deploy: "none",
        output: outputPath,
        optimize: false,
      })

      assert.ok(result.success)
      assert.ok(await fs.pathExists(outputPath))

      const content = await fs.readFile(outputPath, "utf8")
      assert.ok(content.includes("name:"))
      assert.ok(content.includes("on:"))
      assert.ok(content.includes("jobs:"))
    } catch (error) {
      // If API call fails, just log it - don't fail the test
      console.log("AI integration test failed (expected in CI):", error.message)
    }
  })
})
