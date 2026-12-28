# 💸 Dinheirado

Plataforma de **organização financeira pessoal** para celular e computador. É um app web instalável (PWA): funciona offline e não precisa de cadastro nem de servidor. Seus dados ficam só no seu aparelho.

## Funcionalidades

| Área | O que faz |
|---|---|
| **Início** | Saldo disponível, dinheiro guardado, faturas a pagar, patrimônio líquido, resumo do mês e do próximo mês, próximos vencimentos e projeção do saldo |
| **Lançamentos** | Receitas, despesas e transferências (pagas ou agendadas), com busca e filtros por tipo, conta/cartão e categoria |
| **Cartões de crédito** | Vários cartões, com limite total, usado e disponível. Faturas por mês com status (aberta, fechada, paga ou vencida), pagamento total ou parcial, compras parceladas (até 72x), estornos e assinaturas no cartão |
| **Parcelas** | Cada parcela cai na fatura certa conforme o dia de fechamento. Mostra a parcela atual (ex.: 3/10), quanto falta e quando termina |
| **Planejamento → Próximo mês** | Faturas que vencem, parcelas de cada cartão, contas fixas, receitas previstas, saldo previsto e as parcelas que terminam no mês |
| **Planejamento → Compras futuras** | Lista de desejos com prioridade e data. Calcula quanto guardar por mês, simula o parcelamento no cartão (impacto nas faturas e no limite) e diz se a compra cabe no orçamento. Ao comprar, o lançamento é criado automaticamente |
| **Planejamento → Projeção** | Saldo previsto mês a mês para os próximos 12 meses, com aviso se ficar negativo |
| **Guardado** | Cofrinhos com meta e prazo (mostra quanto guardar por mês), depósitos e retiradas ligados às contas, e contas de poupança e investimentos |
| **Fixas e parcelas** | Contas fixas (aluguel, internet), parcelamentos e financiamentos por boleto ou débito, receitas fixas e assinaturas. Permite pagar, pular um mês ou encerrar |
| **Orçamentos** | Limite mensal por categoria, com alerta ao chegar a 85% e ao estourar |
| **Relatórios** | Gastos por categoria (gráfico de rosca), receitas x despesas dos últimos 6 meses, maiores gastos, taxa de economia e exportação em CSV |
| **Datas de compra e de pagamento** | Cada lançamento tem a data da compra e a data de pagamento (vencimento). Compras no cartão mostram em que dia são pagas, pelo vencimento da fatura |
| **Confirmação de pagamentos** | Toda baixa pede confirmação, com as opções *Confirmar* ou *Não confirmar*. Qualquer pagamento pode ser desfeito |
| **Agendamento de contas** | Contas a pagar com vencimento ficam pendentes até a confirmação e aparecem em vencimentos, projeção e lembretes |
| **Vencimentos e pagas** | No Início, abas "A vencer" e "Pagas" (últimos 30 dias, com a data do pagamento). Cada conta pode ser ligada à receita que a paga (recebida ou prevista, como o salário): o app mostra quanto da receita já está comprometido e quanto sobra. Também dá para escolher a receita ao confirmar o pagamento, e ela aparece no histórico |
| **Organizar pagamentos** | Tela com todas as contas do mês em ordem de prioridade. Arraste pela alça para reordenar, toque no ✓ ou deslize para a direita para pagar (o saldo atual gira e a conta some da lista), deslize para a esquerda para tirar da lista do mês. Mostra quanto fica depois de cada conta, tem modo "Por dia" com carrossel de datas, permite mudar o dia de pagamento e desfazer |
| **Capturar gastos** | Cole os avisos do banco (notificação, SMS, e-mail ou comprovante do Pix), vários de uma vez, ou compartilhe direto do app do banco (Android, com o app instalado). O Dinheirado reconhece valor, data, Pix/cartão/débito, final do cartão, parcelas e o nome da loja ou pessoa, sugere a categoria, aprende em qual conta/cartão lançar e avisa o que já foi lançado. Tudo é lido no próprio aparelho |
| **Extrato em arquivo** | Abra ou compartilhe o extrato do banco em **PDF**, **OFX** ou **CSV**. O app lê a tabela do PDF (Itaú, Bradesco, Caixa, Santander, Inter, BB…, inclusive PDF com senha), entende Pix com cartão de crédito, cofrinho, pagamento de fatura, Pix devolvido, transferências entre suas contas e parcelas da fatura (criando a compra parcelada completa), sugere categorias e não duplica o que já está no app. Deixa o saldo da conta igual ao do banco (saldo final do extrato, conferido com a soma dos lançamentos) e completa faturas pagas com "compras não detalhadas" até o extrato do cartão chegar. Leitura feita no aparelho com pdf.js (carregado só quando necessário) |
| **Atualização automática** | O app procura versão nova ao abrir, ao voltar para ele e a cada 30 min, e se atualiza sozinho quando você sai dele, sempre depois de salvar e nunca com uma janela aberta. Também dá para atualizar na hora pelo aviso ou em Ajustes → Procurar atualização |
| **Lembretes** | Aviso das contas que vencem nos próximos dias (prazo configurável). Lembrete pelo WhatsApp com a mensagem pronta para o número cadastrado, exportação para o calendário (.ics) com alarmes e notificações no aparelho |
| **Informais** | Me devem / eu devo: empréstimos, fiado e divisão de contas com amigos e família. Aceita pagamentos parciais, mostra atrasos e tem cobrança pelo WhatsApp |
| **Histórico** | Contas pagas e recebimentos de cada mês, com data de pagamento e botão de desfazer, e registro de atividades com data e hora |
| **Maiores gastos** | Ranking por mês, por 3 meses ou por ano, com a participação de cada gasto no total |
| **Ajustes** | Tema claro ou escuro, ocultar valores, bloqueio por PIN, categorias personalizadas, backup e restauração (JSON) e dados de exemplo |
| **Ajustar saldo** | Informe o saldo real do banco e a diferença vira um *ajuste de saldo*, que não entra como receita nem despesa |
| **Saldo do mês** | Em Lançamentos: saldo no início → receitas → despesas e faturas → balanço → saldo no fim (real nos meses passados, previsto nos demais) |
| **Importar extrato** | Arquivos OFX e CSV do banco, com prévia, sugestão de categoria, detecção de duplicados e opção de inverter sinais |
| **Juros na projeção** | Taxas de cheque especial e de rotativo do cartão: a projeção estima os juros de saldo negativo e de fatura vencida |
| **Criptografia** | Com PIN ativo, dados e anexos são criptografados com AES-256-GCM e chave PBKDF2 (250 mil iterações) derivada do PIN |
| **Anexos** | Fotos (comprimidas) e PDFs de comprovantes e notas fiscais em lançamentos e compras no cartão |
| **Antecipar parcelas** | Traz as últimas parcelas para a fatura escolhida, com desconto opcional, e pode ser desfeita |
| **Meta de economia** | Meta mensal (valor fixo ou % da renda), progresso, histórico de 6 meses e sequência de meses cumpridos |
| **Compras planejadas** | Status (juntando, pronta, agendada, comprada), histórico de preço, comparação à vista × parcelado (com desconto e juros), melhor mês para comprar e previsão pelo ritmo de economia |
| **Compras agendadas** | Data e forma de pagamento definidas; entram na projeção, no próximo mês, nos vencimentos, nos lembretes e no calendário. No dia, o app pergunta se deve confirmar, reagendar ou cancelar a compra |

