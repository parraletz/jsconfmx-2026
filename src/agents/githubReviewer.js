import { StringOutputParser } from "@langchain/core/output_parsers"
import { PromptTemplate } from "@langchain/core/prompts"
import { RunnableSequence } from "@langchain/core/runnables"
import { ChatOpenAI } from "@langchain/openai"
import chalk from "chalk"
import fs from "fs-extra"
import path from "path"
import yaml from "yaml"

export class GitHubReviewerAgent {
  constructor() {
    this.llm = new ChatOpenAI({
      modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: parseFloat(process.env.TEMPERATURE) || 0.1,
    })

    this.reviewTemplate = PromptTemplate.fromTemplate(`
Eres un experto en DevOps y GitHub Actions. Tu tarea es revisar archivos de configuración de GitHub y proporcionar feedback detallado.

ARCHIVO A REVISAR:
Nombre: {filename}
Tipo: {fileType}
Contenido:
{content}

ASPECTOS A REVISAR:
1. **Sintaxis y Estructura**: Verificar que el YAML/JSON sea válido
2. **Mejores Prácticas**: Aplicación de best practices de GitHub Actions
3. **Seguridad**: Identificar posibles vulnerabilidades o malas prácticas de seguridad
4. **Eficiencia**: Optimizaciones para reducir tiempo de ejecución y costos
5. **Mantenibilidad**: Claridad del código y facilidad de mantenimiento
6. **Robustez**: Manejo de errores y casos edge

CONTEXTO DEL PROYECTO:
- Es parte de un repositorio de código
- Debe seguir estándares de la industria
- La seguridad es prioritaria
- La eficiencia es importante

FORMATO DE RESPUESTA:
## 📊 Resumen de la Revisión
- **Estado General**: [EXCELENTE/BUENO/NECESITA_MEJORAS/CRÍTICO]
- **Puntuación**: [0-10]
- **Problemas Críticos**: [número]
- **Sugerencias de Mejora**: [número]

## 🔍 Análisis Detallado

### ✅ Aspectos Positivos
[Lista de cosas que están bien implementadas]

### ⚠️ Problemas Encontrados
[Lista detallada de problemas, categorizados por severidad]

### 🚀 Sugerencias de Mejora
[Recomendaciones específicas con ejemplos de código cuando sea necesario]

## 🛠️ Código Corregido
[Solo si hay correcciones específicas que aplicar - proporciona el código corregido]

## 📚 Recursos Adicionales
[Enlaces o referencias útiles para implementar las mejoras]
`)

    this.securityTemplate = PromptTemplate.fromTemplate(`
Realiza un análisis de seguridad específico para el siguiente archivo de GitHub Actions:

ARCHIVO: {filename}
CONTENIDO:
{content}

VERIFICACIONES DE SEGURIDAD:
1. **Secrets Management**: Uso apropiado de secrets
2. **Permissions**: Permisos mínimos necesarios
3. **Third-party Actions**: Verificar versiones y fuentes confiables
4. **Code Injection**: Prevención de inyección de código
5. **Token Exposure**: Evitar exposición accidental de tokens
6. **Environment Security**: Configuración segura de entornos

Proporciona:
1. Lista de vulnerabilidades encontradas (si las hay)
2. Recomendaciones de seguridad específicas
3. Código corregido si es necesario

FORMATO:
## 🔒 Análisis de Seguridad

### ❌ Vulnerabilidades Encontradas
[Lista de vulnerabilidades con nivel de riesgo]

### ✅ Buenas Prácticas Implementadas
[Lista de aspectos de seguridad correctos]

### 🛡️ Recomendaciones de Seguridad
[Recomendaciones específicas]

### 🔧 Código Seguro
[Versión corregida del código si es necesario]
`)
  }

  async reviewGitHubFiles(options) {
    try {
      const githubPath = path.resolve(options.path || ".github")

      if (!(await fs.pathExists(githubPath))) {
        console.log(chalk.yellow(`⚠️  La carpeta ${githubPath} no existe`))
        return { success: false, message: "Carpeta .github no encontrada" }
      }

      console.log(chalk.blue(`🔍 Escaneando archivos en: ${githubPath}`))

      const files = await this.findGitHubFiles(githubPath, options.recursive)

      if (files.length === 0) {
        console.log(chalk.yellow("⚠️  No se encontraron archivos para revisar"))
        return { success: false, message: "No hay archivos para revisar" }
      }

      console.log(
        chalk.gray(`📁 Encontrados ${files.length} archivos para revisar`)
      )

      const results = []

      for (const file of files) {
        console.log(
          chalk.blue(`\n🔎 Revisando: ${path.relative(process.cwd(), file)}`)
        )

        try {
          const result = await this.reviewSingleFile(file, options)
          results.push(result)

          // Mostrar resumen del resultado
          this.displayReviewSummary(result)
        } catch (error) {
          console.error(chalk.red(`❌ Error revisando ${file}:`), error.message)
          results.push({
            file,
            success: false,
            error: error.message,
          })
        }
      }

      // Generar reporte consolidado
      await this.generateConsolidatedReport(results, options)

      return {
        success: true,
        results,
        totalFiles: files.length,
        reviewedFiles: results.filter((r) => r.success).length,
      }
    } catch (error) {
      console.error(chalk.red("❌ Error en la revisión:"), error)
      throw error
    }
  }

