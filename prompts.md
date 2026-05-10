Open Code con GLM-5.1

# Primer prompt:

Ahora debemos trabajar sobre este directorio: AI4Devs-tdd-2603-srII
Debes actuar como un tech lead full estas especializado en pruebas unitarias. Debemos realizar pruebas unitarias sobre el front y el back. Utilizando esta librería: https://github.com/kulshekhar/ts-jest
Debemos dar buena covertura para garantizar estabilidad y fiabilidad del sistema. Debemos configurar el entorno. Primero analicemos los componentes criticos y estos deben tener el mayor grado de test posible, pero que tengan sentido. Hazme todas las preguntas necesarias y dame un prompt optimizado.

# Segundo prompt:

# Prompt — Configuración TDD + Tests Unitarios Backend LTI

> Eres un tech lead full-stack especializado en testing. Tu misión es configurar el entorno de testing unitario y escribir tests exhaustivos para el backend de LTI, un sistema ATS (Applicant Tracking System) construido con Express + TypeScript + Prisma + PostgreSQL.

## Contexto del proyecto

### Stack backend
- **Runtime**: Node.js + TypeScript (target: es5, module: commonjs)
- **Framework**: Express 4.19
- **ORM**: Prisma 5.13 con PostgreSQL
- **Testing**: Jest 29 + ts-jest 29 (ya en devDependencies, SIN configurar)
- **Entry**: `backend/src/index.ts`
- **Puerto**: 3010

### Estructura de archivos backend
```
backend/
├── src/
│   ├── index.ts                              ← Express server (app export)
│   ├── application/
│   │   ├── validator.ts                      ← Validaciones puras (SIN dependencias)
│   │   └── services/
│   │       ├── candidateService.ts           ← Lógica de negocio (Prisma mock)
│   │       └── fileUploadService.ts          ← Upload con multer (fuera de scope)
│   ├── domain/models/
│   │   ├── Candidate.ts                      ← Modelo con PrismaClient directo
│   │   ├── Education.ts                      ← Modelo con PrismaClient directo
│   │   ├── WorkExperience.ts                 ← Modelo con PrismaClient directo
│   │   └── Resume.ts                         ← Modelo con PrismaClient directo
│   ├── presentation/controllers/
│   │   └── candidateController.ts            ← HTTP controller
│   └── routes/
│       └── candidateRoutes.ts                ← POST /candidates
├── prisma/schema.prisma                      ← Schema: Candidate, Education, WorkExperience, Resume
├── tsconfig.json
└── package.json
```

### Estado actual
- **CERO tests**. No hay archivos `.test.ts` ni `__tests__/`
- **ts-jest** está en devDependencies pero NO hay `jest.config.ts`
- El script `"test": "jest"` existe en package.json

## Requisitos

### 1. Configuración del entorno
- Crear `jest.config.ts` usando `createDefaultPreset` de ts-jest
- Configurar coverage con threshold de **80%** para branches, functions, lines y statements
- `collectCoverageFrom` solo sobre `src/`, excluyendo `index.ts` (server startup), `node_modules`, tipos y archivos de definición
- Los tests viven junto al código fuente: `src/**/*.test.ts`

### 2. Mocking de Prisma
Los modelos de dominio instancian `PrismaClient` a nivel de módulo:
```typescript
const prisma = new PrismaClient();
```
Estrategia: **mock global** con `jest.mock('@prisma/client')` en cada archivo de test que lo necesite. No se modifica el código de producción.

### 3. Scope: solo backend, solo unit tests
- Tests unitarios sobre: validator, candidateService, candidateController
- NO tests de integración (sin supertest)
- NO tests del frontend
- NO tests de schema Prisma
- `fileUploadService.ts` queda fuera de scope (multer + filesystem)

### 4. Componentes a testear (por prioridad)

#### P0 — validator.ts (funciones puras, máxima cobertura)
Archivo: `src/application/validator.ts`

Funciones exportadas: `validateCandidateData`

Validadores internos: `validateName`, `validateEmail`, `validatePhone`, `validateDate`, `validateAddress`, `validateEducation`, `validateExperience`, `validateCV`

Tests requeridos:
- `validateName`: nombres válidos (con acentos, ñ, espacios), rechazar vacío, <2 chars, >100 chars, números, caracteres especiales
- `validateEmail`: emails válidos, rechazar sin @, sin dominio, sin TLD, doble @, espacios
- `validatePhone`: phones válidos (empiezan con 6, 7, 9), rechazar los que empiecen con otro dígito, más de 9 dígitos, letras; phone vacío/undefined es válido (es opcional)
- `validateDate`: formato YYYY-MM-DD válido, rechazar formatos incorrectos, vacío
- `validateAddress`: dirección válida, rechazar >100 chars; vacío/undefined es válido (opcional)
- `validateEducation`: institución y título requeridos, startDate requerido, endDate opcional, rechazar institution/title vacío o >100 chars
- `validateExperience`: company y position requeridos, startDate requerido, endDate opcional, description opcional y >200 chars rechazado
- `validateCV`: requiere filePath y fileType como strings, rechazar si falta alguno o no es string
- `validateCandidateData` (integración de validadores): candidato completo válido, con/sin campos opcionales, con/sin educations/workExperiences/cv; si viene `id` NO valida (modo edición); verificar que cada validador interno se llama correctamente

#### P0 — candidateService.ts (lógica de negocio con mocks)
Archivo: `src/application/services/candidateService.ts`

Función exportada: `addCandidate`

Tests requeridos:
- Crear candidato con datos completos (educations + workExperiences + cv) → verifica que se llama `candidate.save()`, que se crean educations, experiences y resume
- Crear candidato sin campos opcionales → solo guarda el candidate
- Error de validación → propaga el error del validator (no llama a save)
- Error P2002 (email duplicado) → lanza "The email already exists in the database"
- Error genérico de Prisma → propaga el error original

Mocking: `jest.mock` sobre `../../domain/models/Candidate`, `../../domain/models/Education`, etc.

#### P1 — candidateController.ts (HTTP layer con mocks)
Archivo: `src/presentation/controllers/candidateController.ts`

Función exportada: `addCandidateController`

Tests requeridos:
- POST exitoso → res.status(201).json con el candidate
- Error de validación → res.status(400).json con el mensaje del error
- Error no-Error (unknown) → res.status(400).json con "Unknown error"

Mocking: mock de `req` (con body) y `res` (con status, json) de Express. Mock de `addCandidate` del service.

### 5. Calidad de los tests
- Cada test debe ser independiente (no compartir estado entre tests)
- Usar `describe`/`it` con nombres descriptivos en español o inglés (consistente)
- Patrón Arrange-Act-Assert en cada test
- Testear tanto happy path como edge cases y error paths
- Evitar tests frágiles que dependan de implementación interna

### 6. Archivos a crear
```
backend/
├── jest.config.ts                                    ← Configuración Jest + ts-jest
├── src/
│   ├── application/
│   │   ├── validator.test.ts                         ← Tests del validator
│   │   └── services/
│   │       └── candidateService.test.ts              ← Tests del service
│   └── presentation/controllers/
│       └── candidateController.test.ts               ← Tests del controller
```

### 7. Criterio de aceptación
- `npm test` ejecuta todos los tests sin errores
- Coverage ≥ 80% en branches, functions, lines y statements sobre los archivos testeado
- Los tests fallen si se rompe la lógica existente (protección contra regresiones)
