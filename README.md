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
| **Lembretes** | Aviso das contas que vencem nos próximos dias (prazo configurável). Lembrete pelo WhatsApp com a mensagem pronta para o número cadastrado, exportação para o calendário (.ics) com alarmes e notificações no aparelho |
| **Informais** | Me devem / eu devo: empréstimos, fiado e divisão de contas com amigos e família. Aceita pagamentos parciais, mostra atrasos e tem cobrança pelo WhatsApp |
| **Histórico** | Contas pagas e recebimentos de cada mês, com data de pagamento e botão de desfazer, e registro de atividades com data e hora |
| **Maiores gastos** | Ranking por mês, por 3 meses ou por ano, com a participação de cada gasto no total |
| **Ajustes** | Tema claro ou escuro, ocultar valores, bloqueio por PIN, categorias personalizadas, backup e restauração (JSON) e dados de exemplo |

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

## Sobre os lembretes pelo WhatsApp
O Dinheirado não tem servidor, então não envia mensagens sozinho. O botão do WhatsApp abre a conversa com o seu número já cadastrado e a mensagem pronta, e você só toca em enviar. Para receber alertas automáticos com o app fechado, use **Exportar para calendário**: cada conta vira um evento com alarme no Google Agenda, no calendário do iPhone ou no Outlook.

## Privacidade e segurança
- Os dados são guardados no `localStorage` do navegador. Nada é enviado a servidores.
- Há uma política CSP rígida, o app não usa dependências externas e todo conteúdo digitado é escapado antes de aparecer na tela.
- O PIN opcional é guardado como hash SHA-256 com salt e o app se bloqueia depois de 1 minuto em segundo plano. Ele protege contra olhares curiosos, mas **não criptografa** os dados.
- Para usar o mesmo conjunto de dados no celular e no PC, use **Ajustes → Baixar backup** e **Restaurar backup**.

## Tecnologia
HTML, CSS e JavaScript puros, sem frameworks e sem build, com Service Worker para funcionar offline. Os valores são guardados em centavos (números inteiros) para evitar erros de arredondamento.
