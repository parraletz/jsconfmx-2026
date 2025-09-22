# 🚀 LangChain.js DevOps Agent

Un agente inteligente de DevOps construido con LangChain.js que automatiza la creación de pipelines de GitHub Actions y la revisión de código usando IA.

## ✨ Características

- 🤖 **Generación Automática de Pipelines**: Crea pipelines de GitHub Actions optimizados usando IA
- 🔍 **Revisión Inteligente de Código**: Analiza archivos de `.github` y proporciona feedback detallado
- 🔒 **Escaneo de Seguridad**: Identifica vulnerabilidades y malas prácticas de seguridad
- 📦 **Análisis de Dependencias**: Revisa y analiza las dependencias del proyecto
- 🐳 **Generación de Docker**: Crea Dockerfiles y docker-compose.yml optimizados
- ✅ **Validación YAML**: Verifica la sintaxis y estructura de archivos YAML
- 🎯 **Modo Interactivo**: CLI intuitiva para facilitar el uso

## 🛠️ Instalación

1. **Clona el repositorio**:

```bash
git clone https://github.com/parraletz/jsconfmx-2026.git
cd jsconfmx-2026
```

2. **Instala las dependencias**:

```bash
pnpm install
```

3. **Configura las variables de entorno**:

```bash
cp .env.example .env
# Edita .env y agrega tu OPENAI_API_KEY
```

## 🚀 Uso Rápido

### Modo Interactivo (Recomendado)

```bash
pnpm start
# o
node index.js interactive
```

### Generar Pipeline de GitHub Actions

```bash
# Generar pipeline básico
pnpm run generate-pipeline

# Generar pipeline específico
pnpm run generate-pipeline --type node --framework react --deploy vercel
```

### Revisar Archivos de GitHub

```bash
# Revisar carpeta .github
pnpm run review-github

# Revisar con correcciones automáticas
pnpm run review-github --fix
```

### Herramientas DevOps

```bash
# Analizar dependencias
pnpm run tools --analyze-deps

# Escaneo de seguridad
pnpm run tools --security-scan

# Validar archivo YAML
pnpm run tools --validate-yaml .github/workflows/ci.yml
```

## 📚 Ejemplos de Uso

### Uso Programático

```javascript
import { PipelineGeneratorAgent } from "./src/agents/pipelineGenerator.js"
import { GitHubReviewerAgent } from "./src/agents/githubReviewer.js"

// Generar pipeline
const pipelineAgent = new PipelineGeneratorAgent()
await pipelineAgent.generatePipeline({
  type: "node",
  framework: "express",
  deploy: "vercel",
})

// Revisar archivos
const reviewerAgent = new GitHubReviewerAgent()
await reviewerAgent.reviewGitHubFiles({
  path: ".github",
  recursive: true,
})
```

### Ejemplos Incluidos

Ejecuta los ejemplos incluidos para ver el agente en acción:

```bash
# Ejemplo básico
pnpm run examples/basic-usage.js

# Pipeline avanzado
pnpm run examples/advanced-pipeline.js

# Revisión de GitHub
pnpm run examples/github-review-example.js
```

## 🏗️ Arquitectura

```
src/
├── agents/                 # Agentes principales de IA
│   ├── pipelineGenerator.js   # Generador de pipelines
│   └── githubReviewer.js      # Revisor de código
├── utils/                  # Utilidades y herramientas
│   └── devopsToolkit.js       # Toolkit de DevOps
├── interactive/            # Interfaz interactiva
│   └── cli.js                 # CLI interactiva
examples/                   # Ejemplos de uso
├── basic-usage.js
├── advanced-pipeline.js
└── github-review-example.js
```

## 🤖 Agentes Disponibles

### 1. Pipeline Generator Agent

Genera pipelines de GitHub Actions optimizados para diferentes tipos de proyectos:

