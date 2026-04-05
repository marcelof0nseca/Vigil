const app = require('./app');
const env = require('./config/env');
const { testConnection } = require('./config/database');

async function bootstrap() {
  try {
    await testConnection();

    app.listen(env.port, () => {
      console.log(`Servidor Vigil API rodando na porta ${env.port}`);
    });
  } catch (error) {
    console.error('Falha ao iniciar a API:', error.message);
    process.exitCode = 1;
  }
}

bootstrap();
