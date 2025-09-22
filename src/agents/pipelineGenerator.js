import { StringOutputParser } from "@langchain/core/output_parsers"
import { PromptTemplate } from "@langchain/core/prompts"
import { RunnableSequence } from "@langchain/core/runnables"
import { ChatOpenAI } from "@langchain/openai"
import chalk from "chalk"
import fs from "fs-extra"
import path from "path"
import yaml from "yaml"

export class PipelineGeneratorAgent {
  constructor() {
    this.llm = new ChatOpenAI({
      modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: parseFloat(process.env.TEMPERATURE) || 0.1,
    })

    this.pipelineTemplate = PromptTemplate.fromTemplate(`
Eres un experto en DevOps y GitHub Actions. Tu tarea es generar un pipeline de CI/CD completo y optimizado.

CONTEXTO DEL PROYECTO:
- Tipo de aplicación: {type}
- Framework: {framework}
- Plataforma de despliegue: {deploy}
- Descripción adicional: {description}

REQUISITOS DEL PIPELINE:
1. Debe incluir pasos de CI (testing, linting, build)
2. Debe incluir pasos de CD (deploy) si se especifica plataforma
3. Debe usar las mejores prácticas de seguridad
4. Debe ser eficiente y usar cache cuando sea posible
5. Debe incluir notificaciones de estado
6. Debe manejar diferentes ramas (main, develop, feature branches)

ESTRUCTURA REQUERIDA:
- name: Nombre descriptivo del workflow
- on: Triggers apropiados (push, pull_request, etc.)
- jobs: Al menos un job de CI y uno de CD si aplica
- steps: Pasos detallados con actions oficiales

CONSIDERACIONES ESPECIALES:
- Para Node.js: usar node_modules cache, múltiples versiones de Node
- Para Python: usar pip cache, virtual environments
- Para Docker: usar Docker layer caching
- Para despliegues: usar secrets para credenciales

Genera SOLO el contenido YAML del archivo de GitHub Actions, sin explicaciones adicionales.
El YAML debe ser válido y estar listo para usar.
`)

    this.optimizationTemplate = PromptTemplate.fromTemplate(`
Analiza el siguiente pipeline de GitHub Actions y sugiere optimizaciones:

PIPELINE ACTUAL:
{pipeline}

ASPECTOS A REVISAR:
1. Eficiencia (uso de cache, paralelización)
2. Seguridad (manejo de secrets, permisos)
3. Mantenibilidad (reutilización, claridad)
4. Robustez (manejo de errores, timeouts)
5. Costos (uso de runners, tiempo de ejecución)

Proporciona:
1. Lista de optimizaciones sugeridas
2. Pipeline mejorado (solo si hay cambios significativos)
3. Explicación de los beneficios de cada optimización

Formato de respuesta:
## Optimizaciones Sugeridas
[Lista de optimizaciones]

## Pipeline Mejorado
[YAML del pipeline optimizado, solo si hay cambios]

## Beneficios
[Explicación de beneficios]
`)
  }

  async generatePipeline(options) {
    try {
      console.log(chalk.blue("🤖 Analizando requisitos del proyecto..."))

      // Detectar información del proyecto automáticamente
      const projectInfo = await this.detectProjectInfo()

      const context = {
        type: options.type || projectInfo.type || "node",
        framework: options.framework || projectInfo.framework || "express",
        deploy: options.deploy || "none",
        description:
          projectInfo.description || "Proyecto generado automáticamente",
      }

      console.log(chalk.gray(`📋 Configuración detectada:`))
      console.log(chalk.gray(`   Tipo: ${context.type}`))
      console.log(chalk.gray(`   Framework: ${context.framework}`))
      console.log(chalk.gray(`   Despliegue: ${context.deploy}`))

      // Crear la cadena de procesamiento
      const chain = RunnableSequence.from([
        this.pipelineTemplate,
        this.llm,
        new StringOutputParser(),
      ])

      console.log(chalk.blue("🔧 Generando pipeline con IA..."))
      const pipelineContent = await chain.invoke(context)

      // Validar YAML generado
      try {
        yaml.parse(pipelineContent)
        console.log(chalk.green("✅ YAML válido generado"))
      } catch (yamlError) {
        console.warn(
          chalk.yellow(
            "⚠️  YAML generado tiene errores, intentando corregir..."
          )
        )
        // Aquí podrías implementar lógica de corrección automática
      }

      // Crear directorio si no existe
      const outputPath = path.resolve(options.output)
      const outputDir = path.dirname(outputPath)
      await fs.ensureDir(outputDir)

      // Guardar archivo
      await fs.writeFile(outputPath, pipelineContent, "utf8")
      console.log(chalk.green(`📁 Pipeline guardado en: ${outputPath}`))

      // Generar optimizaciones si se solicita
      if (options.optimize !== false) {
        console.log(chalk.blue("🚀 Generando optimizaciones..."))
        await this.generateOptimizations(pipelineContent)
      }

      return {
        success: true,
        path: outputPath,
        content: pipelineContent,
      }
    } catch (error) {
      console.error(chalk.red("❌ Error generando pipeline:"), error)
      throw error
    }
  }

