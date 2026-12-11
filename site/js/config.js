/* Configuração do site do Dinheirado — edite só este arquivo.
 *
 * LISTA DE ESPERA (escolha UMA opção):
 *
 * A) Google Forms (grátis, respostas vão para uma planilha do Google):
 *    1. Crie um formulário com 6 perguntas de "Resposta curta":
 *       Nome, E-mail, WhatsApp, Quanto pagaria, Recurso, Origem.
 *    2. Menu ⋮ → "Gerar link pré-preenchido". Preencha EXATAMENTE:
 *       nome, email, whatsapp, preco, recurso, origem  (um em cada pergunta)
 *    3. Clique em "Gerar link", copie e cole abaixo em googleFormPrefill.
 *
 * B) Formspree (ou outro serviço que aceite POST JSON e responda com CORS):
 *    cole a URL do formulário em endpoint, ex.: 'https://formspree.io/f/abcdwxyz'
 *    (se usar outro domínio, inclua-o no connect-src da CSP de lista.html).
 */
window.DINHEIRADO_CONFIG = {
  siteUrl: 'https://nafftv.github.io/dinheirado/site/',
  waitlist: {
    googleFormPrefill: '',
    endpoint: '',
  },
  price: {
    monthly: 'R$ 9,90/mês',
    yearly: 'ou R$ 89,00 por ano',
    founder: 'Quem estiver na lista recebe o convite primeiro e uma condição de lançamento.',
  },
};
