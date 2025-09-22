import chalk from "chalk"
import { exec } from "child_process"
import fs from "fs-extra"
import path from "path"
import { promisify } from "util"
import yaml from "yaml"

const execAsync = promisify(exec)

export class DevOpsToolkit {
  constructor() {
    this.supportedFiles = {
      yaml: [".yml", ".yaml"],
      json: [".json"],
      docker: ["Dockerfile", "docker-compose.yml", "docker-compose.yaml"],
      package: [
        "package.json",
        "requirements.txt",
        "Gemfile",
        "go.mod",
        "pom.xml",
      ],
    }
  }

  async validateYaml(filePath) {
    try {
      console.log(chalk.blue(`🔍 Validando archivo YAML: ${filePath}`))

      if (!(await fs.pathExists(filePath))) {
        throw new Error(`Archivo no encontrado: ${filePath}`)
      }

      const content = await fs.readFile(filePath, "utf8")

      // Validar sintaxis YAML
      const parsed = yaml.parse(content)

      console.log(chalk.green(`✅ Sintaxis YAML válida`))

      // Validaciones específicas para GitHub Actions
      if (filePath.includes("workflows")) {
        await this.validateGitHubWorkflow(parsed, filePath)
      }

      // Validaciones para docker-compose
      if (path.basename(filePath).includes("docker-compose")) {
        await this.validateDockerCompose(parsed, filePath)
      }

      return { valid: true, parsed }
    } catch (error) {
      console.error(chalk.red(`❌ Error validando YAML: ${error.message}`))
      return { valid: false, error: error.message }
    }
  }

  async validateGitHubWorkflow(workflow, filePath) {
    const issues = []

    // Verificar campos requeridos
    if (!workflow.name) {
      issues.push('Falta el campo "name" en el workflow')
    }

    if (!workflow.on) {
      issues.push('Falta el campo "on" (triggers) en el workflow')
    }

    if (!workflow.jobs) {
      issues.push('Falta el campo "jobs" en el workflow')
    }

    // Verificar estructura de jobs
    if (workflow.jobs) {
      for (const [jobName, job] of Object.entries(workflow.jobs)) {
        if (!job["runs-on"]) {
          issues.push(`Job "${jobName}" no tiene especificado "runs-on"`)
        }

        if (!job.steps || !Array.isArray(job.steps)) {
          issues.push(`Job "${jobName}" no tiene steps válidos`)
        }
      }
    }

    // Verificar uso de secrets
    const content = await fs.readFile(filePath, "utf8")
    const secretsUsage = content.match(/\$\{\{\s*secrets\.\w+\s*\}\}/g) || []

    if (secretsUsage.length > 0) {
      console.log(
        chalk.yellow(`⚠️  Secrets detectados: ${secretsUsage.length}`)
      )
      secretsUsage.forEach((secret) => {
        console.log(chalk.gray(`   - ${secret}`))
      })
    }

    if (issues.length > 0) {
      console.log(chalk.yellow(`⚠️  Issues encontrados en el workflow:`))
      issues.forEach((issue) => {
        console.log(chalk.yellow(`   - ${issue}`))
      })
    } else {
      console.log(chalk.green(`✅ Workflow válido`))
    }

    return { issues, secretsCount: secretsUsage.length }
  }

  async validateDockerCompose(compose, filePath) {
    const issues = []

    // Verificar versión
    if (!compose.version && !compose.services) {
      issues.push('Archivo docker-compose debe tener "version" o "services"')
    }

    // Verificar servicios
    if (compose.services) {
      for (const [serviceName, service] of Object.entries(compose.services)) {
        if (!service.image && !service.build) {
          issues.push(`Servicio "${serviceName}" debe tener "image" o "build"`)
        }
      }
    }

    if (issues.length > 0) {
      console.log(chalk.yellow(`⚠️  Issues encontrados en docker-compose:`))
      issues.forEach((issue) => {
        console.log(chalk.yellow(`   - ${issue}`))
      })
    } else {
      console.log(chalk.green(`✅ Docker Compose válido`))
    }

    return { issues }
  }

