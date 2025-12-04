const admin = require('firebase-admin');

// Inicializar Firebase Admin (se ainda não foi inicializado)
// Initialize Firebase Admin only if all required service account env vars are present.
const hasFirebaseCredentials = !!(
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_PRIVATE_KEY &&
  process.env.FIREBASE_CLIENT_EMAIL
);

if (hasFirebaseCredentials && !admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      }),
    });
    console.log('Firebase Admin inicializado');
  } catch (error) {
    console.error('Erro ao inicializar Firebase Admin:', error);
  }
} else if (!hasFirebaseCredentials) {
  console.warn('Firebase Admin não configurado - pulando inicialização (dev mode)');
}

// Middleware de autenticação
const authenticateToken = async (req, res, next) => {
  try {
    // Aceitar token via header ou query string (útil para SSE)
    const authHeader = req.headers['authorization'];
    const tokenFromHeader = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    const tokenFromQuery = req.query.token;
    const token = tokenFromHeader || tokenFromQuery;

    if (!token) {
      // If Firebase is not configured (development), skip authentication
      if (process.env.NODE_ENV !== 'production' || !hasFirebaseCredentials) {
        req.user = { uid: 'dev' };
        return next();
      }
      return res.status(401).json({ error: 'Token de autenticação não fornecido' });
    }

    // Verificar token no Firebase
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Erro na autenticação:', error);
    // If Firebase admin isn't configured, allow requests in development
    if (process.env.NODE_ENV !== 'production') {
      req.user = { uid: 'dev' };
      return next();
    }
    res.status(403).json({ error: 'Token inválido ou expirado' });
  }
};

module.exports = { authenticateToken };