- **Tipos soportados**: Node.js, Python, Docker, Sitios estáticos
- **Frameworks**: React, Vue, Angular, Express, Django, FastAPI, etc.
- **Plataformas de deploy**: Vercel, Netlify, AWS, GitHub Pages, Docker Registry
- **Características**: Cache automático, múltiples versiones, seguridad, optimizaciones

### 2. GitHub Reviewer Agent

Revisa y analiza archivos de configuración de GitHub:

- **Análisis de sintaxis**: Validación YAML/JSON
- **Mejores prácticas**: Verificación de estándares de la industria
- **Seguridad**: Detección de vulnerabilidades y secrets hardcodeados
- **Optimizaciones**: Sugerencias para mejorar rendimiento
- **Correcciones automáticas**: Aplicación de fixes básicos

### 3. DevOps Toolkit

Herramientas útiles para tareas comunes de DevOps:

- **Análisis de dependencias**: npm, pip, bundler, go modules
- **Escaneo de seguridad**: Detección de archivos sensibles y vulnerabilidades
- **Generación Docker**: Dockerfiles y docker-compose optimizados
- **Validación**: Verificación de archivos YAML y JSON

## 🔧 Configuración

### Variables de Entorno

```bash
# OpenAI API Key (requerido)
OPENAI_API_KEY=your_openai_api_key_here

# GitHub Token (opcional)
GITHUB_TOKEN=your_github_token_here

# Configuración del modelo
OPENAI_MODEL=gpt-4o-mini
TEMPERATURE=0.1

# Configuración del proyecto
PROJECT_NAME=mi-proyecto
PROJECT_DESCRIPTION=Descripción de mi proyecto
```

### Personalización

Puedes personalizar el comportamiento de los agentes modificando los templates de prompts en cada agente:

```javascript
// Personalizar template de generación de pipeline
const customTemplate = PromptTemplate.fromTemplate(`
Tu template personalizado aquí...
{type}, {framework}, {deploy}
`)
```

## 📊 Características Avanzadas

### Análisis de Seguridad

- Detección de secrets hardcodeados
- Verificación de permisos excesivos en workflows
- Análisis de dependencias vulnerables
- Validación de configuraciones de seguridad

### Optimizaciones Automáticas

- Cache inteligente para dependencias
- Paralelización de jobs
- Uso eficiente de runners
- Minimización de tiempo de ejecución

### Reportes Detallados

- Reportes en formato Markdown
- Métricas de rendimiento
- Sugerencias de mejora
- Historial de cambios

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -am 'Agrega nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📝 Casos de Uso

### Para Equipos de Desarrollo

- Automatizar la creación de pipelines CI/CD
- Estandarizar configuraciones de GitHub Actions
- Revisar y mejorar workflows existentes
- Implementar mejores prácticas de seguridad

### Para DevOps Engineers

- Generar configuraciones Docker optimizadas
- Analizar y mejorar pipelines existentes
- Automatizar revisiones de código de infraestructura
- Implementar escaneos de seguridad automatizados

### Para Proyectos Open Source

- Configurar CI/CD para nuevos proyectos
- Mejorar la calidad de workflows existentes
- Implementar checks de seguridad automáticos
- Generar documentación de procesos

## 🔮 Roadmap

- [ ] Soporte para más plataformas de deploy (Azure, GCP)
- [ ] Integración con herramientas de monitoreo
- [ ] Templates personalizables por organización
- [ ] Integración con Slack/Discord para notificaciones
- [ ] Soporte para GitLab CI/CD
- [ ] Dashboard web para gestión de pipelines
- [ ] Análisis de costos de CI/CD
- [ ] Integración con herramientas de testing

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

## 🙏 Agradecimientos

- [LangChain.js](https://js.langchain.com/) por el framework de IA
- [OpenAI](https://openai.com/) por los modelos de lenguaje
- [GitHub Actions](https://github.com/features/actions) por la plataforma de CI/CD
- Comunidad de DevOps por las mejores prácticas

---

**¿Preguntas o sugerencias?** Abre un [issue](../../issues) o contribuye al proyecto.

**¡Hecho con ❤️ para JSConf MX 2026!**