  async analyzeDependencies() {
    try {
      console.log(chalk.blue(`📦 Analizando dependencias del proyecto...`))

      const analysis = {
        packageManagers: [],
        dependencies: {},
        vulnerabilities: [],
        outdated: [],
        recommendations: [],
      }

      // Analizar package.json (Node.js)
      if (await fs.pathExists("package.json")) {
        const packageJson = await fs.readJson("package.json")
        analysis.packageManagers.push("npm")
        analysis.dependencies.npm = {
          dependencies: Object.keys(packageJson.dependencies || {}),
          devDependencies: Object.keys(packageJson.devDependencies || {}),
          total: Object.keys({
            ...packageJson.dependencies,
            ...packageJson.devDependencies,
          }).length,
        }

        console.log(chalk.green(`✅ package.json encontrado`))
        console.log(
          chalk.gray(
            `   - Dependencias: ${analysis.dependencies.npm.dependencies.length}`
          )
        )
        console.log(
          chalk.gray(
            `   - Dev Dependencies: ${analysis.dependencies.npm.devDependencies.length}`
          )
        )

        // Verificar vulnerabilidades con npm audit (si está disponible)
        try {
          const { stdout } = await execAsync("npm audit --json", {
            timeout: 10000,
          })
          const auditResult = JSON.parse(stdout)
          if (auditResult.vulnerabilities) {
            const vulnCount = Object.keys(auditResult.vulnerabilities).length
            analysis.vulnerabilities.push({
              manager: "npm",
              count: vulnCount,
              details: auditResult.vulnerabilities,
            })

            if (vulnCount > 0) {
              console.log(
                chalk.red(`⚠️  ${vulnCount} vulnerabilidades encontradas`)
              )
            }
          }
        } catch (auditError) {
          console.log(chalk.gray(`ℹ️  No se pudo ejecutar npm audit`))
        }
      }

      // Analizar requirements.txt (Python)
      if (await fs.pathExists("requirements.txt")) {
        const requirements = await fs.readFile("requirements.txt", "utf8")
        const deps = requirements
          .split("\n")
          .filter((line) => line.trim() && !line.startsWith("#"))
          .map((line) =>
            line.split("==")[0].split(">=")[0].split("<=")[0].trim()
          )

        analysis.packageManagers.push("pip")
        analysis.dependencies.pip = {
          dependencies: deps,
          total: deps.length,
        }

        console.log(chalk.green(`✅ requirements.txt encontrado`))
        console.log(chalk.gray(`   - Dependencias: ${deps.length}`))
      }

      // Analizar Gemfile (Ruby)
      if (await fs.pathExists("Gemfile")) {
        analysis.packageManagers.push("bundler")
        console.log(chalk.green(`✅ Gemfile encontrado`))
      }

      // Analizar go.mod (Go)
      if (await fs.pathExists("go.mod")) {
        analysis.packageManagers.push("go modules")
        console.log(chalk.green(`✅ go.mod encontrado`))
      }

      // Generar recomendaciones
      if (analysis.packageManagers.length === 0) {
        analysis.recommendations.push(
          "No se encontraron archivos de dependencias estándar"
        )
      }

      if (analysis.vulnerabilities.length > 0) {
        analysis.recommendations.push("Ejecutar actualizaciones de seguridad")
        analysis.recommendations.push(
          "Considerar usar herramientas como Dependabot"
        )
      }

      // Guardar análisis
      const reportPath = path.resolve("DEPENDENCY_ANALYSIS.json")
      await fs.writeJson(reportPath, analysis, { spaces: 2 })
      console.log(chalk.green(`📊 Análisis guardado en: ${reportPath}`))

      return analysis
    } catch (error) {
      console.error(
        chalk.red(`❌ Error analizando dependencias: ${error.message}`)
      )
      throw error
    }
  }

