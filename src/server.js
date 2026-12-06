require('dotenv').config();
const app = require('./app');

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`API de atendimento COTI disponível em http://localhost:${port}`);
  console.log(`Swagger disponível em http://localhost:${port}/docs`);
});
