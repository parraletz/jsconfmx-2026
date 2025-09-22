# 📚 Ejemplos de Uso

Esta guía contiene ejemplos prácticos de cómo usar el LangChain.js DevOps Agent en diferentes escenarios.

## 🚀 Ejemplos Básicos

### 1. Generar Pipeline Simple

```javascript
import { PipelineGeneratorAgent } from "./src/agents/pipelineGenerator.js"

const agent = new PipelineGeneratorAgent()

// Pipeline básico para aplicación Node.js
await agent.generatePipeline({
  type: "node",
  framework: "express",
  deploy: "none",
  output: ".github/workflows/ci.yml",
})
```

### 2. Revisar Archivos de GitHub

```javascript
import { GitHubReviewerAgent } from "./src/agents/githubReviewer.js"

const reviewer = new GitHubReviewerAgent()

// Revisar toda la carpeta .github
const result = await reviewer.reviewGitHubFiles({
  path: ".github",
  recursive: true,
  fix: false,
})

console.log(`Archivos revisados: ${result.reviewedFiles}/${result.totalFiles}`)
```

### 3. Análisis de Seguridad

```javascript
import { DevOpsToolkit } from "./src/utils/devopsToolkit.js"

const toolkit = new DevOpsToolkit()

// Escaneo de seguridad completo
const report = await toolkit.securityScan()

console.log(`Problemas encontrados: ${report.summary.total}`)
console.log(`Críticos: ${report.summary.critical}`)
```

## 🏗️ Ejemplos por Tipo de Proyecto

### Aplicación React con Vercel

```javascript
const agent = new PipelineGeneratorAgent()

await agent.generatePipeline({
  type: "node",
  framework: "react",
  deploy: "vercel",
  output: ".github/workflows/react-vercel.yml",
})
```

**Pipeline generado:**

```yaml
name: React CI/CD with Vercel

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: "npm"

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

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: "--prod"
```

### API Python con FastAPI

```javascript
await agent.generatePipeline({
  type: "python",
  framework: "fastapi",
  deploy: "docker",
  output: ".github/workflows/python-api.yml",
})
```

### Aplicación Full-Stack con Docker

```javascript
await agent.generatePipeline({
  type: "docker",
  framework: "none",
  deploy: "docker",
  output: ".github/workflows/docker-fullstack.yml",
})
```

## 🔍 Ejemplos de Revisión de Código

### Revisar Workflow Específico

```javascript
const reviewer = new GitHubReviewerAgent()

// Revisar un workflow específico
const result = await reviewer.reviewWorkflow(".github/workflows/ci.yml")

console.log("Revisión completada:", result.success)
```

### Análisis de Dependencias de Actions

```javascript
// Analizar qué GitHub Actions usa un workflow
const deps = await reviewer.analyzeDependencies(".github/workflows/ci.yml")

console.log("Actions encontradas:")
deps.actions.forEach((action) => {
  console.log(`  - ${action}`)
})
```

### Validación de Sintaxis YAML

```javascript
// Validar sintaxis de múltiples archivos
const files = [
  ".github/workflows/ci.yml",
  ".github/workflows/cd.yml",
  ".github/dependabot.yml",
]

for (const file of files) {
  const result = await reviewer.validateYamlSyntax(file)
  if (result.valid) {
    console.log(`✅ ${file}: Válido`)
  } else {
    console.log(`❌ ${file}: ${result.error}`)
  }
}
```

## 🛠️ Ejemplos de DevOps Toolkit

### Análisis Completo de Proyecto

```javascript
const toolkit = new DevOpsToolkit()

// 1. Analizar dependencias
const deps = await toolkit.analyzeDependencies()
console.log("Package managers:", deps.packageManagers)

// 2. Escaneo de seguridad
const security = await toolkit.securityScan()
console.log("Problemas de seguridad:", security.summary.total)

// 3. Validar archivos YAML
await toolkit.validateYaml(".github/workflows/ci.yml")
```

### Generar Archivos Docker

