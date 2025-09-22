#!/usr/bin/env node

/**
 * Ejemplo de revisión de archivos de GitHub
 * 
 * Este ejemplo muestra cómo usar el agente revisor
 * para analizar y mejorar archivos de configuración de GitHub.
 */

import dotenv from 'dotenv';
import { GitHubReviewerAgent } from '../src/agents/githubReviewer.js';
import fs from 'fs-extra';
import path from 'path';

dotenv.config();

async function githubReviewExample() {
  console.log('🔍 Ejemplo de revisión de archivos GitHub\n');

  const reviewer = new GitHubReviewerAgent();

  try {
    // 1. Crear archivos de ejemplo para revisar
    await createExampleGitHubFiles();

    // 2. Revisar archivos individuales
    console.log('1️⃣ Revisando workflow individual...');
    
    const workflowResult = await reviewer.reviewWorkflow('examples/.github/workflows/example-ci.yml');
    console.log('✅ Revisión de workflow completada\n');

    // 3. Revisar toda la carpeta .github
    console.log('2️⃣ Revisando toda la carpeta .github...');
    
    const fullReviewResult = await reviewer.reviewGitHubFiles({
      path: 'examples/.github',
      recursive: true,
      fix: false
    });

    console.log(`📊 Resultados de la revisión completa:`);
    console.log(`   - Total de archivos: ${fullReviewResult.totalFiles}`);
    console.log(`   - Archivos revisados exitosamente: ${fullReviewResult.reviewedFiles}`);

    // 4. Análisis de dependencias de actions
    console.log('\n3️⃣ Analizando dependencias de GitHub Actions...');
    
    const depsAnalysis = await reviewer.analyzeDependencies('examples/.github/workflows/example-ci.yml');
    console.log(`📦 Actions encontradas: ${depsAnalysis.count}`);

    // 5. Validación de sintaxis YAML
    console.log('\n4️⃣ Validando sintaxis YAML...');
    
    const validationResult = await reviewer.validateYamlSyntax('examples/.github/workflows/example-ci.yml');
    if (validationResult.valid) {
      console.log('✅ Sintaxis YAML válida');
    } else {
      console.log(`❌ Error de sintaxis: ${validationResult.error}`);
    }

    console.log('\n✅ Ejemplo de revisión completado!');

  } catch (error) {
    console.error('❌ Error en el ejemplo de revisión:', error.message);
  }
}

async function createExampleGitHubFiles() {
  console.log('📁 Creando archivos de ejemplo para revisar...');

  // Crear estructura de directorios
  await fs.ensureDir('examples/.github/workflows');
  await fs.ensureDir('examples/.github/ISSUE_TEMPLATE');

  // 1. Workflow de CI con algunos problemas intencionados
  const problematicWorkflow = `
name: CI Pipeline with Issues

on:
  push:
    branches: [ main ]
  pull_request_target: # Potencialmente peligroso
    branches: [ main ]

permissions: write-all # Permisos excesivos

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2 # Versión desactualizada
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: 16 # Versión antigua
    
    - name: Install dependencies
      run: npm install # Debería usar npm ci
    
    - name: Run tests
      run: npm test
      env:
        API_KEY: "hardcoded-api-key-123" # Secret hardcodeado
    
    - name: Deploy
      run: |
        echo "Deploying with token: \${{ secrets.GITHUB_TOKEN }}"
        # Potencial exposición de token
`;

  await fs.writeFile('examples/.github/workflows/example-ci.yml', problematicWorkflow.trim(), 'utf8');

  // 2. Workflow bien configurado para comparación
  const goodWorkflow = `
name: Production CI/CD

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read
  packages: write

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20.x'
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
    environment: production
    
    steps:
    - name: Deploy to production
      run: echo "Deploying safely..."
      env:
        API_KEY: \${{ secrets.API_KEY }}
`;

  await fs.writeFile('examples/.github/workflows/good-example.yml', goodWorkflow.trim(), 'utf8');

  // 3. Configuración de Dependabot
  const dependabotConfig = `
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    reviewers:
      - "devops-team"
    assignees:
      - "security-team"
    commit-message:
      prefix: "chore"
      include: "scope"
`;

  await fs.writeFile('examples/.github/dependabot.yml', dependabotConfig.trim(), 'utf8');

  // 4. Template de issue
  const issueTemplate = `
name: Bug Report
about: Create a report to help us improve
title: '[BUG] '
labels: bug, needs-triage
assignees: ''

---

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
 - OS: [e.g. iOS]
 - Browser [e.g. chrome, safari]
 - Version [e.g. 22]

**Additional context**
Add any other context about the problem here.
`;

  await fs.writeFile('examples/.github/ISSUE_TEMPLATE/bug_report.md', issueTemplate.trim(), 'utf8');

  // 5. Configuración de CodeQL (con error de sintaxis)
  const codeqlConfig = `
name: "CodeQL Analysis"

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1'

jobs:
  analyze:
    name: Analyze
    runs-on: ubuntu-latest
    
    strategy:
      fail-fast: false
      matrix:
        language: [ 'javascript' ]
    
    steps:
    - name: Checkout repository
      uses: actions/checkout@v4
    
    - name: Initialize CodeQL
      uses: github/codeql-action/init@v2
      with:
        languages: \${{ matrix.language }}
    
    - name: Autobuild
      uses: github/codeql-action/autobuild@v2
    
    - name: Perform CodeQL Analysis
      uses: github/codeql-action/analyze@v2
      with:
        category: "/language:\${{matrix.language}}"
        # Error intencional: falta comilla de cierre
`;

  await fs.writeFile('examples/.github/workflows/codeql-analysis.yml', codeqlConfig, 'utf8');

  console.log('✅ Archivos de ejemplo creados en examples/.github/');
}

// Función para demostrar corrección automática
async function demonstrateAutoFix() {
  console.log('\n🔧 Demostrando corrección automática...');

  const reviewer = new GitHubReviewerAgent();

  try {
    // Crear un archivo con problemas de formato
    const badYaml = `
name:   "Bad Formatting"
on:
  push:
	branches: [ main ] # Tab en lugar de espacios
  pull_request:
    branches:[ main ] # Falta espacio después de :

jobs:
  test:
    runs-on:ubuntu-latest # Falta espacio
    steps:
    -uses: actions/checkout@v4 # Falta espacio después de -
    -name: Test
     run: echo "test" # Indentación incorrecta
`;

    await fs.writeFile('examples/bad-format.yml', badYaml, 'utf8');
    
    console.log('📝 Archivo con formato incorrecto creado');
    
    // Revisar y aplicar correcciones automáticas
    await reviewer.reviewSingleFile('examples/bad-format.yml', { fix: true });
    
    console.log('✅ Correcciones automáticas aplicadas');
    
  } catch (error) {
    console.error('❌ Error en demostración de auto-fix:', error.message);
  }
}

// Ejecutar ejemplo si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  await githubReviewExample();
  await demonstrateAutoFix();
}

export { githubReviewExample, demonstrateAutoFix };
