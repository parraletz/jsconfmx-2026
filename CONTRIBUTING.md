# 🤝 Guía de Contribución

¡Gracias por tu interés en contribuir al LangChain.js DevOps Agent! Esta guía te ayudará a comenzar.

## 🚀 Comenzando

### Prerrequisitos

- Node.js 18 o superior
- npm o yarn
- API Key de OpenAI
- Git

### Configuración del Entorno de Desarrollo

1. **Fork y clona el repositorio**:

```bash
git clone https://github.com/parraletz/jsconfmx-2026.git
cd jsconfmx-2026
```

2. **Instala las dependencias**:

```bash
npm install
```

3. **Configura las variables de entorno**:

```bash
cp .env.example .env
# Edita .env y agrega tu OPENAI_API_KEY
```

4. **Ejecuta los tests**:

```bash
npm test
```

5. **Prueba el proyecto**:

```bash
npm start
```

## 📋 Tipos de Contribuciones

Aceptamos varios tipos de contribuciones:

### 🐛 Reportes de Bugs

- Usa el template de issue para bugs
- Incluye pasos para reproducir
- Proporciona información del entorno
- Agrega logs o screenshots si es relevante

### ✨ Nuevas Características

- Abre un issue para discutir la idea primero
- Sigue los patrones de código existentes
- Incluye tests para la nueva funcionalidad
- Actualiza la documentación

### 📚 Mejoras de Documentación

- Corrige errores tipográficos
- Mejora explicaciones
- Agrega ejemplos
- Traduce contenido

### 🔧 Refactoring y Optimizaciones

- Mejora el rendimiento
- Simplifica el código
- Actualiza dependencias
- Mejora la arquitectura

## 🛠️ Proceso de Desarrollo

### 1. Crear una Rama

```bash
git checkout -b feature/nueva-caracteristica
# o
git checkout -b fix/corregir-bug
# o
git checkout -b docs/mejorar-documentacion
```

### 2. Hacer Cambios

- Sigue las convenciones de código
- Escribe tests para nuevas funcionalidades
- Actualiza documentación si es necesario
- Ejecuta tests localmente

### 3. Commit

Usa mensajes de commit descriptivos siguiendo [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: agregar soporte para GitLab CI/CD"
git commit -m "fix: corregir validación de YAML en workflows"
git commit -m "docs: actualizar ejemplos de uso"
git commit -m "test: agregar tests para PipelineGenerator"
```

### 4. Push y Pull Request

```bash
git push origin feature/nueva-caracteristica
```

Luego crea un Pull Request con:

- Título descriptivo
- Descripción detallada de los cambios
- Referencias a issues relacionados
- Screenshots si aplica

## 📝 Estándares de Código

### Estilo de Código

- Usa ES6+ features
- Indentación de 2 espacios
- Usa semicolons
- Nombres descriptivos para variables y funciones
- Comentarios JSDoc para funciones públicas

### Estructura de Archivos

```
src/
├── agents/          # Agentes principales de IA
├── utils/           # Utilidades y herramientas
├── interactive/     # Interfaz CLI
└── tests/           # Tests unitarios

examples/            # Ejemplos de uso
docs/               # Documentación adicional
```

### Tests

- Escribe tests unitarios para nuevas funciones
- Usa Node.js test runner nativo
- Mockea llamadas a APIs externas
- Mantén cobertura de tests alta

Ejemplo de test:

```javascript
import { describe, it } from "node:test"
import assert from "node:assert"

describe("MiClase", () => {
  it("should do something", () => {
    // Test implementation
    assert.strictEqual(result, expected)
  })
})
```

## 🔍 Revisión de Código

### Checklist para Pull Requests

- [ ] Tests pasan localmente
- [ ] Código sigue las convenciones del proyecto
- [ ] Documentación actualizada
- [ ] No hay secrets hardcodeados
- [ ] Commits son atómicos y descriptivos
- [ ] PR tiene descripción clara

### Proceso de Revisión

1. Automated checks (CI/CD)
2. Code review por maintainers
3. Feedback y iteraciones
4. Aprobación y merge

## 🚨 Reportar Problemas de Seguridad

Si encuentras vulnerabilidades de seguridad:

1. **NO** abras un issue público
2. Envía un email a: security@jsconfmx.org
3. Incluye detalles del problema
4. Proporciona pasos para reproducir

## 📚 Recursos Útiles

### Documentación

- [LangChain.js Documentation](https://js.langchain.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [OpenAI API Documentation](https://platform.openai.com/docs)

### Herramientas de Desarrollo

- [ESLint](https://eslint.org/) para linting
- [Prettier](https://prettier.io/) para formateo
- [Node.js Test Runner](https://nodejs.org/api/test.html)

## 🎯 Áreas de Contribución Prioritarias

### Alto Impacto

- [ ] Soporte para más plataformas de CI/CD (GitLab, Azure DevOps)
- [ ] Mejores templates de pipelines
- [ ] Optimizaciones de rendimiento
- [ ] Mejor manejo de errores

### Medio Impacto

- [ ] Más ejemplos de uso
- [ ] Integración con herramientas de monitoreo
- [ ] Dashboard web
- [ ] Plugins para IDEs

### Fácil para Principiantes

- [ ] Corrección de documentación
- [ ] Traducción de contenido
- [ ] Mejora de mensajes de error
- [ ] Tests adicionales

## 🏷️ Labels de Issues

- `bug` - Problemas o errores
- `enhancement` - Nuevas características
- `documentation` - Mejoras de documentación
- `good first issue` - Bueno para principiantes
- `help wanted` - Necesita ayuda de la comunidad
- `priority: high` - Alta prioridad
- `priority: low` - Baja prioridad

## 🎉 Reconocimiento

Los contribuidores serán reconocidos en:

- README.md del proyecto
- Releases notes
- Presentaciones en conferencias
- Redes sociales del proyecto

## 📞 Contacto

- **Issues**: [GitHub Issues](../../issues)
- **Discusiones**: [GitHub Discussions](../../discussions)
- **Email**: devops-agent@jsconfmx.org
- **Twitter**: [@JSConfMX](https://twitter.com/jsconfmx)

## 📄 Código de Conducta

Este proyecto sigue el [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). Al participar, se espera que mantengas este código.

---

¡Gracias por contribuir al LangChain.js DevOps Agent! 🚀