```javascript
// Generar Dockerfile optimizado
const dockerfilePath = await toolkit.generateDockerfile({
  baseImage: "node:18-alpine",
  port: 3000,
  installCommand: "npm ci --only=production",
  buildCommand: "npm run build",
  startCommand: "npm start",
})

// Generar docker-compose.yml
const composePath = await toolkit.generateDockerCompose({
  serviceName: "web-app",
  port: 3000,
  environment: {
    NODE_ENV: "production",
    PORT: "3000",
  },
  volumes: ["./data:/app/data"],
  networks: ["app-network"],
})
```

### Optimizar Dockerfile Existente

```javascript
// Analizar y optimizar Dockerfile
const optimization = await toolkit.optimizeDockerfile("./Dockerfile")

console.log("Optimizaciones sugeridas:")
optimization.optimizations.forEach((opt) => {
  console.log(`  - ${opt}`)
})
```

## 🎯 Casos de Uso Avanzados

### Pipeline Multi-Entorno

```javascript
// Generar pipeline que despliega a múltiples entornos
const multiEnvPipeline = `
name: Multi-Environment Deployment

on:
  push:
    branches: [ main, develop, staging ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run tests
        run: npm test

  deploy-dev:
    needs: test
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    environment: development
    steps:
      - name: Deploy to Dev
        run: echo "Deploying to development"

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy to Staging
        run: echo "Deploying to staging"

  deploy-prod:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy to Production
        run: echo "Deploying to production"
`

await fs.writeFile(".github/workflows/multi-env.yml", multiEnvPipeline)
```

### Monorepo con Nx

```javascript
// Pipeline para monorepo con Nx
await agent.generatePipeline({
  type: "node",
  framework: "nx",
  deploy: "multiple",
  output: ".github/workflows/nx-monorepo.yml",
})
```

### Pipeline con Matrix Strategy

```javascript
const matrixPipeline = `
name: Matrix Testing

on: [push, pull_request]

jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16.x, 18.x, 20.x]
        exclude:
          - os: windows-latest
            node-version: 16.x

    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
`
```

## 🔒 Ejemplos de Seguridad

### Escaneo de Secrets Hardcodeados

```javascript
const toolkit = new DevOpsToolkit()

// Buscar secrets hardcodeados en el código
const codeFiles = await toolkit.findCodeFiles()
const secretPatterns = [
  /api[_-]?key[_-]?=[\s]*['"]\w+['"]/gi,
  /password[_-]?=[\s]*['"]\w+['"]/gi,
  /AKIA[0-9A-Z]{16}/g, // AWS Access Key
]

for (const file of codeFiles) {
  const content = await fs.readFile(file, "utf8")

  for (const pattern of secretPatterns) {
    const matches = content.match(pattern)
    if (matches) {
      console.log(`⚠️ Posible secret en ${file}: ${matches.length} matches`)
    }
  }
}
```

### Validar Permisos de Workflow

```javascript
const reviewer = new GitHubReviewerAgent()

// Revisar permisos excesivos
const content = await fs.readFile(".github/workflows/ci.yml", "utf8")

if (content.includes("permissions:") && content.includes("write-all")) {
  console.log("⚠️ Workflow con permisos excesivos detectado")
}

if (content.includes("pull_request_target")) {
  console.log("🚨 Uso peligroso de pull_request_target detectado")
}
```

## 📊 Ejemplos de Reportes

### Generar Reporte de Salud del Proyecto

```javascript
async function generateHealthReport() {
  const toolkit = new DevOpsToolkit()
  const reviewer = new GitHubReviewerAgent()

  const report = {
    timestamp: new Date().toISOString(),
    project: process.cwd(),
    health: {},
  }

  // Análisis de dependencias
  const deps = await toolkit.analyzeDependencies()
  report.health.dependencies = {
    total: Object.values(deps.dependencies).reduce(
      (acc, d) => acc + (d.total || 0),
      0
    ),
    vulnerabilities: deps.vulnerabilities.length,
    packageManagers: deps.packageManagers,
  }

  // Análisis de seguridad
  const security = await toolkit.securityScan()
  report.health.security = security.summary

  // Revisión de GitHub
  try {
    const githubReview = await reviewer.reviewGitHubFiles({
      path: ".github",
      recursive: true,
    })
    report.health.github = {
      filesReviewed: githubReview.reviewedFiles,
      totalFiles: githubReview.totalFiles,
    }
  } catch (error) {
    report.health.github = { error: "No .github folder found" }
  }

  // Guardar reporte
  await fs.writeJson("project-health-report.json", report, { spaces: 2 })
  console.log("📊 Reporte de salud generado: project-health-report.json")

  return report
}

await generateHealthReport()
```

