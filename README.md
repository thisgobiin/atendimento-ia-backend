# Atendimento IA - COTI Informática

API Node.js para responder perguntas de alunos e pessoas interessadas nos cursos da COTI usando a OpenAI.

## Requisitos

- Node.js 18 ou superior
- Uma chave válida da API da OpenAI

## Configuração

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env` e configure suas variáveis:

   ```env
   PORT=3000
   OPENAI_API_KEY=sua_chave_nova
   OPENAI_MODEL=gpt-6-luna
   ```

   Não compartilhe nem versione o arquivo `.env`. Se uma chave foi exposta, revogue-a e gere outra no painel da OpenAI antes de usar.

3. Inicie o servidor:

   ```bash
   npm start
   ```

   Em desenvolvimento, use `npm run dev`.

## Swagger

Com o servidor ativo, acesse [http://localhost:3000/docs](http://localhost:3000/docs) para explorar e testar a API.

## Endpoints

- `GET /health` — verifica se a API está ativa.
- `POST /api/atendimento` — recebe o nome do aluno e a pergunta.

Exemplo de requisição:

```json
{
  "nomeAluno": "Ana",
  "pergunta": "Quais cursos de programação vocês oferecem?"
}
```

Exemplo de resposta:

```json
{
  "nomeAluno": "Ana",
  "resposta": "A COTI oferece cursos de Full Stack com Java e C#/.NET, Angular e Python, entre outras opções."
}
```

O nome e a pergunta são validados, e a chave da OpenAI permanece no servidor. Se a chave não estiver configurada, o endpoint retorna `503`; falhas na comunicação com a OpenAI retornam `502`.

## CORS

A API permite requisições de qualquer origem (`Access-Control-Allow-Origin: *`) e não habilita credenciais CORS. Restrinja as origens antes de usar autenticação baseada em cookies ou outros dados sensíveis do navegador.

## Deploy no AWS Elastic Beanstalk

O workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) faz o build do pacote e o deploy no Elastic Beanstalk ao receber push na branch `main`; também pode ser iniciado manualmente em **Actions > Deploy to AWS Elastic Beanstalk > Run workflow**.

O workflow usa os secrets `AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY` do GitHub e publica no aplicativo `api-atendimento-backend`, ambiente `Api-atendimento-backend-env`, região `us-east-2`. Configure `OPENAI_API_KEY` nas propriedades de ambiente do Elastic Beanstalk; o `.env` local não é incluído no pacote. O ambiente deve usar uma plataforma Node.js compatível com Node 18 ou superior.
