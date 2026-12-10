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

## Privacidade e segurança
- Os dados são guardados no `localStorage` do navegador. Nada é enviado a servidores.
- Há uma política CSP rígida, o app não usa dependências externas e todo conteúdo digitado é escapado antes de aparecer na tela.
- O PIN opcional é guardado como hash SHA-256 com salt e o app se bloqueia depois de 1 minuto em segundo plano. Ele protege contra olhares curiosos, mas **não criptografa** os dados.
- Para usar o mesmo conjunto de dados no celular e no PC, use **Ajustes → Baixar backup** e **Restaurar backup**.

## Tecnologia
HTML, CSS e JavaScript puros, sem frameworks e sem build, com Service Worker para funcionar offline. Os valores são guardados em centavos (números inteiros) para evitar erros de arredondamento.
