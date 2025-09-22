# 📚 API Documentation

Esta documentación describe las APIs y clases principales del LangChain.js DevOps Agent.

## 🏗️ Arquitectura General

```
┌─────────────────────────────────────────────────────────────┐
│                    CLI Interface                            │
│                   (index.js)                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                 Interactive CLI                             │
│              (src/interactive/cli.js)                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
│ Pipeline  │  │  GitHub   │  │  DevOps   │
│Generator  │  │ Reviewer  │  │ Toolkit   │
│  Agent    │  │  Agent    │  │           │
└───────────┘  └───────────┘  └───────────┘
```

## 🤖 PipelineGeneratorAgent

### Constructor

```javascript
new PipelineGeneratorAgent()
```

Crea una nueva instancia del agente generador de pipelines.

### Métodos

#### `generatePipeline(options)`

Genera un pipeline de GitHub Actions usando IA.

**Parámetros:**

- `options` (Object):
  - `type` (string): Tipo de aplicación ('node', 'python', 'docker', 'static')
  - `framework` (string): Framework específico ('react', 'express', 'django', etc.)
  - `deploy` (string): Plataforma de despliegue ('vercel', 'netlify', 'aws', etc.)
  - `output` (string): Ruta del archivo de salida
  - `optimize` (boolean): Generar optimizaciones

**Retorna:** `Promise<Object>`

```javascript
{
  success: boolean,
  path: string,
  content: string
}
```

**Ejemplo:**

```javascript
const agent = new PipelineGeneratorAgent()
const result = await agent.generatePipeline({
  type: "node",
  framework: "react",
  deploy: "vercel",
  output: ".github/workflows/ci-cd.yml",
})
```

#### `detectProjectInfo()`

Detecta automáticamente información del proyecto.

**Retorna:** `Promise<Object>`

```javascript
{
  type: string,
  framework: string,
  description: string
}
```

#### `generateSpecificPipeline(type, options)`

Genera un pipeline usando templates específicos.

**Parámetros:**

- `type` (string): Tipo de pipeline
- `options` (Object): Opciones específicas

**Retorna:** `Promise<string>` - Contenido del pipeline

#### `generateOptimizations(pipelineContent)`

Genera sugerencias de optimización para un pipeline existente.

**Parámetros:**

- `pipelineContent` (string): Contenido del pipeline YAML

**Retorna:** `Promise<void>`

### Templates Disponibles

#### `getNodePipelineTemplate()`

Retorna template para aplicaciones Node.js.

#### `getPythonPipelineTemplate()`

Retorna template para aplicaciones Python.

#### `getDockerPipelineTemplate()`

Retorna template para aplicaciones Docker.

#### `getStaticSitePipelineTemplate()`

Retorna template para sitios estáticos.

## 🔍 GitHubReviewerAgent

### Constructor

```javascript
new GitHubReviewerAgent()
```

### Métodos

#### `reviewGitHubFiles(options)`

Revisa archivos en la carpeta .github.

**Parámetros:**

- `options` (Object):
  - `path` (string): Ruta a revisar (default: '.github')
  - `recursive` (boolean): Revisión recursiva
  - `fix` (boolean): Aplicar correcciones automáticas

**Retorna:** `Promise<Object>`

```javascript
{
  success: boolean,
  results: Array<Object>,
  totalFiles: number,
  reviewedFiles: number
}
```

#### `reviewSingleFile(filePath, options)`

Revisa un archivo individual.

**Parámetros:**

- `filePath` (string): Ruta del archivo
- `options` (Object): Opciones de revisión

**Retorna:** `Promise<Object>`

```javascript
{
  file: string,
  filename: string,
  fileType: string,
  success: boolean,
  review: string,
  securityAnalysis: string,
  timestamp: string
}
```

#### `reviewWorkflow(workflowPath)`

Revisa un workflow específico de GitHub Actions.

**Parámetros:**

- `workflowPath` (string): Ruta del workflow

**Retorna:** `Promise<Object>`

#### `validateYamlSyntax(filePath)`

Valida la sintaxis YAML de un archivo.

**Parámetros:**

- `filePath` (string): Ruta del archivo YAML