  async securityScan(scanPath = ".") {
    try {
      console.log(chalk.blue(`🔒 Ejecutando escaneo de seguridad básico...`))

      const securityIssues = []
      const recommendations = []

      // Verificar archivos sensibles
      const sensitiveFiles = [
        ".env",
        "config.json",
        "secrets.json",
        "private.key",
        "id_rsa",
        "credentials.json",
      ]

      for (const file of sensitiveFiles) {
        const filePath = path.join(scanPath, file)
        if (await fs.pathExists(filePath)) {
          securityIssues.push({
            type: "sensitive_file",
            file: filePath,
            severity: "high",
            message: `Archivo sensible detectado: ${file}`,
          })

          // Verificar si está en .gitignore
          const gitignorePath = path.join(scanPath, ".gitignore")
          if (await fs.pathExists(gitignorePath)) {
            const gitignore = await fs.readFile(gitignorePath, "utf8")
            if (!gitignore.includes(file)) {
              securityIssues.push({
                type: "not_ignored",
                file: filePath,
                severity: "critical",
                message: `${file} no está en .gitignore`,
              })
            }
          }
        }
      }

      // Verificar hardcoded secrets en archivos comunes
      const codeFiles = await this.findCodeFiles(scanPath)
      const secretPatterns = [
        /api[_-]?key[_-]?[:=][\s]*['"]\w+['"]/gi,
        /password[_-]?[:=][\s]*['"]\w+['"]/gi,
        /secret[_-]?[:=][\s]*['"]\w+['"]/gi,
        /token[_-]?[:=][\s]*['"]\w+['"]/gi,
        /AKIA[0-9A-Z]{16}/g, // AWS Access Key
        /ghp_[0-9a-zA-Z]{36}/g, // GitHub Personal Access Token
      ]

      for (const file of codeFiles.slice(0, 10)) {
        // Limitar a 10 archivos para no sobrecargar
        try {
          const content = await fs.readFile(file, "utf8")

          for (const pattern of secretPatterns) {
            const matches = content.match(pattern)
            if (matches) {
              securityIssues.push({
                type: "hardcoded_secret",
                file,
                severity: "high",
                message: `Posible secret hardcodeado encontrado en ${path.basename(
                  file
                )}`,
                matches: matches.length,
              })
            }
          }
        } catch (error) {
          // Ignorar errores de lectura de archivos
        }
      }

      // Verificar configuración de GitHub Actions
      const workflowsPath = ".github/workflows"
      if (await fs.pathExists(workflowsPath)) {
        const workflows = await fs.readdir(workflowsPath)

        for (const workflow of workflows) {
          if (workflow.endsWith(".yml") || workflow.endsWith(".yaml")) {
            const workflowPath = path.join(workflowsPath, workflow)
            const content = await fs.readFile(workflowPath, "utf8")

            // Verificar permisos excesivos
            if (
              content.includes("permissions:") &&
              content.includes("write-all")
            ) {
              securityIssues.push({
                type: "excessive_permissions",
                file: workflowPath,
                severity: "medium",
                message: "Workflow con permisos excesivos (write-all)",
              })
            }

            // Verificar uso de pull_request_target
            if (content.includes("pull_request_target")) {
              securityIssues.push({
                type: "dangerous_trigger",
                file: workflowPath,
                severity: "high",
                message: "Uso de pull_request_target puede ser peligroso",
              })
            }
          }
        }
      }

      // Generar recomendaciones
      if (securityIssues.length === 0) {
        recommendations.push("No se encontraron problemas de seguridad obvios")
      } else {
        recommendations.push(
          "Revisar y corregir los problemas de seguridad identificados"
        )
        recommendations.push(
          "Considerar usar herramientas de escaneo más avanzadas"
        )
        recommendations.push("Implementar pre-commit hooks para validación")
      }

      // Mostrar resultados
      console.log(chalk.green(`✅ Escaneo completado`))
      console.log(
        chalk.gray(`📊 Problemas encontrados: ${securityIssues.length}`)
      )

      if (securityIssues.length > 0) {
        console.log(chalk.yellow(`\n⚠️  Problemas de seguridad:`))
        securityIssues.forEach((issue) => {
          const color =
            issue.severity === "critical"
              ? chalk.red
              : issue.severity === "high"
              ? chalk.yellow
              : chalk.gray
          console.log(
            color(`   [${issue.severity.toUpperCase()}] ${issue.message}`)
          )
        })
      }

      // Guardar reporte
      const report = {
        timestamp: new Date().toISOString(),
        issues: securityIssues,
        recommendations,
        summary: {
          total: securityIssues.length,
          critical: securityIssues.filter((i) => i.severity === "critical")
            .length,
          high: securityIssues.filter((i) => i.severity === "high").length,
          medium: securityIssues.filter((i) => i.severity === "medium").length,
          low: securityIssues.filter((i) => i.severity === "low").length,
        },
      }

      const reportPath = path.resolve("SECURITY_SCAN.json")
      await fs.writeJson(reportPath, report, { spaces: 2 })
      console.log(
        chalk.green(`📊 Reporte de seguridad guardado en: ${reportPath}`)
      )

      return report
    } catch (error) {
      console.error(
        chalk.red(`❌ Error en escaneo de seguridad: ${error.message}`)
      )
      throw error
    }
  }

  async findCodeFiles(scanPath = ".") {
    const extensions = [
      ".js",
      ".ts",
      ".py",
      ".rb",
      ".go",
      ".java",
      ".php",
      ".cs",
    ]
    const files = []

    const scanDir = async (dir) => {
      try {
        const items = await fs.readdir(dir)

        for (const item of items) {
          const itemPath = path.join(dir, item)
          const stats = await fs.stat(itemPath)

          if (
            stats.isDirectory() &&
            !item.startsWith(".") &&
            item !== "node_modules"
          ) {
            await scanDir(itemPath)
          } else if (stats.isFile()) {
            const ext = path.extname(item)
            if (extensions.includes(ext)) {
              files.push(itemPath)
            }
          }
        }
      } catch (error) {
        // Ignorar errores de acceso a directorios
      }
    }

    await scanDir(scanPath)
    return files
  }

  async generateDockerfile(options = {}) {
    const {
      baseImage = "node:18-alpine",
      workdir = "/app",
      port = 3000,
      installCommand = "npm ci",
      buildCommand = "npm run build",
      startCommand = "npm start",
    } = options

    const dockerfile = `# Dockerfile generado automáticamente
FROM ${baseImage}

# Establecer directorio de trabajo
WORKDIR ${workdir}

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN ${installCommand}

# Copiar código fuente
COPY . .

# Construir aplicación (si es necesario)
${buildCommand !== "none" ? `RUN ${buildCommand}` : "# No build step required"}

# Exponer puerto
EXPOSE ${port}

# Configurar usuario no root para seguridad
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs

# Comando de inicio
# ${startCommand}
CMD ${JSON.stringify(startCommand.split(" "))}
`

    const dockerfilePath = path.resolve("Dockerfile")
    await fs.writeFile(dockerfilePath, dockerfile, "utf8")

    console.log(chalk.green(`🐳 Dockerfile generado en: ${dockerfilePath}`))
    return dockerfilePath
  }

  async generateDockerCompose(options = {}) {
    const {
      serviceName = "app",
      port = 3000,
      environment = {},
      volumes = [],
      networks = [],
    } = options

    const compose = {
      version: "3.8",
      services: {
        [serviceName]: {
          build: ".",
          ports: [`${port}:${port}`],
          environment: {
            NODE_ENV: "production",
            ...environment,
          },
        },
      },
    }

    if (volumes.length > 0) {
      compose.services[serviceName].volumes = volumes
    }

    if (networks.length > 0) {
      compose.services[serviceName].networks = networks
      compose.networks = {}
      networks.forEach((network) => {
        compose.networks[network] = { driver: "bridge" }
      })
    }

    const composeContent = yaml.stringify(compose)
    const composePath = path.resolve("docker-compose.yml")
    await fs.writeFile(composePath, composeContent, "utf8")

    console.log(
      chalk.green(`🐳 docker-compose.yml generado en: ${composePath}`)
    )
    return composePath
  }

  async optimizeDockerfile(dockerfilePath) {
    try {
      const content = await fs.readFile(dockerfilePath, "utf8")
      let optimized = content

      // Optimizaciones básicas
      const optimizations = []

      // Usar multi-stage builds si es apropiado
      if (!content.includes("FROM") || content.split("FROM").length < 3) {
        optimizations.push(
          "Considerar usar multi-stage builds para reducir tamaño de imagen"
        )
      }

      // Verificar uso de .dockerignore
      if (!(await fs.pathExists(".dockerignore"))) {
        optimizations.push(
          "Crear archivo .dockerignore para excluir archivos innecesarios"
        )

        const dockerignore = `node_modules
npm-debug.log
Dockerfile
.dockerignore
.git
.gitignore
README.md
.env
.nyc_output
coverage
.nyc_output
.coverage
.coverage/
*.md
`
        await fs.writeFile(".dockerignore", dockerignore, "utf8")
        console.log(chalk.green("📁 .dockerignore creado"))
      }

      console.log(chalk.blue("🚀 Optimizaciones sugeridas para Dockerfile:"))
      optimizations.forEach((opt) => {
        console.log(chalk.gray(`   - ${opt}`))
      })

      return { optimizations, optimizedContent: optimized }
    } catch (error) {
      console.error(
        chalk.red(`❌ Error optimizando Dockerfile: ${error.message}`)
      )
      throw error
    }
  }
}
