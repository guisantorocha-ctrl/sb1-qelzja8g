# Sistema SaaS de Gestão de Orçamentos para Andaimes

Sistema completo de gestão de orçamentos para lojas de andaimes com assinatura mensal de R$ 99,90.

## 🚀 Características Principais

- **Frontend React + TypeScript** com interface moderna e responsiva
- **Backend Node.js + Express** com API RESTful robusta
- **PostgreSQL** para persistência de dados
- **Autenticação JWT** com refresh tokens
- **Sistema de assinatura** com gateway de pagamento
- **Formulários públicos** personalizados por loja
- **Dashboard** com métricas em tempo real
- **Integração WhatsApp** para orçamentos

## 📋 Funcionalidades

### Autenticação e Segurança
- Login/cadastro com validação rigorosa
- Recuperação de senha por email
- Rate limiting e sanitização de inputs
- Headers de segurança (helmet.js)

### Sistema de Assinatura
- Plano único: R$ 99,90/mês
- Dashboard inacessível sem assinatura ativa
- Notificações de vencimento
- Histórico de pagamentos

### Gestão de Orçamentos
- Formulário público com URL única por loja
- Tipos de andaime: 1x1, 1x1.5, 1x2.0
- Alturas configuráveis de 2M a 10M
- Quantidades automáticas por preset
- Status: Pendente, Respondido, Arquivado
- Filtros avançados e paginação
- Exportação CSV/PDF

### Dashboard
- Métricas em tempo real
- Gráficos de performance
- Link público copiável
- Orçamentos recentes
- Alertas de renovação

## 🛠️ Stack Tecnológica

### Frontend
- **React 18** com TypeScript
- **Tailwind CSS** para estilização
- **React Router** para navegação
- **Axios** para requisições HTTP
- **React Hook Form** para formulários
- **Lucide React** para ícones

### Backend
- **Node.js** com Express.js
- **TypeScript** para tipagem
- **Sequelize** ORM para PostgreSQL
- **JWT** para autenticação
- **bcryptjs** para hash de senhas
- **Helmet** para segurança
- **Rate limiting** para proteção

### Banco de Dados
- **PostgreSQL** principal
- **Índices otimizados**
- **Soft delete** para auditoria
- **Relacionamentos bem definidos**

## 📦 Instalação e Configuração

### Pré-requisitos
- Node.js 18+
- PostgreSQL 12+
- npm ou yarn

### 1. Clonagem e Dependências

```bash
# Clone o repositório
git clone [url-do-repo]
cd scaffold-management-saas

# Instale dependências do frontend
npm install

# Instale dependências do backend
cd backend
npm install
cd ..
```

### 2. Configuração do Banco

```sql
-- Crie o banco PostgreSQL
CREATE DATABASE scaffold_saas;
CREATE USER scaffold_user WITH PASSWORD 'sua_senha_segura';
GRANT ALL PRIVILEGES ON DATABASE scaffold_saas TO scaffold_user;
```

### 3. Variáveis de Ambiente

**Backend (.env)**:
```env
DATABASE_URL=postgres://scaffold_user:sua_senha@localhost:5432/scaffold_saas
JWT_SECRET=seu-jwt-secret-super-seguro-aqui
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173

# Email (opcional para produção)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-senha-app

# Stripe (opcional para produção)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Frontend (.env)**:
```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Inicialização

```bash
# Modo desenvolvimento (concorrente)
npm run dev

# Ou separadamente:
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
npm run dev:frontend
```

### 5. Acesso

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **API Health**: http://localhost:3001/api/health

## 🏗️ Estrutura do Projeto

```
├── src/                    # Frontend React
│   ├── components/         # Componentes reutilizáveis
│   ├── contexts/          # Contextos React
│   ├── pages/             # Páginas da aplicação
│   ├── services/          # Serviços de API
│   └── App.tsx           # Componente principal
├── backend/               # Backend Node.js
│   ├── src/
│   │   ├── models/        # Modelos Sequelize
│   │   ├── routes/        # Rotas da API
│   │   ├── middleware/    # Middlewares
│   │   └── database/      # Configurações DB
│   └── package.json
└── package.json          # Frontend dependencies
```

