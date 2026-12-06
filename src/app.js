const express = require('express');
const OpenAI = require('openai');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { SYSTEM_PROMPT } = require('./prompt');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '16kb' }));

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Atendimento IA - COTI Informática',
    version: '1.0.0',
    description: 'API de atendimento a alunos e interessados nos cursos da COTI.'
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  paths: {
    '/health': {
      get: {
        summary: 'Verifica se a API está ativa',
        tags: ['Status'],
        responses: { '200': { description: 'API ativa' } }
      }
    },
    '/api/atendimento': {
      post: {
        summary: 'Envia uma pergunta ao assistente virtual da COTI',
        tags: ['Atendimento'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nomeAluno', 'pergunta'],
                properties: {
                  nomeAluno: { type: 'string', maxLength: 100, example: 'Ana' },
                  pergunta: {
                    type: 'string',
                    maxLength: 2000,
                    example: 'Quais cursos de programação vocês oferecem?'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Resposta gerada pela IA' },
          '400': { description: 'Nome ou pergunta inválidos' },
          '502': { description: 'Falha ao obter resposta do serviço de IA' },
          '503': { description: 'Chave da OpenAI não configurada' }
        }
      }
    }
  }
};

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/atendimento', async (req, res) => {
  const { nomeAluno, pergunta } = req.body || {};
  if (
    typeof nomeAluno !== 'string' ||
    !nomeAluno.trim() ||
    nomeAluno.trim().length > 100 ||
    typeof pergunta !== 'string' ||
    !pergunta.trim() ||
    pergunta.trim().length > 2000
  ) {
    return res.status(400).json({
      erro: 'Informe nomeAluno (até 100 caracteres) e pergunta (até 2000 caracteres).'
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      erro: 'Serviço de IA indisponível: configure OPENAI_API_KEY no arquivo .env.'
    });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-6-luna',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Nome do aluno: ${nomeAluno.trim()}\nPergunta: ${pergunta.trim()}`
        }
      ]
    });

    const resposta = completion.choices[0]?.message?.content?.trim();
    if (!resposta) {
      console.error('A API da OpenAI retornou uma resposta vazia.');
      return res.status(502).json({ erro: 'Não foi possível gerar uma resposta agora.' });
    }

    return res.json({ nomeAluno: nomeAluno.trim(), resposta });
  } catch (error) {
    console.error('Falha ao consultar a API da OpenAI:', error.message);
    return res.status(502).json({
      erro: 'Não foi possível consultar o serviço de IA. Verifique a chave, o modelo configurado e tente novamente.'
    });
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ erro: 'O corpo da requisição deve ser um JSON válido.' });
  }
  console.error('Erro inesperado na API:', error.message);
  return res.status(500).json({ erro: 'Ocorreu um erro interno.' });
});

module.exports = app;