  async detectProjectInfo() {
    const info = {
      type: "node",
      framework: "express",
      description: "Proyecto detectado automáticamente",
    }

    try {
      // Detectar tipo de proyecto por archivos
      const packageJsonPath = path.resolve("package.json")
      const requirementsPath = path.resolve("requirements.txt")
      const dockerfilePath = path.resolve("Dockerfile")

      if (await fs.pathExists(packageJsonPath)) {
        const packageJson = await fs.readJson(packageJsonPath)
        info.type = "node"
        info.description = packageJson.description || info.description

        // Detectar framework
        const deps = {
          ...packageJson.dependencies,
          ...packageJson.devDependencies,
        }
        if (deps.react) info.framework = "react"
        else if (deps.vue) info.framework = "vue"
        else if (deps.angular) info.framework = "angular"
        else if (deps.next) info.framework = "nextjs"
        else if (deps.nuxt) info.framework = "nuxt"
        else if (deps.express) info.framework = "express"
        else if (deps.fastify) info.framework = "fastify"
      } else if (await fs.pathExists(requirementsPath)) {
        info.type = "python"
        // Detectar framework Python
        const requirements = await fs.readFile(requirementsPath, "utf8")
        if (requirements.includes("django")) info.framework = "django"
        else if (requirements.includes("flask")) info.framework = "flask"
        else if (requirements.includes("fastapi")) info.framework = "fastapi"
      } else if (await fs.pathExists(dockerfilePath)) {
        info.type = "docker"
      }
    } catch (error) {
      console.log(chalk.gray("ℹ️  Usando configuración por defecto"))
    }

    return info
  }

  async generateOptimizations(pipelineContent) {
    try {
      const optimizationChain = RunnableSequence.from([
        this.optimizationTemplate,
        this.llm,
        new StringOutputParser(),
      ])

      const optimizations = await optimizationChain.invoke({
        pipeline: pipelineContent,
      })

      // Guardar optimizaciones en un archivo separado
      const optimizationsPath = path.resolve(
        ".github/PIPELINE_OPTIMIZATIONS.md"
      )
      await fs.ensureDir(path.dirname(optimizationsPath))
      await fs.writeFile(optimizationsPath, optimizations, "utf8")

      console.log(
        chalk.green(`📊 Optimizaciones guardadas en: ${optimizationsPath}`)
      )
    } catch (error) {
      console.warn(
        chalk.yellow("⚠️  No se pudieron generar optimizaciones:"),
        error.message
      )
    }
  }

  // Método para generar pipelines específicos por tipo
  async generateSpecificPipeline(type, options = {}) {
    const templates = {
      node: this.getNodePipelineTemplate(),
      python: this.getPythonPipelineTemplate(),
      docker: this.getDockerPipelineTemplate(),
      static: this.getStaticSitePipelineTemplate(),
    }

    const template = templates[type] || templates.node
    return template(options)
  }

  getNodePipelineTemplate() {
    return (options) => `
name: Node.js CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Run tests
      run: npm test
    
    - name: Build application
      run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20.x'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build for production
      run: npm run build
    
    ${
      options.deploy === "vercel"
        ? `
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: \${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: \${{ secrets.ORG_ID }}
        vercel-project-id: \${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
    `
        : ""
    }
`
  }

  getPythonPipelineTemplate() {
    return (options) => `
name: Python CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ['3.9', '3.10', '3.11']
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Python \${{ matrix.python-version }}
      uses: actions/setup-python@v4
      with:
        python-version: \${{ matrix.python-version }}
    
    - name: Cache pip packages
      uses: actions/cache@v3
      with:
        path: ~/.cache/pip
        key: \${{ runner.os }}-pip-\${{ hashFiles('**/requirements.txt') }}
    
    - name: Install dependencies
      run: |
        python -m pip install --upgrade pip
        pip install -r requirements.txt
        pip install pytest flake8
    
    - name: Lint with flake8
      run: flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
    
    - name: Test with pytest
      run: pytest
`
  }

  getDockerPipelineTemplate() {
    return (options) => `
name: Docker CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
    
    - name: Build Docker image
      uses: docker/build-push-action@v5
      with:
        context: .
        push: false
        tags: app:test
        cache-from: type=gha
        cache-to: type=gha,mode=max
    
    - name: Run tests in container
      run: |
        docker run --rm app:test npm test

  deploy:
    needs: build-and-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
    
    - name: Login to Container Registry
      uses: docker/login-action@v3
      with:
        registry: ghcr.io
        username: \${{ github.actor }}
        password: \${{ secrets.GITHUB_TOKEN }}
    
    - name: Build and push Docker image
      uses: docker/build-push-action@v5
      with:
        context: .
        push: true
        tags: ghcr.io/\${{ github.repository }}:latest
        cache-from: type=gha
        cache-to: type=gha,mode=max
`
  }

  getStaticSitePipelineTemplate() {
    return (options) => `
name: Static Site CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20.x'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build site
      run: npm run build
    
    - name: Deploy to GitHub Pages
      if: github.ref == 'refs/heads/main'
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: \${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
`
  }
}
