# Divulgação do Dinheirado

Peças prontas nesta pasta:

| Pasta | Conteúdo | Formato |
|---|---|---|
| `posts/` | 8 imagens de feed (o post 02 é um carrossel 02a → 02b → 02c) | 1080×1350 PNG |
| `stories/` | 2 stories | 1080×1920 PNG |
| `videos/` | 3 Reels + capa (`-capa.jpg`) de cada um | 1080×1920 MP4, 30 fps, sem áudio |

Os vídeos saem sem trilha. Na hora de postar, escolha uma música em alta no próprio Instagram: as faixas do app são liberadas para uso, e arquivos externos podem ser bloqueados por direitos autorais.

## Links com rastreio (UTM)

Use sempre um link com `utm_source` e `utm_campaign`. A página da lista grava essa origem junto com cada inscrição, e assim você sabe qual post trouxe mais gente.

- Link da bio: `https://nafftv.github.io/dinheirado/site/?utm_source=instagram&utm_campaign=bio`
- Stories com adesivo de link (lista): `https://nafftv.github.io/dinheirado/site/lista.html?utm_source=instagram&utm_campaign=story-pro`
- Stories (app grátis): `https://nafftv.github.io/dinheirado/site/?utm_source=instagram&utm_campaign=story-sobrar`
- Para outros canais, troque `utm_source` por `whatsapp`, `tiktok`, `youtube` etc.

Dica: um encurtador ou página de links na bio deixa a URL mais limpa, mas mantenha os parâmetros UTM no destino.

## Plano de 2 semanas

| Dia | Peça | Objetivo |
|---|---|---|
| 1 | Reels `01-quanto-vai-sobrar` + story `s1` | Apresentar o app |
| 2 | Post `01-quanto-vai-sobrar` | Fixar no perfil |
| 4 | Carrossel `02a/02b/02c-parcelas` | Dor do parcelamento |
| 5 | Reels `02-parcelas-do-cartao` | Alcance |
| 7 | Post `03-a-vista-ou-parcelado` | Salvamentos |
| 9 | Post `04-zero-bytes` | Confiança e privacidade |
| 10 | Post `05-quem-te-deve` | Compartilhamentos |
| 12 | Reels `03-lista-pro` + story `s2` | Lista de espera |
| 13 | Post `06-lista-pro` | Fixar no perfil |

Depois de 2 semanas, compare na planilha de respostas: total de inscritos, faixa de preço mais escolhida, recurso mais pedido e origem de cada um.

## Legendas

### Reels 01 — Quanto vai sobrar
Quanto vai sobrar no mês que vem? 🤔
O Dinheirado soma salário, contas fixas, parcelas do cartão e compras agendadas e mostra o seu saldo antes de o mês começar.
✅ Grátis, no celular e no PC
✅ Sem cadastro: seus dados ficam só no seu aparelho
Link na bio 👆

`#financaspessoais #organizacaofinanceira #controlefinanceiro #educacaofinanceira #planejamentofinanceiro #dinheiro #economizar`

### Post 01 — Quanto vai sobrar
Seu janeiro, antes de ele chegar. 🧾
Saldo no início, salário, aluguel, parcelas e o que já está agendado, num cupom só. Assim você descobre hoje se vai sobrar ou faltar.
Use grátis: link na bio.

`#financaspessoais #controlefinanceiro #orcamentopessoal #organizacaofinanceira`

### Carrossel 02 — Parcelas
12x sem juros. E depois? 💳
Arrasta para o lado e veja como 4 compras pequenas viram uma fatura de R$ 1.320.
No Dinheirado, cada parcela cai na fatura certa, de acordo com o fechamento do cartão. Você vê quanto vem em cada mês e quando cada parcela termina.
Salva este post para lembrar antes da próxima compra parcelada. 📌

`#cartaodecredito #parcelamento #fatura #dividas #financaspessoais #educacaofinanceira`

### Reels 02 — Parcelas do cartão
A fatura de março já está cheia e você nem passou o cartão ainda. 😬
Coloque suas parcelas no Dinheirado e veja quanto vem em cada fatura, mês a mês. Grátis, link na bio.

`#cartaodecredito #parcelamento #fatura #controlefinanceiro #dinheiro`

### Post 03 — À vista ou parcelado
À vista com desconto ou parcelado sem juros? 🤷
O Dinheirado compara as duas opções, mostra o impacto nas próximas faturas e sugere o melhor mês para comprar.
Comenta aqui o que você está planejando comprar. 👇

`#compras #planejamentofinanceiro #economizar #financaspessoais`

### Post 04 — Zero bytes
0 bytes. Foi o que a gente recebeu dos seus dados financeiros. 🔒
O Dinheirado funciona sem cadastro e guarda tudo só no seu aparelho. Você pode proteger com PIN e criptografia.

`#privacidade #seguranca #financaspessoais #app`

### Post 05 — Quem te deve
Emprestou e esqueceu? 🫠
Anote no Dinheirado quem te deve e quanto você deve. Ele aceita pagamento em partes, mostra o que está atrasado e prepara a cobrança gentil pelo WhatsApp.
Marca aquele amigo. 😅

`#dividas #emprestimo #financaspessoais #organizacao`

### Reels 03 / Post 06 / Story s2 — Lista do Pro
Lança no celular, confere no PC. 💻📱
Estamos preparando o Dinheirado Pro: sincronização criptografada, lembretes automáticos no WhatsApp, backup na nuvem e conexão com o banco.
Entre na lista de espera e receba o convite primeiro, com condição de lançamento. Link na bio.

`#dinheiradopro #financaspessoais #app #controlefinanceiro`

## Ativar a lista de espera

A página `site/lista.html` só aceita inscrições depois que você configurar um destino em `site/js/config.js`. Enquanto isso, ela mostra o aviso "A lista ainda não está recebendo inscrições".

### Opção A — Google Forms (grátis, respostas numa planilha)
1. Em forms.google.com, crie um formulário com 6 perguntas de **resposta curta**, nesta ordem: Nome, E-mail, WhatsApp, Preço, Recurso, Origem. Não marque nenhuma como obrigatória: a página já valida os campos.
2. No menu ⋮, escolha **Gerar link pré-preenchido** e preencha as respostas exatamente com: `nome`, `email`, `whatsapp`, `preco`, `recurso`, `origem`.
3. Clique em **Gerar link**, depois em **Copiar link**.
4. Cole o link em `googleFormPrefill` no arquivo `site/js/config.js`, faça commit e aguarde cerca de 1 minuto para o GitHub Pages atualizar.
5. As respostas aparecem na aba **Respostas** do formulário. Em **Vincular ao Planilhas**, elas também vão para uma planilha.

### Opção B — Formspree ou outro serviço
Cole a URL do formulário (ex.: `https://formspree.io/f/xxxx`) em `endpoint`. A página envia um JSON com `nome`, `email`, `whatsapp`, `preco`, `recurso` e `origem`.

### Preço exibido
Edite `price` em `site/js/config.js`. Os valores iniciais são exemplos: R$ 9,90/mês ou R$ 89,00/ano.

## Regerar as peças

Na raiz do repositório, inicie um servidor local:

```bash
python3 -m http.server 8765
```

Em outro terminal, rode o gerador de imagens (precisa de Node e Playwright):

```bash
node marketing/src/gerar-posts.js
```

E o gerador de vídeos (precisa também de ffmpeg; aceita `v1`, `v2` ou `v3` para gerar só um):

```bash
node marketing/src/gerar-videos.js
```

Os textos ficam em `marketing/src/posts.html`, `reels.html` e `og.html`.
