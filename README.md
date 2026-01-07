Dashboard Financeiro Premium
Sistema completo de gestão financeira pessoal com design minimalista e recursos avançados.

Sobre
Aplicação web progressiva (PWA) para controle financeiro pessoal e familiar. Funciona offline, com dados salvos localmente no navegador (LocalStorage).

Recursos
Dashboard
KPIs visuais (Receitas, Despesas, Saldo, Investimentos)

Fluxo de caixa preditivo de 12 meses

Gráfico de evolução mensal

Seletor de período

Transações
Cadastro de receitas e despesas

Categorização automática

Transações recorrentes (diária, semanal, mensal, anual)

Calendário de pagamentos

Notificações de vencimento

Filtros por categoria, status e tipo

Gestão
Controle de cartões de crédito

Acompanhamento de investimentos

Metas financeiras com progresso visual

Gestão de dívidas e parcelamentos

Controle familiar de despesas

Exportação
PDF (relatório completo)

Excel/CSV (dados tabulares)

WhatsApp (resumo formatado)

Email (via EmailJS)

Backup JSON

Extras
Chatbot financeiro integrado

Sistema de notificações do navegador

Funciona 100% offline

Instalável como app (PWA)

Tecnologias
HTML5, CSS3, JavaScript (ES6+)

Chart.js (gráficos)

jsPDF (geração de PDF)

Font Awesome (ícones)

Service Worker (PWA)

LocalStorage (persistência)

Instalação
Local
# Clone o repositório
git clone https://github.com/seu-usuario/dashboard-financeiro.git

# Abra index.html no navegador
# Ou use um servidor local:
python -m http.server 8000
Deploy no Vercel
npm i -g vercel
vercel --prod
Ou conecte o repositório diretamente no painel do Vercel.

Estrutura
├── index.html          # Interface principal
├── app.js              # Lógica da aplicação
├── manifest.json       # Configuração PWA
├── sw.js              # Service Worker
└── README.md          # Este arquivo
Uso
Abra a aplicação no navegador

Adicione transações pelo botão "➕ Nova Transação"

Configure cartões, metas e investimentos

Ative notificações para lembretes

Exporte relatórios quando necessário

Configuração Opcional
EmailJS (envio de emails)
Crie conta em emailjs.com

Configure suas credenciais em app.js:

emailjs.send('SEU_SERVICE_ID', 'SEU_TEMPLATE_ID', params, 'SUA_PUBLIC_KEY');
Licença
MIT