## 🎨 Personalización Avanzada

### Custom Prompt Templates

```javascript
import { PromptTemplate } from "@langchain/core/prompts"

// Template personalizado para pipelines de e-commerce
const ecommerceTemplate = PromptTemplate.fromTemplate(`
Eres un experto en DevOps para aplicaciones de e-commerce.
Genera un pipeline que incluya:
- Tests de integración con bases de datos
- Tests de carga
- Despliegue con zero-downtime
- Monitoreo de métricas de negocio

Tipo de aplicación: {type}
Framework: {framework}
Plataforma: {deploy}

Genera un pipeline YAML completo y optimizado.
`)

// Usar template personalizado
const agent = new PipelineGeneratorAgent()
agent.pipelineTemplate = ecommerceTemplate
```

### Extender DevOps Toolkit

```javascript
class CustomDevOpsToolkit extends DevOpsToolkit {
  async analyzePerformance() {
    // Análisis personalizado de rendimiento
    console.log("🚀 Analizando rendimiento...")

    // Buscar archivos de configuración de rendimiento
    const perfFiles = [
      "lighthouse.config.js",
      "webpack.config.js",
      "vite.config.js",
    ]

    const analysis = {
      configFiles: [],
      recommendations: [],
    }

    for (const file of perfFiles) {
      if (await fs.pathExists(file)) {
        analysis.configFiles.push(file)
      }
    }

    if (analysis.configFiles.length === 0) {
      analysis.recommendations.push(
        "Considerar agregar herramientas de análisis de rendimiento"
      )
    }

    return analysis
  }

  async generateK8sManifests(options = {}) {
    // Generar manifiestos de Kubernetes
    const {
      appName = "my-app",
      namespace = "default",
      replicas = 3,
      port = 3000,
    } = options

    const deployment = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${appName}
  namespace: ${namespace}
spec:
  replicas: ${replicas}
  selector:
    matchLabels:
      app: ${appName}
  template:
    metadata:
      labels:
        app: ${appName}
    spec:
      containers:
      - name: ${appName}
        image: ${appName}:latest
        ports:
        - containerPort: ${port}
`

    await fs.writeFile(`k8s-${appName}-deployment.yaml`, deployment.trim())
    console.log(`📦 Manifiesto K8s generado: k8s-${appName}-deployment.yaml`)
  }
}

const customToolkit = new CustomDevOpsToolkit()
await customToolkit.analyzePerformance()
await customToolkit.generateK8sManifests({ appName: "mi-app" })
```

## 🔄 Integración con CI/CD

### GitHub Actions para el Propio Agente

```yaml
name: DevOps Agent CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20.x"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Test pipeline generation
        run: |
          node index.js generate-pipeline --type node --framework express --output test-pipeline.yml
          test -f test-pipeline.yml

      - name: Test GitHub review
        run: |
          mkdir -p .github/workflows
          echo "name: test" > .github/workflows/test.yml
          node index.js review-github --path .github
```

### Pre-commit Hook

```bash
#!/bin/sh
# .git/hooks/pre-commit

echo "🔍 Ejecutando validaciones pre-commit..."

# Validar archivos YAML
for file in $(git diff --cached --name-only | grep -E '\.(yml|yaml)$'); do
  if [ -f "$file" ]; then
    node index.js tools --validate-yaml "$file"
    if [ $? -ne 0 ]; then
      echo "❌ Error de validación YAML en $file"
      exit 1
    fi
  fi
done

# Escaneo de seguridad en archivos modificados
node index.js tools --security-scan
if [ $? -ne 0 ]; then
  echo "⚠️ Problemas de seguridad detectados"
  exit 1
fi

echo "✅ Validaciones pre-commit completadas"
```

---

Para más ejemplos, consulta la carpeta [`examples/`](../examples/) del proyecto.
