# Harmoniza Lab 🧪

Laboratório para testar e ajustar a **qualidade da harmonização facial gerada por IA** — a fase 1 do produto.
Objetivo desta fase: enviar uma foto e gerar um "depois" realista e desejável, iterando no prompt até ficar bom.
Ainda **não** há login, captura de lead nem multi-clínica — isso vem depois que o resultado estiver afiado.

## Stack

- Next.js 15 + React 19 (App Router, TypeScript)
- Google Gemini 2.5 Flash Image (edição de foto preservando identidade)

## Como rodar

1. Crie uma chave gratuita do Gemini em https://aistudio.google.com/apikey
2. Cole a chave no arquivo `.env.local`:
   ```
   GEMINI_API_KEY=sua_chave_aqui
   GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
   ```
   > Se sua conta não tiver acesso ao modelo GA, troque para `gemini-2.5-flash-image-preview`.
3. Instale e rode:
   ```bash
   npm install
   npm run dev
   ```
4. Abra http://localhost:3000, envie uma foto de rosto (frente, boa luz) e clique em **Gerar harmonização**.

## Onde ajustar a qualidade

- **Prompt base:** [src/lib/prompts.ts](src/lib/prompts.ts) — o "cérebro" do resultado. A tela também deixa editar o prompt ao vivo.
- **Intensidade:** sutil / moderada / marcante (some ao prompt como instrução).
- **Modelo:** variável `GEMINI_IMAGE_MODEL` no `.env.local`.

## Estrutura

```
src/
  app/
    page.tsx              # tela: upload + antes/depois + editor de prompt
    layout.tsx
    globals.css
    api/harmonizar/route.ts  # chama o Gemini 2.5 Flash Image
  lib/
    prompts.ts            # prompt base de harmonização
```

## Próximos passos (depois de validar a qualidade)

- Análise prévia do rosto (vision) gerando um "plano de harmonização" antes de renderizar — resultados mais consistentes.
- Persistência das fotos (Supabase Storage) e formulário de captura de lead.
- Painel multi-clínica + assinatura (modelo B2B).
- Disclaimer de "simulação ilustrativa / resultados não garantidos" (importante por ser estética/saúde).
```
