Guia rápido: publicar app/web no Firebase

Pré-requisitos
- Conta Firebase e projeto já criado (este repositório parece usar `anbur-3f960`).
- Firebase CLI instalado globalmente: `npm install -g firebase-tools`.
- Estar autenticado: `firebase login`.

1) Verificar `google-services.json`
- Para Android nativo, confirme que `android/app/google-services.json` existe e que o `package_name` corresponde ao `applicationId` em `android/app/build.gradle`.
- Se preferir manter outro `applicationId`, baixe o `google-services.json` correto do console Firebase.

2) Publicar web (opcional)
- Gerar build web: `npm run build:web` (ou `expo build:web`).
- O resultado será colocado em `web-build` por padrão (veja `firebase.json`).
- Deploy para Firebase Hosting: `npm run deploy:hosting`.

3) Distribuir APK/AAB (Android)
- Caso use React Native clássico (não Expo managed build): gere um `AAB` ou `APK` via Gradle (`./gradlew bundleRelease`) dentro de `android/`.
- Para Expo-managed: use `expo build:android` (ou `eas build -p android`) — recomendo `eas build` para builds confiáveis.
- Após gerar AAB/APK, distribua via Firebase App Distribution ou público Play Store.

4) Testar em outros dispositivos sem USB
- Use Firebase App Distribution para enviar builds a testadores.
- Ou publique no Play Store (track internal testing) para instalação direta.

Notas importantes
- O `applicationId` do app Android precisa casar com o `package_name` do `google-services.json`.
- Services nativos (ex.: Accessibility) exigem permissões e habilitação manual pelo usuário.
- Tenha cuidado com comandos/shell nativos em builds release — apenas habilite em builds debug.

Se quiser, posso:
- Configurar `firebase.json` mais detalhado para suas rotas.
- Gerar instruções `eas.json` para `eas build` (recomendado).
- Ajudar a testar um deploy de exemplo para o Hosting.
