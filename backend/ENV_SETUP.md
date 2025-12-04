# Configuração do Ambiente - Backend PulseX

## Passo a passo para configurar o Firebase Admin SDK

### 1. Obter credenciais do Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com)
2. Selecione seu projeto (anbur-3f960)
3. Vá em **Configurações do Projeto** (ícone de engrenagem)
4. Clique na aba **Contas de Serviço**
5. Clique em **Gerar nova chave privada**
6. Um arquivo JSON será baixado

### 2. Configurar arquivo .env

1. Copie o arquivo `.env.example` para `.env`:
```bash
cp .env.example .env
```

2. Abra o arquivo JSON baixado e copie os valores:

```json
{
  "project_id": "anbur-3f960",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@anbur-3f960.iam.gserviceaccount.com"
}
```

3. Cole no arquivo `.env`:

```env
PORT=3000
FIREBASE_PROJECT_ID=anbur-3f960
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@anbur-3f960.iam.gserviceaccount.com
```

**IMPORTANTE**: 
- Mantenha as aspas duplas no `FIREBASE_PRIVATE_KEY`
- Mantenha os `\n` na chave privada (eles serão convertidos corretamente)

### 3. Instalar dependências

```bash
cd backend
npm install
```

### 4. Executar o servidor

```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm start
```

O servidor estará rodando em `http://localhost:3000`

### 5. Testar a API

```bash
# Health check
curl http://localhost:3000/api/health
```

## Configuração do App React Native

No arquivo `src/services/api.js`, certifique-se de que a URL está correta:

```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api'  // Para Android Emulator use: 'http://10.0.2.2:3000/api'
  : 'https://seu-backend-producao.com/api';
```

**Para Android Emulator**: Use `http://10.0.2.2:3000/api` em vez de `localhost`

**Para dispositivo físico**: Use o IP da sua máquina na rede local, ex: `http://192.168.1.100:3000/api`

