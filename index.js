#!/usr/bin/env node

import chalk from "chalk"
import { Command } from "commander"
import dotenv from "dotenv"
import { GitHubReviewerAgent } from "./src/agents/githubReviewer.js"
import { PipelineGeneratorAgent } from "./src/agents/pipelineGenerator.js"
import { DevOpsToolkit } from "./src/utils/devopsToolkit.js"

// Cargar variables de entorno
dotenv.config()

const program = new Command()

console.log(chalk.blue.bold("🚀 LangChain.js DevOps Agent"))
console.log(chalk.gray("Automatización inteligente para DevOps con IA\n"))

program
  .name("langchain-devops")
  .description(
    "Agente de DevOps con LangChain.js para automatización de pipelines y revisión de código"
  )
  .version("1.0.0")

// Comando para generar pipelines
program
  .command("generate-pipeline")
  .description("Genera un pipeline de GitHub Actions usando IA")
  .option(
    "-t, --type <type>",
    "Tipo de aplicación (node, python, docker, etc.)",
    "node"
  )
  .option(
    "-f, --framework <framework>",
    "Framework específico (express, react, vue, etc.)"
  )
  .option(
    "-d, --deploy <platform>",
    "Plataforma de despliegue (vercel, netlify, aws, etc.)"
  )
  .option(
    "-o, --output <path>",
    "Ruta de salida del archivo",
    ".github/workflows/ci-cd.yml"
  )
  .action(async (options) => {
    try {
      console.log(chalk.yellow("🔧 Generando pipeline de GitHub Actions..."))
      const agent = new PipelineGeneratorAgent()
      await agent.generatePipeline(options)
      console.log(chalk.green("✅ Pipeline generado exitosamente!"))
    } catch (error) {
      console.error(chalk.red("❌ Error generando pipeline:"), error.message)
      process.exit(1)
    }
  })

// Comando para revisar código de GitHub
program
  .command("review-github")
  .description("Revisa archivos en la carpeta .github usando IA")
  .option("-p, --path <path>", "Ruta a revisar", ".github")
  .option("-r, --recursive", "Revisión recursiva", false)
  .option("--fix", "Aplicar correcciones automáticamente", false)
  .action(async (options) => {
    try {
      console.log(chalk.yellow("🔍 Revisando archivos de GitHub..."))
      const agent = new GitHubReviewerAgent()
      await agent.reviewGitHubFiles(options)
      console.log(chalk.green("✅ Revisión completada!"))
    } catch (error) {
      console.error(chalk.red("❌ Error en la revisión:"), error.message)
      process.exit(1)
    }
  })

// Comando para herramientas DevOps
program
  .command("tools")
  .description("Herramientas útiles de DevOps")
  .option("--validate-yaml <file>", "Validar archivo YAML")
  .option("--analyze-deps", "Analizar dependencias del proyecto")
  .option("--security-scan", "Escaneo de seguridad básico")
  .action(async (options) => {
    try {
      const toolkit = new DevOpsToolkit()

      if (options.validateYaml) {
        await toolkit.validateYaml(options.validateYaml)
      }

      if (options.analyzeDeps) {
        await toolkit.analyzeDependencies()
      }

      if (options.securityScan) {
        await toolkit.securityScan()
      }
    } catch (error) {
      console.error(chalk.red("❌ Error en herramientas:"), error.message)
      process.exit(1)
    }
  })

// Comando interactivo
program
  .command("interactive")
  .description("Modo interactivo para configurar y ejecutar tareas")
  .action(async () => {
    const { startInteractiveMode } = await import("./src/interactive/cli.js")
    await startInteractiveMode()
  })

// Verificar configuración
if (!process.env.OPENAI_API_KEY) {
  console.warn(
    chalk.yellow(
      "⚠️  OPENAI_API_KEY no está configurada. Copia .env.example a .env y configura tu API key."
    )
  )
}

program.parse()