  async findGitHubFiles(basePath, recursive = false) {
    const files = []
    const extensions = [".yml", ".yaml", ".json", ".md"]

    const scanDirectory = async (dirPath) => {
      const items = await fs.readdir(dirPath)

      for (const item of items) {
        const itemPath = path.join(dirPath, item)
        const stats = await fs.stat(itemPath)

        if (stats.isDirectory() && recursive) {
          await scanDirectory(itemPath)
        } else if (stats.isFile()) {
          const ext = path.extname(item).toLowerCase()
          if (extensions.includes(ext)) {
            files.push(itemPath)
          }
        }
      }
    }

    await scanDirectory(basePath)
    return files
  }

  async reviewSingleFile(filePath, options) {
    try {
      const content = await fs.readFile(filePath, "utf8")
      const filename = path.basename(filePath)
      const fileType = this.detectFileType(filePath, content)

      // Validar sintaxis si es YAML
      if (fileType === "yaml") {
        try {
          yaml.parse(content)
        } catch (yamlError) {
          console.warn(
            chalk.yellow(
              `⚠️  Error de sintaxis YAML en ${filename}: ${yamlError.message}`
            )
          )
        }
      }

      // Crear cadena de revisión
      const reviewChain = RunnableSequence.from([
        this.reviewTemplate,
        this.llm,
        new StringOutputParser(),
      ])

      const review = await reviewChain.invoke({
        filename,
        fileType,
        content,
      })

      // Análisis de seguridad adicional para workflows
      let securityAnalysis = null
      if (fileType === "workflow") {
        securityAnalysis = await this.performSecurityAnalysis(filename, content)
      }

      const result = {
        file: filePath,
        filename,
        fileType,
        success: true,
        review,
        securityAnalysis,
        timestamp: new Date().toISOString(),
      }

      // Aplicar correcciones automáticas si se solicita
      if (options.fix) {
        await this.applyAutomaticFixes(filePath, result)
      }

      return result
    } catch (error) {
      throw new Error(`Error revisando archivo ${filePath}: ${error.message}`)
    }
  }

  async performSecurityAnalysis(filename, content) {
    try {
      const securityChain = RunnableSequence.from([
        this.securityTemplate,
        this.llm,
        new StringOutputParser(),
      ])

      return await securityChain.invoke({
        filename,
        content,
      })
    } catch (error) {
      console.warn(
        chalk.yellow(
          `⚠️  No se pudo realizar análisis de seguridad: ${error.message}`
        )
      )
      return null
    }
  }

  detectFileType(filePath, content) {
    const filename = path.basename(filePath).toLowerCase()
    const ext = path.extname(filePath).toLowerCase()

    if (filePath.includes("workflows") && (ext === ".yml" || ext === ".yaml")) {
      return "workflow"
    } else if (filename.includes("dependabot")) {
      return "dependabot"
    } else if (filename.includes("codeql")) {
      return "codeql"
    } else if (ext === ".yml" || ext === ".yaml") {
      return "yaml"
    } else if (ext === ".json") {
      return "json"
    } else if (ext === ".md") {
      return "markdown"
    }

    return "unknown"
  }

  displayReviewSummary(result) {
    if (!result.success) {
      console.log(chalk.red(`❌ Error: ${result.error}`))
      return
    }

    // Extraer información básica del review (esto es una simplificación)
    const review = result.review

    if (review.includes("EXCELENTE")) {
      console.log(chalk.green(`✅ ${result.filename}: EXCELENTE`))
    } else if (review.includes("BUENO")) {
      console.log(chalk.blue(`👍 ${result.filename}: BUENO`))
    } else if (review.includes("NECESITA_MEJORAS")) {
      console.log(chalk.yellow(`⚠️  ${result.filename}: NECESITA MEJORAS`))
    } else if (review.includes("CRÍTICO")) {
      console.log(chalk.red(`🚨 ${result.filename}: CRÍTICO`))
    } else {
      console.log(chalk.gray(`📄 ${result.filename}: Revisado`))
    }
  }

