# Projeto Nova - Login com Firebase

Projeto React Native com autenticação Firebase, incluindo tela de login e tela de sucesso.

## 🚀 Como começar

### Pré-requisitos

- Node.js instalado
- Expo CLI instalado globalmente: `npm install -g expo-cli`
- Conta no Firebase

### Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure o Firebase:
   - Acesse o [Console do Firebase](https://console.firebase.google.com)
   - Crie um novo projeto ou use um existente
   - Ative a autenticação por Email/Senha
   - Copie as credenciais do projeto
   - Edite o arquivo `src/config/firebase.js` e substitua as configurações

3. Execute o projeto:
```bash
npm start
```

## 📱 Funcionalidades

- ✅ Tela de Login
- ✅ Criação de conta
- ✅ Autenticação com Firebase
- ✅ Tela de sucesso após login
- ✅ Logout

## 🔧 Configuração do Firebase

1. No console do Firebase, vá em **Configurações do Projeto**
2. Role até **Seus aplicativos** e adicione um app Web
3. Copie as credenciais e cole no arquivo `src/config/firebase.js`
4. Ative a autenticação por Email/Senha em **Authentication > Sign-in method**

## 📂 Estrutura do Projeto

```
Nova/
├── src/
│   ├── config/
│   │   └── firebase.js      # Configuração do Firebase
│   ├── context/
│   │   └── AuthContext.js   # Context de autenticação
│   └── screens/
│       ├── LoginScreen.js   # Tela de login
│       └── SuccessScreen.js # Tela de sucesso
├── App.js                   # Componente principal
├── package.json
└── README.md
```

## ⚙️ Otimizador Android (Módulo Nativo)

O projeto inclui um módulo nativo (`AndroidOptimizer`) que disponibiliza, para o React Native, funções de otimização do Android:

- `clearAllCache()`, `clearAppCache(pkg)` – abrem as telas corretas quando o Android bloqueia a limpeza automática (Android 6+).
- `killBackgroundApps()` – tenta encerrar processos do próprio app.
- `getHeavyApps(thresholdMb)` – lista apps pesados usando `UsageStats`; requer permissão de “Acesso ao uso”.
- `trimMemory(level)` – aciona o ciclo de trim/GC do app.
- `openUsageAccessSettings()` – atalho para orientar o usuário.

### Permissões e restrições

- Manifesto inclui `KILL_BACKGROUND_PROCESSES`, `GET_PACKAGE_SIZE`, `REQUEST_DELETE_PACKAGES` e `PACKAGE_USAGE_STATS` (com `tools:ignore`).
- Para usar `getHeavyApps`, guie o usuário até **Configurações › Aplicativos › Acesso ao uso** através do método `openUsageAccessSettings()`.
- Android 6+ bloqueia limpeza de cache de terceiros; o módulo retorna `UNSUPPORTED` e abre a tela de configurações como fallback.
- Android 10+ limita `killBackgroundProcesses` ao próprio pacote; explique isso ao usuário no app.

### Como usar no React Native

1. Importe `AndroidOptimizer` em `src/services/optimizer/optimizerService.ts`.
2. Chame, por exemplo:
   ```ts
   const pesados = await optimizeDevice(200)
   await clearSpecificAppCache('com.exemplo.app')
   ```
3. Trate erros com `code === 'UNSUPPORTED'` oferecendo instruções/atalhos para configurações.
4. Para reconstruir com o módulo nativo, use `npx expo run:android` (ou `npx react-native run-android` em projetos bare).

## 🎯 Uso

1. Abra o app
2. Digite seu email e senha
3. Clique em "Entrar" para fazer login ou "Criar Conta" para se registrar
4. Após o login bem-sucedido, você verá a tela "Deu certo!"
5. Use o botão "Sair" para fazer logout