## 📊 Banco de Dados

### Principais Tabelas

```sql
-- Usuários
users (
  id, store_name, owner_name, email, 
  password_hash, store_slug, whatsapp_number,
  is_email_verified, created_at, updated_at
)

-- Assinaturas
subscriptions (
  id, user_id, status, current_period_start,
  current_period_end, stripe_subscription_id, 
  created_at, updated_at
)

-- Solicitações de Orçamento
budget_requests (
  id, user_id, client_name, client_email,
  client_phone, scaffold_type, scaffold_height,
  tower_quantity, items, status, notes,
  created_at, updated_at, deleted_at
)

-- Pagamentos
payments (
  id, user_id, subscription_id, amount,
  currency, status, stripe_payment_id,
  description, created_at, updated_at
)
```

## 🔐 Segurança

### Implementações de Segurança

- **Rate Limiting**: 5 tentativas de login por 15 min
- **Sanitização**: Todos os inputs validados
- **Headers Seguros**: Helmet.js implementado
- **Senhas**: bcrypt com 12 salt rounds
- **Tokens**: JWT com expiração de 24h
- **CORS**: Configurado para domínios específicos
- **Validação**: express-validator em todas as rotas

### Regras de Negócio

- Dashboard inacessível sem assinatura ativa
- Formulário público inativo se pagamento em atraso
- Slug único por loja (auto-gerado, editável uma vez)
- Email automático 7 dias antes do vencimento
- Logs de auditoria para ações críticas
- Soft delete para orçamentos

## 🚀 Deploy

### Preparação para Produção

1. **Build dos Assets**:
```bash
npm run build
```

2. **Variáveis de Produção**:
- Configure DATABASE_URL para PostgreSQL em produção
- Defina JWT_SECRET forte e único
- Configure SMTP para emails
- Integre Stripe para pagamentos

3. **Deploy Sugerido**:
- **Frontend**: Vercel, Netlify
- **Backend**: Railway, Heroku, DigitalOcean
- **Banco**: PostgreSQL na nuvem

### Docker (Opcional)

```dockerfile
# Dockerfile backend
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## 🧪 Testes

### Estrutura de Testes

```bash
# Executar testes (quando implementados)
npm test

# Cobertura
npm run test:coverage
```

### Testes Importantes

- **Autenticação**: Login, cadastro, tokens
- **Assinatura**: Criação, validação, expiração
- **Orçamentos**: CRUD, filtros, validações
- **Segurança**: Rate limiting, sanitização
- **API**: Endpoints, validações, erros

## 📈 Monitoramento

### Métricas Importantes

- **Performance**: First Contentful Paint < 2s
- **Uptime**: 99.9% disponibilidade
- **Segurança**: Tentativas de login maliciosas
- **Negócio**: Conversão de cadastros para assinaturas

### Logs

- Todas as ações críticas são logadas
- Tentativas de autenticação
- Criação/cancelamento de assinaturas
- Erros de sistema

## 🤝 Contribuição

### Padrões de Código

- **TypeScript strict mode** habilitado
- **ESLint** para padronização
- **Prettier** para formatação
- **Commits semânticos**

### Workflow de Desenvolvimento

1. Fork do projeto
2. Branch feature/nome-da-feature
3. Commits descritivos
4. Pull request com descrição detalhada
5. Code review
6. Merge após aprovação

## 📝 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo LICENSE para detalhes.

## 🆘 Suporte

### Problemas Comuns

**Erro de conexão com banco**:
- Verifique se PostgreSQL está rodando
- Confirme credenciais no .env
- Teste conexão manual

**Erro 401 nas requisições**:
- Verifique se token está sendo enviado
- Confirme se JWT_SECRET está configurado
- Verifique expiração do token

**Formulário público não carrega**:
- Confirme se assinatura está ativa
- Verifique se slug da loja está correto
- Teste conectividade com API

### Contato

Para suporte técnico ou dúvidas sobre implementação:
- **Email**: suporte@scaffoldsaas.com
- **Documentação**: [docs.scaffoldsaas.com]
- **Issues**: GitHub Issues

---

**Desenvolvido com ❤️ para o mercado de andaimes brasileiro**