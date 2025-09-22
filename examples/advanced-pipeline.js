#!/usr/bin/env node

/**
 * Ejemplo avanzado: Generación de pipeline personalizado
 * 
 * Este ejemplo muestra cómo crear pipelines más complejos
 * con configuraciones específicas y optimizaciones.
 */

import dotenv from 'dotenv';
import { PipelineGeneratorAgent } from '../src/agents/pipelineGenerator.js';
import fs from 'fs-extra';
import path from 'path';

dotenv.config();

async function advancedPipelineExample() {
  console.log('🚀 Ejemplo avanzado: Pipeline personalizado\n');

  const agent = new PipelineGeneratorAgent();

  try {
    // 1. Pipeline para aplicación React con múltiples entornos
    console.log('1️⃣ Generando pipeline para React con múltiples entornos...');
    
    await agent.generatePipeline({
      type: 'node',
      framework: 'react',
      deploy: 'vercel',
      output: 'examples/react-multi-env-pipeline.yml'
    });

    // 2. Pipeline para aplicación Python con Docker
    console.log('2️⃣ Generando pipeline para Python con Docker...');
    
    await agent.generatePipeline({
      type: 'python',
      framework: 'fastapi',
      deploy: 'docker',
      output: 'examples/python-docker-pipeline.yml'
    });

    // 3. Pipeline personalizado usando templates específicos
    console.log('3️⃣ Generando pipeline personalizado con template específico...');
    
    const customPipeline = await agent.generateSpecificPipeline('node', {
      deploy: 'aws',
      includeTests: true,
      includeLinting: true,
      includeSecurityScan: true
    });

    await fs.writeFile('examples/custom-node-pipeline.yml', customPipeline, 'utf8');

    // 4. Generar pipeline para monorepo
    console.log('4️⃣ Generando pipeline para monorepo...');
    
    const monorepoConfig = {
      type: 'node',
      framework: 'nx', // Nx monorepo
      deploy: 'multiple', // Múltiples despliegues
      output: 'examples/monorepo-pipeline.yml'
    };

    await agent.generatePipeline(monorepoConfig);

    console.log('✅ Todos los pipelines generados exitosamente!');
    console.log('\n📁 Archivos generados:');
    console.log('   - examples/react-multi-env-pipeline.yml');
    console.log('   - examples/python-docker-pipeline.yml');
    console.log('   - examples/custom-node-pipeline.yml');
    console.log('   - examples/monorepo-pipeline.yml');

  } catch (error) {
    console.error('❌ Error generando pipelines:', error.message);
  }
}

// Función para crear un pipeline completamente personalizado
async function createCustomWorkflow() {
  console.log('\n🛠️ Creando workflow completamente personalizado...');

  const customWorkflow = `
name: Custom DevOps Workflow

on:
  push:
    branches: [ main, develop, 'feature/*' ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1' # Ejecutar cada lunes a las 2 AM

env:
  NODE_VERSION: '20.x'
  REGISTRY: ghcr.io
  IMAGE_NAME: \${{ github.repository }}

jobs:
  # Job de análisis de código
  code-analysis:
    name: Code Analysis
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      with:
        fetch-depth: 0 # Necesario para SonarCloud
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: \${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run ESLint
      run: npm run lint -- --format=json --output-file=eslint-report.json
      continue-on-error: true
    
    - name: Run tests with coverage
      run: npm run test:coverage
    
    - name: SonarCloud Scan
      uses: SonarSource/sonarcloud-github-action@master
      env:
        GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        SONAR_TOKEN: \${{ secrets.SONAR_TOKEN }}

  # Job de seguridad
  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
    
    - name: Run Trivy vulnerability scanner
      uses: aquasecurity/trivy-action@master
      with:
        scan-type: 'fs'
        scan-ref: '.'
        format: 'sarif'
        output: 'trivy-results.sarif'
    
    - name: Upload Trivy scan results to GitHub Security tab
      uses: github/codeql-action/upload-sarif@v2
      with:
        sarif_file: 'trivy-results.sarif'
    
    - name: npm audit
      run: npm audit --audit-level high

  # Job de build y test
  build-and-test:
    name: Build and Test
    runs-on: ubuntu-latest
    needs: [code-analysis, security-scan]
    
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
    
    - name: Setup Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build application
      run: npm run build
    
    - name: Run tests
      run: npm test
    
    - name: Upload build artifacts
      uses: actions/upload-artifact@v3
      with:
        name: build-files-\${{ matrix.node-version }}
        path: dist/

  # Job de Docker build
  docker-build:
    name: Docker Build
    runs-on: ubuntu-latest
    needs: build-and-test
    if: github.event_name != 'pull_request'
    
    permissions:
      contents: read
      packages: write
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
    
    - name: Log in to Container Registry
      uses: docker/login-action@v3
      with:
        registry: \${{ env.REGISTRY }}
        username: \${{ github.actor }}
        password: \${{ secrets.GITHUB_TOKEN }}
    
    - name: Extract metadata
      id: meta
      uses: docker/metadata-action@v5
      with:
        images: \${{ env.REGISTRY }}/\${{ env.IMAGE_NAME }}
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=sha,prefix={{branch}}-
          type=raw,value=latest,enable={{is_default_branch}}
    
    - name: Build and push Docker image
      uses: docker/build-push-action@v5
      with:
        context: .
        platforms: linux/amd64,linux/arm64
        push: true
        tags: \${{ steps.meta.outputs.tags }}
        labels: \${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  # Job de deployment
  deploy:
    name: Deploy
    runs-on: ubuntu-latest
    needs: [docker-build]
    if: github.ref == 'refs/heads/main'
    environment: production
    
    steps:
    - name: Deploy to production
      run: |
        echo "🚀 Deploying to production..."
        # Aquí irían los comandos específicos de deployment
    
    - name: Notify deployment
      uses: 8398a7/action-slack@v3
      with:
        status: \${{ job.status }}
        channel: '#deployments'
        webhook_url: \${{ secrets.SLACK_WEBHOOK }}
      if: always()

  # Job de cleanup
  cleanup:
    name: Cleanup
    runs-on: ubuntu-latest
    needs: [deploy]
    if: always()
    
    steps:
    - name: Clean up old artifacts
      run: |
        echo "🧹 Cleaning up old artifacts..."
        # Comandos de limpieza
`;

  await fs.ensureDir('examples');
  await fs.writeFile('examples/advanced-custom-workflow.yml', customWorkflow.trim(), 'utf8');
  
  console.log('✅ Workflow personalizado creado: examples/advanced-custom-workflow.yml');
}

// Ejecutar ejemplos si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  await advancedPipelineExample();
  await createCustomWorkflow();
}

export { advancedPipelineExample, createCustomWorkflow };