## Como usar

**Online:** abra o link do GitHub Pages do repositório.

**Instalar como app:**
- **Android/Chrome:** menu ⋮ → *Instalar app*
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*
- **PC (Chrome/Edge):** ícone de instalar na barra de endereço

**Rodar localmente:**
```bash
python3 -m http.server 8080
# acesse http://localhost:8080
```

## Site e divulgação
- **Site de apresentação:** [`site/`](site/) (https://nafftv.github.io/dinheirado/site/)
- **Página de vendas e lista de espera do Pro:** [`site/lista.html`](site/lista.html). Para ativar o recebimento de inscrições, configure `site/js/config.js`.
- **Posts, stories e Reels narrados para o Instagram, e a série "A Bia e o Dinheirado" para o TikTok:** [`marketing/`](marketing/). As legendas, o plano de postagem e o passo a passo da lista de espera estão em [`marketing/legendas.md`](marketing/legendas.md).

## Sobre os lembretes pelo WhatsApp
O Dinheirado não tem servidor, então não envia mensagens sozinho. O botão do WhatsApp abre a conversa com o seu número já cadastrado e a mensagem pronta, e você só toca em enviar. Para receber alertas automáticos com o app fechado, use **Exportar para calendário**: cada conta vira um evento com alarme no Google Agenda, no calendário do iPhone ou no Outlook.

## Privacidade e segurança
- Os dados são guardados no `localStorage` do navegador. Nada é enviado a servidores.
- Há uma política CSP rígida, o app não usa dependências externas e todo conteúdo digitado é escapado antes de aparecer na tela.
- Com o PIN (ou senha) ativo, os dados ficam **criptografados** (AES-256-GCM, chave PBKDF2-SHA-256 com 250 mil iterações) e o app se bloqueia depois de 1 minuto em segundo plano. **Não é possível recuperar o PIN**: se você esquecer, só restaurando um backup.
- Os anexos ficam no IndexedDB do aparelho, também criptografados quando há PIN. **Eles não entram no backup JSON**, e o arquivo de backup não é criptografado.
- Para usar o mesmo conjunto de dados no celular e no PC, use **Ajustes → Baixar backup** e **Restaurar backup**.

## Tecnologia
HTML, CSS e JavaScript puros, sem frameworks e sem build, com Service Worker para funcionar offline. Os valores são guardados em centavos (números inteiros) para evitar erros de arredondamento.
