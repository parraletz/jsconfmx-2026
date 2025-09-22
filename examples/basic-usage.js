#!/usr/bin/env node

/**
 * Ejemplo básico de uso del LangChain.js DevOps Agent
 * 
 * Este ejemplo muestra cómo usar los agentes programáticamente
 * sin la interfaz de línea de comandos.
 */

import dotenv from 'dotenv';
import { PipelineGeneratorAgent } from '../src/agents/pipelineGenerator.js';
import { GitHubReviewerAgent } from '../src/agents/githubReviewer.js';
import { DevOpsToolkit } from '../src/utils/devopsToolkit.js';

// Cargar variables de entorno
dotenv.config();

async function basicExample() {
  console.log('🚀 Ejemplo básico de LangChain.js DevOps Agent\n');

  try {
    // 1. Generar un pipeline de GitHub Actions
    console.log('1️⃣ Generando pipeline de GitHub Actions...');
    const pipelineAgent = new PipelineGeneratorAgent();
    
    const pipelineResult = await pipelineAgent.generatePipeline({
      type: 'node',
      framework: 'express',
      deploy: 'vercel',
      output: 'examples/generated-pipeline.yml'
    });
    
    console.log(`✅ Pipeline generado: ${pipelineResult.path}\n`);

    // 2. Analizar dependencias del proyecto
    console.log('2️⃣ Analizando dependencias...');
    const toolkit = new DevOpsToolkit();
    
    const dependencyAnalysis = await toolkit.analyzeDependencies();
    console.log(`📦 Package managers detectados: ${dependencyAnalysis.packageManagers.join(', ')}`);
    console.log(`📊 Total de dependencias: ${Object.values(dependencyAnalysis.dependencies).reduce((acc, deps) => acc + (deps.total || 0), 0)}\n`);

    // 3. Ejecutar escaneo de seguridad
    console.log('3️⃣ Ejecutando escaneo de seguridad...');
    const securityReport = await toolkit.securityScan();
    console.log(`🔒 Problemas de seguridad encontrados: ${securityReport.summary.total}`);
    console.log(`🚨 Críticos: ${securityReport.summary.critical}, ⚠️ Altos: ${securityReport.summary.high}\n`);

    // 4. Revisar archivos de GitHub (si existen)
    console.log('4️⃣ Revisando archivos de GitHub...');
    const reviewerAgent = new GitHubReviewerAgent();
    
    try {
      const reviewResult = await reviewerAgent.reviewGitHubFiles({
        path: '.github',
        recursive: true,
        fix: false
      });
      
      console.log(`📋 Archivos revisados: ${reviewResult.reviewedFiles}/${reviewResult.totalFiles}\n`);
    } catch (error) {
      console.log('ℹ️ No se encontraron archivos de GitHub para revisar\n');
    }

    console.log('✅ Ejemplo completado exitosamente!');

  } catch (error) {
    console.error('❌ Error en el ejemplo:', error.message);
  }
}

// Ejecutar el ejemplo si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  basicExample();
}

export { basicExample };
