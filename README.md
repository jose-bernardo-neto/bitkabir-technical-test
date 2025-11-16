# 🚀 TX KABIR Integration API

API de integração entre **TX KABIR** (aplicativo de mobilidade) e **TUDKABIR** (motor de busca e comparação de serviços), desenvolvida com TypeScript, NestJS, Prisma e Docker.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.1-blue.svg)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.0-red.svg)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748.svg)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Executando](#executando)
- [Testes](#testes)
- [Documentação da API](#documentação-da-api)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Boas Práticas Implementadas](#boas-práticas-implementadas)

## 🎯 Sobre o Projeto

Esta API permite que o **TUDKABIR** consulte em tempo real os serviços de transporte disponíveis no **TX KABIR**, retornando informações detalhadas sobre:

- 👤 Nome do motorista
- 🚗 Tipo de veículo
- 📍 Localização atual
- 💰 Preço estimado da corrida
- ⏱️ Tempo de chegada estimado

## ✨ Funcionalidades

### Principais

- ✅ Busca de transportes disponíveis por localização
- ✅ Filtragem por tipo de veículo
- ✅ Cálculo de distância (fórmula de Haversine)
- ✅ Estimativa de tempo de chegada (ETA)
- ✅ Cálculo de preço dinâmico
- ✅ Autenticação JWT

### Diferenciais

- 🏗️ Clean Architecture
- 🎯 Domain-Driven Design (DDD)
- 📚 Documentação Swagger/OpenAPI
- 🐳 Docker e Docker Compose
- 🔒 Segurança (JWT, validação, sanitização)
- 📊 Observabilidade (logs)

## 🏗️ Arquitetura

O projeto segue os princípios de **Clean Architecture** e **Domain-Driven Design (DDD)**:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (Controllers, Guards, Middlewares)     │
├─────────────────────────────────────────┤
│         Application Layer               │
│  (Use Cases, DTOs, Services, Mappers)   │
├─────────────────────────────────────────┤
│           Domain Layer                  │
│  (Entities, Value Objects, Interfaces)  │
├─────────────────────────────────────────┤
│       Infrastructure Layer              │
│  (Database, External Services)          │
└─────────────────────────────────────────┘
```

### Camadas

1. **Domain**: Lógica de negócio pura, independente de frameworks
2. **Application**: Casos de uso e orquestração
3. **Infrastructure**: Implementações concretas (Prisma, HTTP)
4. **Presentation**: Controllers e interface HTTP

## 🛠️ Tecnologias

### Core

- **TypeScript 5.1**: Linguagem principal
- **Node.js +22**: Runtime
- **NestJS 10**: Framework backend
- **Prisma**: ORM
- **PostgreSQL 18**: Banco de dados

### Bibliotecas

- **Passport JWT**: Autenticação
- **Class Validator**: Validação de DTOs
- **Logger default**: Logging estruturado
- **Swagger**: Documentação da API

### DevOps

- **Docker**: Containerização
- **Docker Compose**: Orquestração local

## 📦 Pré-requisitos

- Node.js 22+ ([Download](https://nodejs.org/))
- Docker e Docker Compose ([Download](https://www.docker.com/))
- Git ([Download](https://git-scm.com/))

## 🚀 Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/jose-bernardo-neto/bitkabir-technical-test.git
cd bitkabir-api-test
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://txkabir_user:txkabir_pass@localhost:5432/txkabir"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

## ⚙️ Configuração

### Banco de Dados

#### Opção 1: Docker (Recomendado)

```bash
# Inicia PostgreSQL em container
docker-compose up -d postgres

# Aguarde o banco iniciar (5-10 segundos)
docker-compose logs -f postgres
```

#### Opção 2: PostgreSQL Local

Se você tem PostgreSQL instalado localmente, ajuste a `DATABASE_URL` no `.env`.

### Migrations

```bash
# Executa migrations
npx prisma migrate dev

# Gera Prisma Client
npx prisma generate
```

### Seed (Dados de Teste)

```bash
# Popula o banco com dados fictícios
npm run prisma:seed
```

Isso criará:
- ✅ 20 motoristas
- ✅ 20 veículos
- ✅ 3 regras de preço
- ✅ Localizações variadas em Luanda

## 🏃 Executando

### Desenvolvimento

```bash
# Inicia em modo desenvolvimento (hot-reload)
npm run start:dev
```

A API estará disponível em:
- 🌐 API: http://localhost:3000
- 📚 Swagger: http://localhost:3000/api/docs
- Health: http://localhost:3000/health

### Produção

```bash
# Build
npm run build

# Executa versão de produção
npm run start:prod
```

### Docker Compose (Tudo junto)

```bash
# Inicia todos os serviços
docker-compose up -d

# Verifica logs
docker-compose logs -f app

# Para os serviços
docker-compose down
```

Serviços disponíveis:
- **app**: API principal (porta 3000)
- **postgres**: Banco de dados (porta 5432)

## 📚 Documentação da API

A documentação completa está disponível via Swagger:

👉 **http://localhost:3000/api/docs**

### Autenticação

Todos os endpoints (exceto `/auth/login` e `/health`) requerem autenticação JWT.

#### 1. Obter Token

```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "clientId": "tudkabir-service",
  "clientSecret": "secret123"
}
```

Resposta:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

#### 2. Usar Token

Adicione o header em todas as requisições:

```
Authorization: Bearer <seu-token>
```

### Endpoints Principais

#### Buscar Transportes Disponíveis

```bash
GET /api/v1/transports/available?lat=-8.8384&lng=13.2344&vehicleType=COMFORT
```

**Query Parameters:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| lat | number | Sim | Latitude do ponto de origem |
| lng | number | Sim | Longitude do ponto de origem |
| destLat | number | Não | Latitude do destino |
| destLng | number | Não | Longitude do destino |
| vehicleType | enum | Não | ECONOMY, COMFORT, PREMIUM, XL, BIKE |
| maxDistance | number | Não | Distância máxima em km (padrão: 10) |
| maxDrivers | number | Não | Limite de resultados (padrão: 10) |

**Resposta de Sucesso (200):**

```json
{
  "data": [
    {
      "driverId": "550e8400-e29b-41d4-a716-446655440000",
      "driverName": "João Silva",
      "rating": 4.8,
      "totalRides": 1250,
      "vehicleType": "COMFORT",
      "vehicleBrand": "Toyota",
      "vehicleModel": "Corolla",
      "vehicleColor": "Preto",
      "seats": 4,
      "currentLocation": {
        "lat": -8.8384,
        "lng": 13.2344
      },
      "distanceFromOrigin": 2.5,
      "estimatedArrivalTime": 8,
      "estimatedPrice": {
        "amount": 1250.00,
        "currency": "AOA",
        "breakdown": {
          "basePrice": 500,
          "distancePrice": 600,
          "timePrice": 150
        }
      }
    }
  ],
  "meta": {
    "total": 15,
    "page": 1,
    "limit": 10
  }
}
```

#### Detalhes do Motorista

```bash
GET /api/v1/drivers/:id
```

#### Health Check

```bash
GET /health          # Status completo
GET /health/ready    # Readiness probe
GET /health/live     # Liveness probe
```

### Exemplos com cURL

```bash
# 1. Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "tudkabir-service",
    "clientSecret": "secret123"
  }'

# 2. Buscar transportes
curl -X GET "http://localhost:3000/api/v1/transports/available?lat=-8.8384&lng=13.2344" \
  -H "Authorization: Bearer <seu-token>"

# 3. Health check
curl http://localhost:3000/health
```

## 📁 Estrutura do Projeto

```
tx-kabir-integration-api/
├── src/
│   ├── domain/                 # Camada de Domínio
│   │   ├── entities/          # Entidades de negócio
│   │   ├── value-objects/     # Objetos de valor
│   │   ├── repositories/      # Interfaces dos repositórios
│   │   └── services/          # Serviços de domínio
│   ├── application/           # Camada de Aplicação
│   │   ├── use-cases/        # Casos de uso
│   │   ├── dtos/             # Data Transfer Objects
│   │   ├── services/         # Serviços de aplicação
│   │   └── mappers/          # Mapeadores
│   ├── infrastructure/        # Camada de Infraestrutura
│   │   ├── http/             # Controllers, Guards, Middlewares
│   │   └── database/         # Prisma, Repositórios
│   ├── shared/               # Código compartilhado
│   │   └── exceptions/       # Exceções customizadas
│   ├── app.module.ts         # Módulo principal
│   └── main.ts               # Bootstrap da aplicação
├── test/                     # Testes
├── prisma/                   # Schema e migrations
├── docker-compose.yml        # Orquestração Docker
├── Dockerfile               # Build da imagem
└── README.md                # Este arquivo
```

## 🎯 Boas Práticas Implementadas

### Arquitetura

- ✅ **Clean Architecture**: Separação clara de responsabilidades
- ✅ **DDD**: Entities, Value Objects, Aggregates, Repositories
- ✅ **SOLID**: Princípios aplicados em todo o código
- ✅ **Dependency Inversion**: Interfaces desacoplam camadas

### Código

- ✅ **Type Safety**: TypeScript strict mode
- ✅ **Validation**: class-validator em todos os DTOs
- ✅ **Error Handling**: Tratamento centralizado de erros
- ✅ **Logging**: Winston com logs estruturados
- ✅ **Documentation**: JSDoc e Swagger completos

### Segurança

- ✅ **JWT Authentication**: Tokens com expiração
- ✅ **Input Validation**: Sanitização de entrada
- ✅ **CORS**: Configurável por ambiente

### DevOps

- ✅ **Docker**: Multi-stage build otimizado
- ✅ **Environment Variables**: Configuração por .env


## 📊 Modelo de Dados

```mermaid
erDiagram
    Driver ||--o{ Ride : has
    Driver ||--|| Vehicle : owns
    PriceRule ||--o{ Vehicle : applies_to
    
    Driver {
        string id PK
        string name
        string email
        string phone
        float rating
        int totalRides
        boolean isAvailable
        float currentLat
        float currentLng
        datetime lastLocationUpdate
    }
    
    Vehicle {
        string id PK
        string driverId FK
        enum type
        string brand
        string model
        int year
        string plate
        string color
        int seats
    }
    
    Ride {
        string id PK
        string driverId FK
        enum status
        float originLat
        float originLng
        float destinationLat
        float destinationLng
        float estimatedPrice
        float finalPrice
        int estimatedDuration
        float distance
    }
    
    PriceRule {
        string id PK
        enum vehicleType
        float basePrice
        float pricePerKm
        float pricePerMin
        float minimumPrice
        boolean isActive
    }
```

## 🔧 Troubleshooting

### Problema: Erro de conexão com o banco

**Solução:**
```bash
# Verifica se o PostgreSQL está rodando
docker-compose ps postgres

# Reinicia o serviço
docker-compose restart postgres

# Verifica logs
docker-compose logs postgres
```

### Problema: Migrations não aplicadas

**Solução:**
```bash
# Reseta o banco (CUIDADO: apaga dados)
npx prisma migrate reset

# Ou aplica migrations pendentes
npx prisma migrate deploy
```

### Problema: Token JWT inválido

**Solução:**
- Verifique se o `JWT_SECRET` está configurado
- Gere um novo token via `/api/v1/auth/login`
- Certifique-se de usar o header correto: `Authorization: Bearer <token>`

## 📝 Scripts Disponíveis

```bash
pnpm run start:dev      # Desenvolvimento com hot-reload
pnpm run start:prod     # Produção
pnpm run build         # Build do projeto
pnpm run test          # Testes unitários
pnpm run test:cov      # Testes com cobertura
pnpm run lint          # ESLint
pnpm run format        # Prettier
pnpm run prisma:studio # Interface visual do Prisma
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit suas mudanças: `git commit -m 'feat: adiciona nova funcionalidade'`
4. Push para a branch: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

### Convenção de Commits

Seguimos o [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Documentação
- `test:` Testes
- `refactor:` Refatoração
- `chore:` Tarefas gerais

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