  async generateConsolidatedReport(results, options) {
    try {
      const reportPath = path.resolve(".github/REVIEW_REPORT.md")

      let report = `# 📊 Reporte de Revisión de GitHub Actions\n\n`
      report += `**Fecha**: ${new Date().toLocaleString()}\n`
      report += `**Archivos Revisados**: ${results.length}\n`
      report += `**Archivos Exitosos**: ${
        results.filter((r) => r.success).length
      }\n\n`

      report += `## 📋 Resumen por Archivo\n\n`

      for (const result of results) {
        if (result.success) {
          report += `### 📄 ${result.filename}\n`
          report += `**Tipo**: ${result.fileType}\n`
          report += `**Ruta**: \`${path.relative(
            process.cwd(),
            result.file
          )}\`\n\n`
          report += result.review + "\n\n"

          if (result.securityAnalysis) {
            report += `#### 🔒 Análisis de Seguridad\n`
            report += result.securityAnalysis + "\n\n"
          }

          report += "---\n\n"
        } else {
          report += `### ❌ ${path.basename(result.file)}\n`
          report += `**Error**: ${result.error}\n\n`
        }
      }

      report += `## 📈 Estadísticas\n\n`
      const successCount = results.filter((r) => r.success).length
      const errorCount = results.length - successCount

      report += `- ✅ Archivos revisados exitosamente: ${successCount}\n`
      report += `- ❌ Archivos con errores: ${errorCount}\n`
      report += `- 📊 Tasa de éxito: ${(
        (successCount / results.length) *
        100
      ).toFixed(1)}%\n\n`

      report += `## 🔧 Próximos Pasos\n\n`
      report += `1. Revisar los problemas críticos identificados\n`
      report += `2. Implementar las sugerencias de mejora\n`
      report += `3. Ejecutar nuevamente la revisión después de los cambios\n`
      report += `4. Considerar implementar pre-commit hooks para validación automática\n\n`

      report += `---\n`
      report += `*Reporte generado por LangChain.js DevOps Agent*\n`

      await fs.ensureDir(path.dirname(reportPath))
      await fs.writeFile(reportPath, report, "utf8")

      console.log(
        chalk.green(`📊 Reporte consolidado guardado en: ${reportPath}`)
      )
    } catch (error) {
      console.warn(
        chalk.yellow(
          `⚠️  No se pudo generar el reporte consolidado: ${error.message}`
        )
      )
    }
  }

  async applyAutomaticFixes(filePath, reviewResult) {
    try {
      // Esta es una implementación básica de correcciones automáticas
      // En una implementación real, podrías usar el LLM para generar correcciones específicas

      console.log(
        chalk.blue(
          `🔧 Aplicando correcciones automáticas a ${path.basename(
            filePath
          )}...`
        )
      )

      // Ejemplo de correcciones simples que se pueden automatizar
      let content = await fs.readFile(filePath, "utf8")
      let modified = false

      // Corregir indentación común en YAML
      if (filePath.endsWith(".yml") || filePath.endsWith(".yaml")) {
        const originalContent = content

        // Normalizar indentación (convertir tabs a espacios)
        content = content.replace(/\t/g, "  ")

        // Corregir espacios después de dos puntos
        content = content.replace(/:\s*([^\s])/g, ": $1")

        if (content !== originalContent) {
          modified = true
        }
      }

      if (modified) {
        // Crear backup
        const backupPath = `${filePath}.backup.${Date.now()}`
        await fs.copy(filePath, backupPath)

        // Aplicar correcciones
        await fs.writeFile(filePath, content, "utf8")

        console.log(
          chalk.green(`✅ Correcciones aplicadas a ${path.basename(filePath)}`)
        )
        console.log(
          chalk.gray(`📁 Backup creado: ${path.basename(backupPath)}`)
        )
      } else {
        console.log(
          chalk.gray(
            `ℹ️  No se encontraron correcciones automáticas para ${path.basename(
              filePath
            )}`
          )
        )
      }
    } catch (error) {
      console.warn(
        chalk.yellow(
          `⚠️  No se pudieron aplicar correcciones automáticas: ${error.message}`
        )
      )
    }
  }

  // Método para revisar un workflow específico
  async reviewWorkflow(workflowPath) {
    const result = await this.reviewSingleFile(workflowPath, {})
    this.displayReviewSummary(result)
    return result
  }

  // Método para validar sintaxis YAML
  async validateYamlSyntax(filePath) {
    try {
      const content = await fs.readFile(filePath, "utf8")
      yaml.parse(content)
      console.log(
        chalk.green(`✅ ${path.basename(filePath)}: Sintaxis YAML válida`)
      )
      return { valid: true }
    } catch (error) {
      console.error(
        chalk.red(`❌ ${path.basename(filePath)}: Error de sintaxis YAML`)
      )
      console.error(chalk.red(`   ${error.message}`))
      return { valid: false, error: error.message }
    }
  }

  // Método para analizar dependencias de actions
  async analyzeDependencies(workflowPath) {
    try {
      const content = await fs.readFile(workflowPath, "utf8")
      const workflow = yaml.parse(content)

      const actions = []
      const extractActions = (obj) => {
        if (typeof obj === "object" && obj !== null) {
          if (obj.uses) {
            actions.push(obj.uses)
          }
          Object.values(obj).forEach(extractActions)
        }
      }

      extractActions(workflow)

      console.log(
        chalk.blue(
          `📦 Dependencias encontradas en ${path.basename(workflowPath)}:`
        )
      )
      actions.forEach((action) => {
        console.log(chalk.gray(`   - ${action}`))
      })

      return { actions, count: actions.length }
    } catch (error) {
      console.error(
        chalk.red(`❌ Error analizando dependencias: ${error.message}`)
      )
      return { actions: [], count: 0, error: error.message }
    }
  }
}
