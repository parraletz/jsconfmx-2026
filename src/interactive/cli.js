import chalk from "chalk"
import inquirer from "inquirer"
import { GitHubReviewerAgent } from "../agents/githubReviewer.js"
import { PipelineGeneratorAgent } from "../agents/pipelineGenerator.js"
import { DevOpsToolkit } from "../utils/devopsToolkit.js"

export async function startInteractiveMode() {
  console.log(
    chalk.blue.bold("\n🚀 Modo Interactivo - LangChain.js DevOps Agent")
  )
  console.log(chalk.gray("Selecciona una opción para comenzar:\n"))

  while (true) {
    const { action } = await inquirer.prompt([
      {
        type: "list",
        name: "action",
        message: "¿Qué te gustaría hacer?",
        choices: [
          {
            name: "🔧 Generar Pipeline de GitHub Actions",
            value: "generate_pipeline",
          },
          {
            name: "🔍 Revisar archivos de .github",
            value: "review_github",
          },
          {
            name: "📦 Analizar dependencias del proyecto",
            value: "analyze_deps",
          },
          {
            name: "🔒 Escaneo de seguridad",
            value: "security_scan",
          },
          {
            name: "🐳 Generar archivos Docker",
            value: "generate_docker",
          },
          {
            name: "✅ Validar archivos YAML",
            value: "validate_yaml",
          },
          {
            name: "❌ Salir",
            value: "exit",
          },
        ],
      },
    ])

    if (action === "exit") {
      console.log(chalk.green("\n👋 ¡Hasta luego!"))
      break
    }

    try {
      await handleAction(action)
    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}`))
    }

    // Preguntar si quiere continuar
    const { continueAction } = await inquirer.prompt([
      {
        type: "confirm",
        name: "continueAction",
        message: "¿Quieres realizar otra acción?",
        default: true,
      },
    ])

    if (!continueAction) {
      console.log(chalk.green("\n👋 ¡Hasta luego!"))
      break
    }

    console.log("\n" + "=".repeat(50) + "\n")
  }
}

async function handleAction(action) {
  switch (action) {
    case "generate_pipeline":
      await handleGeneratePipeline()
      break
    case "review_github":
      await handleReviewGitHub()
      break
    case "analyze_deps":
      await handleAnalyzeDependencies()
      break
    case "security_scan":
      await handleSecurityScan()
      break
    case "generate_docker":
      await handleGenerateDocker()
      break
    case "validate_yaml":
      await handleValidateYaml()
      break
    default:
      console.log(chalk.yellow("Acción no reconocida"))
  }
}

async function handleGeneratePipeline() {
  console.log(chalk.blue("\n🔧 Generador de Pipeline de GitHub Actions"))

  const answers = await inquirer.prompt([
    {
      type: "list",
      name: "type",
      message: "¿Qué tipo de aplicación es?",
      choices: [
        { name: "Node.js", value: "node" },
        { name: "Python", value: "python" },
        { name: "Docker", value: "docker" },
        { name: "Sitio estático", value: "static" },
        { name: "Otro", value: "other" },
      ],
    },
    {
      type: "list",
      name: "framework",
      message: "¿Qué framework utilizas?",
      choices: (answers) => {
        if (answers.type === "node") {
          return [
            "Express",
            "React",
            "Vue",
            "Next.js",
            "Nuxt.js",
            "Angular",
            "Svelte",
          ]
        } else if (answers.type === "python") {
          return ["Django", "Flask", "FastAPI", "Otro"]
        } else {
          return ["No aplica"]
        }
      },
      when: (answers) => answers.type !== "docker" && answers.type !== "static",
    },
    {
      type: "list",
      name: "deploy",
      message: "¿Dónde quieres desplegar?",
      choices: [
        { name: "Vercel", value: "vercel" },
        { name: "Netlify", value: "netlify" },
        { name: "GitHub Pages", value: "github-pages" },
        { name: "AWS", value: "aws" },
        { name: "Docker Registry", value: "docker" },
        { name: "No desplegar", value: "none" },
      ],
    },
    {
      type: "input",
      name: "output",
      message: "Ruta del archivo de salida:",
      default: ".github/workflows/ci-cd.yml",
    },
    {
      type: "confirm",
      name: "optimize",
      message: "¿Generar sugerencias de optimización?",
      default: true,
    },
  ])

  const agent = new PipelineGeneratorAgent()
  await agent.generatePipeline({
    type: answers.type,
    framework: answers.framework?.toLowerCase(),
    deploy: answers.deploy,
    output: answers.output,
    optimize: answers.optimize,
  })
}

async function handleReviewGitHub() {
  console.log(chalk.blue("\n🔍 Revisor de archivos .github"))

  const answers = await inquirer.prompt([
    {
      type: "input",
      name: "path",
      message: "Ruta a revisar:",
      default: ".github",
    },
    {
      type: "confirm",
      name: "recursive",
      message: "¿Revisión recursiva?",
      default: true,
    },
    {
      type: "confirm",
      name: "fix",
      message: "¿Aplicar correcciones automáticas?",
      default: false,
    },
  ])

  const agent = new GitHubReviewerAgent()
  await agent.reviewGitHubFiles(answers)
}

async function handleAnalyzeDependencies() {
  console.log(chalk.blue("\n📦 Analizando dependencias..."))

  const toolkit = new DevOpsToolkit()
  const analysis = await toolkit.analyzeDependencies()

  console.log(chalk.green("\n✅ Análisis completado"))
  console.log(
    chalk.gray(
      `📊 Package managers detectados: ${analysis.packageManagers.join(", ")}`
    )
  )

  if (analysis.vulnerabilities.length > 0) {
    console.log(
      chalk.red(
        `⚠️  Vulnerabilidades encontradas: ${analysis.vulnerabilities.length}`
      )
    )
  }

  if (analysis.recommendations.length > 0) {
    console.log(chalk.yellow("\n💡 Recomendaciones:"))
    analysis.recommendations.forEach((rec) => {
      console.log(chalk.yellow(`   - ${rec}`))
    })
  }
}

async function handleSecurityScan() {
  console.log(chalk.blue("\n🔒 Ejecutando escaneo de seguridad..."))

  const toolkit = new DevOpsToolkit()
  const report = await toolkit.securityScan()

  console.log(chalk.green("\n✅ Escaneo completado"))
  console.log(chalk.gray(`📊 Problemas encontrados: ${report.summary.total}`))

  if (report.summary.critical > 0) {
    console.log(chalk.red(`🚨 Críticos: ${report.summary.critical}`))
  }
  if (report.summary.high > 0) {
    console.log(chalk.yellow(`⚠️  Altos: ${report.summary.high}`))
  }
  if (report.summary.medium > 0) {
    console.log(chalk.blue(`ℹ️  Medios: ${report.summary.medium}`))
  }

  if (report.recommendations.length > 0) {
    console.log(chalk.yellow("\n💡 Recomendaciones:"))
    report.recommendations.forEach((rec) => {
      console.log(chalk.yellow(`   - ${rec}`))
    })
  }
}

async function handleGenerateDocker() {
  console.log(chalk.blue("\n🐳 Generador de archivos Docker"))

  const { dockerType } = await inquirer.prompt([
    {
      type: "list",
      name: "dockerType",
      message: "¿Qué quieres generar?",
      choices: [
        { name: "Dockerfile", value: "dockerfile" },
        { name: "docker-compose.yml", value: "compose" },
        { name: "Ambos", value: "both" },
      ],
    },
  ])

  const toolkit = new DevOpsToolkit()

  if (dockerType === "dockerfile" || dockerType === "both") {
    const dockerAnswers = await inquirer.prompt([
      {
        type: "list",
        name: "baseImage",
        message: "Imagen base:",
        choices: [
          "node:18-alpine",
          "node:20-alpine",
          "python:3.11-alpine",
          "python:3.12-alpine",
          "nginx:alpine",
          "ubuntu:22.04",
        ],
      },
      {
        type: "input",
        name: "port",
        message: "Puerto de la aplicación:",
        default: "3000",
        validate: (input) => {
          const port = parseInt(input)
          return (
            (port > 0 && port < 65536) || "Puerto debe estar entre 1 y 65535"
          )
        },
      },
      {
        type: "input",
        name: "installCommand",
        message: "Comando de instalación:",
        default: "npm ci",
      },
      {
        type: "input",
        name: "buildCommand",
        message: 'Comando de build (o "none" si no aplica):',
        default: "npm run build",
      },
      {
        type: "input",
        name: "startCommand",
        message: "Comando de inicio:",
        default: "npm start",
      },
    ])

    await toolkit.generateDockerfile({
      baseImage: dockerAnswers.baseImage,
      port: parseInt(dockerAnswers.port),
      installCommand: dockerAnswers.installCommand,
      buildCommand: dockerAnswers.buildCommand,
      startCommand: dockerAnswers.startCommand,
    })
  }

  if (dockerType === "compose" || dockerType === "both") {
    const composeAnswers = await inquirer.prompt([
      {
        type: "input",
        name: "serviceName",
        message: "Nombre del servicio:",
        default: "app",
      },
      {
        type: "input",
        name: "port",
        message: "Puerto:",
        default: "3000",
      },
      {
        type: "confirm",
        name: "addDatabase",
        message: "¿Agregar base de datos?",
        default: false,
      },
    ])

    let environment = {}
    let networks = []

    if (composeAnswers.addDatabase) {
      const { dbType } = await inquirer.prompt([
        {
          type: "list",
          name: "dbType",
          message: "Tipo de base de datos:",
          choices: ["PostgreSQL", "MySQL", "MongoDB", "Redis"],
        },
      ])

      environment.DATABASE_URL = `${dbType.toLowerCase()}://user:password@db:5432/mydb`
      networks = ["app-network"]
    }

    await toolkit.generateDockerCompose({
      serviceName: composeAnswers.serviceName,
      port: parseInt(composeAnswers.port),
      environment,
      networks,
    })
  }
}

async function handleValidateYaml() {
  console.log(chalk.blue("\n✅ Validador de archivos YAML"))

  const { filePath } = await inquirer.prompt([
    {
      type: "input",
      name: "filePath",
      message: "Ruta del archivo YAML a validar:",
      validate: (input) => {
        if (!input.trim()) {
          return "Por favor ingresa una ruta válida"
        }
        return true
      },
    },
  ])

  const toolkit = new DevOpsToolkit()
  await toolkit.validateYaml(filePath.trim())
}

// Función auxiliar para mostrar el progreso
export function showProgress(message, duration = 2000) {
  return new Promise((resolve) => {
    const spinner = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
    let i = 0

    const interval = setInterval(() => {
      process.stdout.write(`\r${chalk.blue(spinner[i])} ${message}`)
      i = (i + 1) % spinner.length
    }, 100)

    setTimeout(() => {
      clearInterval(interval)
      process.stdout.write(`\r${chalk.green("✅")} ${message}\n`)
      resolve()
    }, duration)
  })
}