**Retorna:** `Promise<Object>`

```javascript
{
  valid: boolean,
  error?: string
}
```

#### `analyzeDependencies(workflowPath)`

Analiza las dependencias de GitHub Actions en un workflow.

**Parámetros:**

- `workflowPath` (string): Ruta del workflow

**Retorna:** `Promise<Object>`

```javascript
{
  actions: Array<string>,
  count: number,
  error?: string
}
```

#### `performSecurityAnalysis(filename, content)`

Realiza análisis de seguridad específico.

**Parámetros:**

- `filename` (string): Nombre del archivo
- `content` (string): Contenido del archivo

**Retorna:** `Promise<string>` - Análisis de seguridad

#### `detectFileType(filePath, content)`

Detecta el tipo de archivo basado en la ruta y contenido.

**Parámetros:**

- `filePath` (string): Ruta del archivo
- `content` (string): Contenido del archivo

**Retorna:** `string` - Tipo detectado ('workflow', 'dependabot', 'yaml', etc.)

## 🛠️ DevOpsToolkit

### Constructor

```javascript
new DevOpsToolkit()
```

### Métodos

#### `validateYaml(filePath)`

Valida un archivo YAML.

**Parámetros:**

- `filePath` (string): Ruta del archivo YAML

**Retorna:** `Promise<Object>`

```javascript
{
  valid: boolean,
  parsed?: Object,
  error?: string
}
```

#### `analyzeDependencies()`

Analiza las dependencias del proyecto.

**Retorna:** `Promise<Object>`

```javascript
{
  packageManagers: Array<string>,
  dependencies: Object,
  vulnerabilities: Array<Object>,
  outdated: Array<Object>,
  recommendations: Array<string>
}
```

#### `securityScan()`

Ejecuta un escaneo de seguridad básico.

**Retorna:** `Promise<Object>`

```javascript
{
  timestamp: string,
  issues: Array<Object>,
  recommendations: Array<string>,
  summary: {
    total: number,
    critical: number,
    high: number,
    medium: number,
    low: number
  }
}
```

#### `generateDockerfile(options)`

Genera un Dockerfile optimizado.

**Parámetros:**

- `options` (Object):
  - `baseImage` (string): Imagen base
  - `workdir` (string): Directorio de trabajo
  - `port` (number): Puerto de la aplicación
  - `installCommand` (string): Comando de instalación
  - `buildCommand` (string): Comando de build
  - `startCommand` (string): Comando de inicio

**Retorna:** `Promise<string>` - Ruta del Dockerfile generado

#### `generateDockerCompose(options)`

Genera un archivo docker-compose.yml.

**Parámetros:**

- `options` (Object):
  - `serviceName` (string): Nombre del servicio
  - `port` (number): Puerto
  - `environment` (Object): Variables de entorno
  - `volumes` (Array): Volúmenes
  - `networks` (Array): Redes

**Retorna:** `Promise<string>` - Ruta del archivo generado

#### `optimizeDockerfile(dockerfilePath)`

Optimiza un Dockerfile existente.

**Parámetros:**

- `dockerfilePath` (string): Ruta del Dockerfile

**Retorna:** `Promise<Object>`

```javascript
{
  optimizations: Array<string>,
  optimizedContent: string
}
```

#### `validateGitHubWorkflow(workflow, filePath)`

Valida la estructura de un workflow de GitHub Actions.

**Parámetros:**

- `workflow` (Object): Objeto del workflow parseado
- `filePath` (string): Ruta del archivo

**Retorna:** `Promise<Object>`

```javascript
{
  issues: Array<string>,
  secretsCount: number
}
```

#### `validateDockerCompose(compose, filePath)`

Valida la estructura de un archivo docker-compose.

**Parámetros:**

- `compose` (Object): Objeto del docker-compose parseado
- `filePath` (string): Ruta del archivo

**Retorna:** `Promise<Object>`

```javascript
{
  issues: Array<string>
}
```

#### `findCodeFiles()`

Encuentra archivos de código en el proyecto.

**Retorna:** `Promise<Array<string>>` - Array de rutas de archivos

## 🎯 CLI Interface

### Comandos Disponibles

