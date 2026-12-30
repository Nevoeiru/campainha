# Campainha Digital PWA

Campainha digital para condomínios construída com **React + Vite (JavaScript)**, **CSS modular puro**, **Vercel Serverless Functions (`/api`)**, **Web Push (VAPID)** e **Upstash Redis**.

Os visitantes tocam a campainha sem ver nome ou telefone de nenhum morador, e os moradores recebem a notificação direto na barra do celular — inclusive com resposta rápida de volta para a tela da portaria.

## Rotas

- `/imaculadaconceicao` — **Tela Inicial:** escolha entre **Sou morador** e **Não sou morador**.
- `/imaculadaconceicao/visitante` — **Tela do Visitante (portaria):** seleciona bloco, apartamento, mensagem opcional e toca a campainha. Exibe a resposta do morador em tempo real.
- `/imaculadaconceicao/morador` — **Área do Morador:** protegida por senha do prédio (`RESIDENT_ACCESS_CODE`), com guia automático para iPhone (Adicionar à Tela de Início).
- `/imaculadaconceicao/responder` — **Resposta Rápida / Chat:** aberta ao tocar na notificação para responder e conversar em tempo real.
- `/imaculadaconceicao/admin` — **Painel do Síndico:** protegido por `ADMIN_ACCESS_CODE`, permite resetar palavra-passe/aparelhos de um apartamento e imprimir a placa com o QR Code da portaria.
- `/` — redireciona automaticamente para `/imaculadaconceicao`.

## Segurança (repositório público)

- Nenhum segredo ou dado real do prédio fica no Git.
- Validação de senha com `crypto.timingSafeEqual` + limite de tentativas contra força bruta.
- Allowlist de servidores Web Push oficiais em `/api/subscribe` (evita abuso/SSRF).
- Anti-enumeração: `/api/ring` sempre retorna sucesso genérico, mesmo se o apartamento não tiver moradores inscritos.
- Token separado para resposta (`replyToken`): o visitante recebe apenas `ringId` (leitura) e nunca consegue forjar respostas.
- Proteção `Sec-Fetch-Site` nas rotas de escrita e cabeçalhos `CSP`, `HSTS`, `X-Frame-Options: DENY` e `Referrer-Policy: no-referrer` no `vercel.json`.
- **Verificação opcional por localização:** preencha `BUILDING_LAT`, `BUILDING_LNG` e `BUILDING_RADIUS_METERS` nas variáveis de ambiente da Vercel para exigir que quem toca esteja próximo à portaria.
- **Token opcional de QR Code:** preencha `PORTARIA_QR_TOKEN` na Vercel para exigir `?k=SEU_TOKEN` na URL do QR Code impresso.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` (nunca commite `.env.local`) ou configure diretamente no painel da Vercel:

- `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` (também aceita `KV_REST_API_URL` e `KV_REST_API_TOKEN` da integração Upstash na Vercel)
- `VAPID_PUBLIC_KEY`, `VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (gere com `npm run vapid:generate`)
- `RESIDENT_ACCESS_CODE` (senha compartilhada no grupo dos moradores)
- `IP_HASH_SALT` (string aleatória longa para gerar hash dos IPs no rate limit)
- `BUILDING_NAME` e `BUILDING_CONFIG` (opcional: JSON com blocos e apartamentos reais)
- `BUILDING_LAT`, `BUILDING_LNG`, `BUILDING_RADIUS_METERS` (opcional: ativa trava de proximidade)
- `PORTARIA_QR_TOKEN` (opcional: ativa token no link do QR Code)

## Desenvolvimento e testes

```bash
npm install
npm test
npm run build
```

Para gerar novas chaves VAPID:

```bash
npm run vapid:generate
```

Para regerar os ícones PNG da PWA:

```bash
npm run icons:generate
```
