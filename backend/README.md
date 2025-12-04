# PulseX Backend API

Backend completo para o aplicativo PulseX - Otimizador de Celular.

## 🚀 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione suas credenciais do Firebase:
- `FIREBASE_PROJECT_ID`: ID do seu projeto Firebase
- `FIREBASE_PRIVATE_KEY`: Chave privada do Firebase Admin SDK
- `FIREBASE_CLIENT_EMAIL`: Email do cliente do Firebase Admin SDK

3. Para obter as credenciais do Firebase:
   - Acesse o [Firebase Console](https://console.firebase.google.com)
   - Vá em Configurações do Projeto > Contas de Serviço
   - Clique em "Gerar nova chave privada"
   - Baixe o JSON e copie os valores para o `.env`

## 📡 Executar

```bash
# Modo produção
npm start

# Modo desenvolvimento (com nodemon)
npm run dev
```

O servidor estará rodando em `http://localhost:3000`

## 🔌 Endpoints

### Health Check
- `GET /api/health` - Verifica se a API está funcionando

### Autenticação
- `GET /api/auth/verify` - Verifica token do usuário (requer Bearer token)

### Sistema
- `GET /api/system/metrics` - Obter métricas do sistema (CPU, RAM, Armazenamento)
- `POST /api/system/optimize` - Otimizar sistema
- `GET /api/system/history` - Obter histórico de otimizações

### Apps
- `GET /api/apps/heavy` - Listar apps pesados
- `GET /api/apps/:appId` - Obter informações de um app
- `POST /api/apps/:appId/clear-cache` - Limpar cache de um app

## 🔐 Autenticação

Todas as rotas (exceto `/api/health`) requerem autenticação via Bearer token:

```
Authorization: Bearer <firebase-id-token>
```

## 📝 Exemplo de Uso

```javascript
// Obter métricas
fetch('http://localhost:3000/api/system/metrics', {
  headers: {
    'Authorization': `Bearer ${firebaseToken}`
  }
})

// Otimizar sistema
fetch('http://localhost:3000/api/system/optimize', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${firebaseToken}`,
    'Content-Type': 'application/json'
  }
})
```