#### `generate-pipeline`

```bash
node index.js generate-pipeline [options]
```

**Opciones:**

- `-t, --type <type>`: Tipo de aplicación
- `-f, --framework <framework>`: Framework específico
- `-d, --deploy <platform>`: Plataforma de despliegue
- `-o, --output <path>`: Ruta de salida

#### `review-github`

```bash
node index.js review-github [options]
```

**Opciones:**

- `-p, --path <path>`: Ruta a revisar
- `-r, --recursive`: Revisión recursiva
- `--fix`: Aplicar correcciones automáticas

#### `tools`

```bash
node index.js tools [options]
```

**Opciones:**

- `--validate-yaml <file>`: Validar archivo YAML
- `--analyze-deps`: Analizar dependencias
- `--security-scan`: Escaneo de seguridad

#### `interactive`

```bash
node index.js interactive
```

Inicia el modo interactivo con menú guiado.

## 🔧 Configuración

### Variables de Entorno

| Variable              | Descripción              | Requerido | Default       |
| --------------------- | ------------------------ | --------- | ------------- |
| `OPENAI_API_KEY`      | API Key de OpenAI        | Sí        | -             |
| `GITHUB_TOKEN`        | Token de GitHub          | No        | -             |
| `OPENAI_MODEL`        | Modelo de OpenAI         | No        | `gpt-4o-mini` |
| `TEMPERATURE`         | Temperatura del modelo   | No        | `0.1`         |
| `PROJECT_NAME`        | Nombre del proyecto      | No        | `mi-proyecto` |
| `PROJECT_DESCRIPTION` | Descripción del proyecto | No        | -             |
| `LOG_LEVEL`           | Nivel de logging         | No        | `info`        |

### Personalización de Prompts

Los prompts de los agentes pueden ser personalizados:

```javascript
import { PromptTemplate } from "@langchain/core/prompts"

const customTemplate = PromptTemplate.fromTemplate(`
Tu prompt personalizado aquí...
Contexto: {context}
Tipo: {type}
`)

// Usar en el agente
agent.customTemplate = customTemplate
```

## 🚨 Manejo de Errores

Todos los métodos async manejan errores de forma consistente:

```javascript
try {
  const result = await agent.generatePipeline(options)
  if (result.success) {
    console.log("Éxito:", result.path)
  }
} catch (error) {
  console.error("Error:", error.message)
}
```

### Tipos de Errores Comunes

- `ValidationError`: Error de validación de parámetros
- `FileNotFoundError`: Archivo no encontrado
- `APIError`: Error en llamada a API de OpenAI
- `YAMLSyntaxError`: Error de sintaxis YAML
- `SecurityError`: Problema de seguridad detectado

## 📊 Métricas y Logging

El sistema incluye logging detallado:

```javascript
import chalk from "chalk"

// Niveles de log
console.log(chalk.blue("ℹ️  Info"))
console.log(chalk.yellow("⚠️  Warning"))
console.log(chalk.red("❌ Error"))
console.log(chalk.green("✅ Success"))
```

## 🔌 Extensibilidad

### Agregar Nuevos Agentes

```javascript
export class CustomAgent {
  constructor() {
    this.llm = new ChatOpenAI({
      modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.1,
    })
  }

  async customMethod(options) {
    // Implementación personalizada
  }
}
```

### Agregar Nuevos Templates

```javascript
getCustomPipelineTemplate() {
  return (options) => `
# Tu template personalizado
name: Custom Pipeline
on: [push]
jobs:
  custom:
    runs-on: ubuntu-latest
    steps:
      - name: Custom step
        run: echo "Custom action"
`;
}
```

## 🧪 Testing

### Ejecutar Tests

```bash
# Todos los tests
npm test

# Test específico
node --test src/tests/pipelineGenerator.test.js
```

### Escribir Tests

```javascript
import { describe, it } from "node:test"
import assert from "node:assert"

describe("MiClase", () => {
  it("should work correctly", async () => {
    const result = await miClase.miMetodo()
    assert.strictEqual(result.success, true)
  })
})
```

---

Para más información, consulta los [ejemplos](../examples/) o abre un [issue](../../issues).
