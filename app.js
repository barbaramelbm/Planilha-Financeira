// ========================================
// ORGANIZA A GRANA - Dashboard Financeiro Premium
// ========================================

// Estado global
let state = {
    transactions: [],
    cartoes: [],
    metas: [],
    investimentos: [],
    currentMonth: '2026-01',
    currentFilter: 'todos',
    currentSection: 'dashboard'
};

// ========================================
// INICIALIZAÇÃO
// ========================================
window.addEventListener('DOMContentLoaded', function() {
    console.log('✅ App iniciado!');
    loadData();
    initApp();
});

function initApp() {
    // Define mês atual
    const now = new Date();
    const currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    state.currentMonth = currentMonth;
    document.getElementById('monthSelector').value = currentMonth;

    // Renderiza dashboard inicial
    renderDashboard();
    renderChart();

    console.log('✅ App pronto para uso!');
}

// ========================================
// NAVEGAÇÃO
// ========================================
function navigateTo(sectionId) {
    console.log('Navegando para:', sectionId);

    // Remove active de todos os links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Adiciona active no link clicado
    event.target.closest('.nav-link').classList.add('active');

    // Esconde todas as seções
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Mostra a seção selecionada
    document.getElementById(sectionId).classList.add('active');

    // Atualiza título
    const titles = {
        'dashboard': 'Dashboard',
        'organizacao': 'Organização',
        'lancamentos': 'Lançamentos',
        'fluxo': 'Fluxo de Caixa',
        'cartoes': 'Cartões',
        'investimentos': 'Investimentos',
        'metas': 'Metas',
        'recorrentes': 'Recorrentes',
        'relatorios': 'Relatórios',
        'familia': 'Família',
        'configuracoes': 'Configurações'
    };

    document.getElementById('page-title').textContent = titles[sectionId] || 'Dashboard';
    state.currentSection = sectionId;

    // Renderiza a seção
    renderSection(sectionId);
}

// ========================================
// MUDANÇA DE MÊS
// ========================================
function changeMonth() {
    const selector = document.getElementById('monthSelector');
    state.currentMonth = selector.value;
    console.log('Mês alterado para:', state.currentMonth);

    renderDashboard();
    renderSection(state.currentSection);
    showToast('Mês alterado com sucesso!');
}

// ========================================
// RENDERIZAÇÃO DE SEÇÕES
// ========================================
function renderSection(sectionId) {
    switch(sectionId) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'organizacao':
            renderOrganizacao();
            break;
        case 'lancamentos':
            renderLancamentos();
            break;
        case 'fluxo':
            renderFluxo();
            break;
        case 'cartoes':
            renderCartoes();
            break;
        case 'investimentos':
            renderInvestimentos();
            break;
        case 'metas':
            renderMetas();
            break;
        case 'recorrentes':
            renderRecorrentes();
            break;
    }
}

// ========================================
// DASHBOARD
// ========================================
function renderDashboard() {
    const filtered = getFilteredTransactions();

    const receitas = filtered
        .filter(t => t.tipo === 'receita')
        .reduce((sum, t) => sum + parseFloat(t.valor), 0);

    const despesas = filtered
        .filter(t => t.tipo === 'despesa')
        .reduce((sum, t) => sum + parseFloat(t.valor), 0);

    const saldo = receitas - despesas;

    const investimentos = state.investimentos
        .reduce((sum, i) => sum + parseFloat(i.valor || 0), 0);

    document.getElementById('kpi-receitas').textContent = formatCurrency(receitas);
    document.getElementById('kpi-despesas').textContent = formatCurrency(despesas);
    document.getElementById('kpi-saldo').textContent = formatCurrency(saldo);
    document.getElementById('kpi-investimentos').textContent = formatCurrency(investimentos);

    renderChart();
}

// ========================================
// ORGANIZAÇÃO
// ========================================
function renderOrganizacao() {
    const tbody = document.getElementById('organizacao-tbody');
    let filtered = getFilteredTransactions();

    // Aplica filtro adicional
    if (state.currentFilter !== 'todos') {
        filtered = filtered.filter(t => {
            switch(state.currentFilter) {
                case 'fixos': return t.origem === 'Fixa';
                case 'variaveis': return t.origem === 'Variável';
                case 'essencial': return t.prioridade === 'Essencial';
                case 'nao-essencial': return t.prioridade === 'Não Essencial';
                case 'pago': return t.status === 'Pago';
                case 'pendente': return t.status === 'Pendente';
                case 'atrasado': return t.status === 'Atrasado';
                default: return true;
            }
        });
    }

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">Nenhuma transação encontrada</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(t => `
        <tr>
            <td>${formatDate(t.data)}</td>
            <td>${t.descricao}</td>
            <td>${t.categoria}</td>
            <td><span class="badge badge-${t.origem === 'Fixa' ? 'success' : 'warning'}">${t.origem}</span></td>
            <td><span class="badge badge-${getStatusBadge(t.status)}">${t.status}</span></td>
            <td><span class="badge badge-${t.prioridade === 'Essencial' ? 'danger' : 'success'}">${t.prioridade}</span></td>
            <td>${formatCurrency(t.valor)}</td>
        </tr>
    `).join('');
}

function applyFilter(filter) {
    state.currentFilter = filter;

    // Atualiza botões
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderOrganizacao();
}

// ========================================
// LANÇAMENTOS
// ========================================
function renderLancamentos() {
    const tbody = document.getElementById('lancamentos-tbody');
    const filtered = getFilteredTransactions();

    const receitas = filtered.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + parseFloat(t.valor), 0);
    const despesas = filtered.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + parseFloat(t.valor), 0);
    const fixos = filtered.filter(t => t.origem === 'Fixa').reduce((sum, t) => sum + parseFloat(t.valor), 0);
    const variaveis = filtered.filter(t => t.origem === 'Variável').reduce((sum, t) => sum + parseFloat(t.valor), 0);

    document.getElementById('lanc-receitas').textContent = formatCurrency(receitas);
    document.getElementById('lanc-despesas').textContent = formatCurrency(despesas);
    document.getElementById('lanc-fixos').textContent = formatCurrency(fixos);
    document.getElementById('lanc-variaveis').textContent = formatCurrency(variaveis);

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">Nenhuma transação cadastrada</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(t => `
        <tr>
            <td>${formatDate(t.data)}</td>
            <td><span class="badge badge-${t.tipo === 'receita' ? 'success' : 'danger'}">${t.tipo}</span></td>
            <td>${t.descricao}</td>
            <td>${t.categoria}</td>
            <td><span class="badge badge-${getStatusBadge(t.status)}">${t.status}</span></td>
            <td>${formatCurrency(t.valor)}</td>
            <td>
                <button onclick="deleteTransaction('${t.id}')" style="background: none; border: none; color: var(--danger); cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ========================================
// FLUXO DE CAIXA
// ========================================
function renderFluxo() {
    const tbody = document.getElementById('fluxo-tbody');
    const filtered = getFilteredTransactions();

    // Agrupa por dia
    const dailyFlow = {};

    filtered.forEach(t => {
        const day = t.data.split('-')[2];
        if (!dailyFlow[day]) {
            dailyFlow[day] = { entradas: 0, saidas: 0 };
        }

        if (t.tipo === 'receita') {
            dailyFlow[day].entradas += parseFloat(t.valor);
        } else {
            dailyFlow[day].saidas += parseFloat(t.valor);
        }
    });

    let saldoAcumulado = 0;
    const rows = Object.keys(dailyFlow).sort().map(day => {
        const { entradas, saidas } = dailyFlow[day];
        saldoAcumulado += entradas - saidas;

        return `
            <tr>
                <td>Dia ${day}</td>
                <td style="color: var(--success);">${formatCurrency(entradas)}</td>
                <td style="color: var(--danger);">${formatCurrency(saidas)}</td>
                <td style="color: ${saldoAcumulado >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">
                    ${formatCurrency(saldoAcumulado)}
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = rows.length > 0 ? rows.join('') : '<tr><td colspan="4" style="text-align: center; padding: 40px;">Nenhuma movimentação no mês</td></tr>';
}

// ========================================
// CARTÕES
// ========================================
function renderCartoes() {
    const container = document.getElementById('cartoes-list');

    if (state.cartoes.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-light);">Nenhum cartão cadastrado</p>';
        return;
    }

    container.innerHTML = state.cartoes.map(c => {
        const utilizado = parseFloat(c.utilizado || 0);
        const limite = parseFloat(c.limite);
        const disponivel = limite - utilizado;
        const percentual = (utilizado / limite * 100).toFixed(1);

        return `
            <div class="kpi-card" style="margin-bottom: 15px;">
                <h4 style="margin-bottom: 15px;">${c.nome}</h4>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <div>
                        <div style="font-size: 12px; color: var(--text-light);">Limite</div>
                        <div style="font-weight: 600;">${formatCurrency(limite)}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-light);">Utilizado</div>
                        <div style="font-weight: 600; color: var(--danger);">${formatCurrency(utilizado)}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-light);">Disponível</div>
                        <div style="font-weight: 600; color: var(--success);">${formatCurrency(disponivel)}</div>
                    </div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentual}%; background: ${percentual > 80 ? 'var(--danger)' : 'var(--primary)'}"></div>
                </div>
                <div style="text-align: center; margin-top: 8px; font-size: 12px; color: var(--text-light);">
                    ${percentual}% utilizado
                </div>
            </div>
        `;
    }).join('');
}

// ========================================
// INVESTIMENTOS
// ========================================
function renderInvestimentos() {
    const container = document.getElementById('investimentos-list');

    const totalInvestido = state.investimentos.reduce((sum, i) => sum + parseFloat(i.valor || 0), 0);
    const totalRendimento = state.investimentos.reduce((sum, i) => sum + parseFloat(i.rendimento || 0), 0);
    const rentabilidade = totalInvestido > 0 ? ((totalRendimento / totalInvestido) * 100).toFixed(2) : 0;

    document.getElementById('inv-total').textContent = formatCurrency(totalInvestido);
    document.getElementById('inv-rendimento').textContent = formatCurrency(totalRendimento);
    document.getElementById('inv-rentabilidade').textContent = rentabilidade + '%';

    if (state.investimentos.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-light);">Nenhum investimento cadastrado</p>';
        return;
    }

    container.innerHTML = state.investimentos.map(i => `
        <div class="kpi-card" style="margin-bottom: 15px;">
            <h4>${i.nome}</h4>
            <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                <div>
                    <div style="font-size: 12px; color: var(--text-light);">Investido</div>
                    <div style="font-weight: 600;">${formatCurrency(i.valor)}</div>
                </div>
                <div>
                    <div style="font-size: 12px; color: var(--text-light);">Rendimento</div>
                    <div style="font-weight: 600; color: var(--success);">${formatCurrency(i.rendimento || 0)}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// METAS
// ========================================
function renderMetas() {
    const container = document.getElementById('metas-list');

    if (state.metas.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-light);">Nenhuma meta cadastrada</p>';
        return;
    }

    container.innerHTML = state.metas.map(m => {
        const percentual = (parseFloat(m.atual) / parseFloat(m.valor) * 100).toFixed(1);

        return `
            <div class="kpi-card" style="margin-bottom: 15px;">
                <h4>${m.nome}</h4>
                <div style="display: flex; justify-content: space-between; margin: 10px 0;">
                    <div>
                        <div style="font-size: 12px; color: var(--text-light);">Atual</div>
                        <div style="font-weight: 600;">${formatCurrency(m.atual)}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; color: var(--text-light);">Meta</div>
                        <div style="font-weight: 600;">${formatCurrency(m.valor)}</div>
                    </div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(percentual, 100)}%"></div>
                </div>
                <div style="text-align: center; margin-top: 8px; font-size: 12px; color: var(--text-light);">
                    ${percentual}% concluído
                </div>
            </div>
        `;
    }).join('');
}

// ========================================
// RECORRENTES
// ========================================
function renderRecorrentes() {
    const container = document.getElementById('recorrentes-list');
    const recorrentes = state.transactions.filter(t => t.recorrencia && t.recorrencia !== 'Única');

    if (recorrentes.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: var(--text-light);">Nenhuma transação recorrente cadastrada</p>';
        return;
    }

    container.innerHTML = recorrentes.map(t => `
        <div class="kpi-card" style="margin-bottom: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4>${t.descricao}</h4>
                    <div style="font-size: 12px; color: var(--text-light); margin-top: 5px;">
                        ${t.categoria} • ${t.recorrencia}
                    </div>
                </div>
                <div style="font-size: 20px; font-weight: 700; color: ${t.tipo === 'receita' ? 'var(--success)' : 'var(--danger)'};">
                    ${formatCurrency(t.valor)}
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// GRÁFICO
// ========================================
let chartInstance = null;

function renderChart() {
    const ctx = document.getElementById('evolutionChart');
    if (!ctx) return;

    // Destrói gráfico anterior
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Dados dos últimos 6 meses
    const months = [];
    const receitas = [];
    const despesas = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');

        months.push(date.toLocaleDateString('pt-BR', { month: 'short' }));

        const monthTransactions = state.transactions.filter(t => t.data.startsWith(monthKey));

        receitas.push(monthTransactions.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + parseFloat(t.valor), 0));
        despesas.push(monthTransactions.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + parseFloat(t.valor), 0));
    }

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Receitas',
                    data: receitas,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Despesas',
                    data: despesas,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'R$ ' + value.toLocaleString('pt-BR');
                        }
                    }
                }
            }
        }
    });
}

// ========================================
// TRANSAÇÕES
// ========================================
function saveTransaction(event) {
    event.preventDefault();

    const transaction = {
        id: Date.now().toString(),
        tipo: document.getElementById('tipo').value,
        data: document.getElementById('data').value,
        valor: document.getElementById('valor').value,
        descricao: document.getElementById('descricao').value,
        categoria: document.getElementById('categoria').value,
        origem: document.getElementById('origem').value,
        status: document.getElementById('status').value,
        pessoa: document.getElementById('pessoa').value,
        prioridade: document.getElementById('prioridade').value,
        recorrencia: document.getElementById('recorrencia').value
    };

    state.transactions.push(transaction);
    saveData();

    closeModal('transactionModal');
    document.getElementById('transactionForm').reset();

    renderDashboard();
    renderSection(state.currentSection);

    showToast('✅ Transação salva com sucesso!');

    console.log('Transação salva:', transaction);
}

function deleteTransaction(id) {
    if (confirm('Deseja realmente excluir esta transação?')) {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveData();
        renderDashboard();
        renderSection(state.currentSection);
        showToast('Transação excluída!');
    }
}

// ========================================
// CARTÕES
// ========================================
function saveCartao(event) {
    event.preventDefault();

    const cartao = {
        id: Date.now().toString(),
        nome: document.getElementById('cartao-nome').value,
        limite: document.getElementById('cartao-limite').value,
        utilizado: 0
    };

    state.cartoes.push(cartao);
    saveData();

    closeModal('cartaoModal');
    document.getElementById('cartaoForm').reset();

    renderCartoes();
    showToast('✅ Cartão adicionado com sucesso!');
}

// ========================================
// METAS
// ========================================
function saveMeta(event) {
    event.preventDefault();

    const meta = {
        id: Date.now().toString(),
        nome: document.getElementById('meta-nome').value,
        valor: document.getElementById('meta-valor').value,
        atual: document.getElementById('meta-atual').value
    };

    state.metas.push(meta);
    saveData();

    closeModal('metaModal');
    document.getElementById('metaForm').reset();

    renderMetas();
    showToast('✅ Meta criada com sucesso!');
}

// ========================================
// EXPORTAÇÕES
// ========================================
function exportarPDF() {
    showToast('📄 Funcionalidade de exportação PDF em desenvolvimento');
}

function exportarExcel() {
    const filtered = getFilteredTransactions();

    if (filtered.length === 0) {
        showToast('⚠️ Nenhuma transação para exportar');
        return;
    }

    let csv = 'Data,Tipo,Descrição,Categoria,Valor,Status\n';

    filtered.forEach(t => {
        csv += `${t.data},${t.tipo},${t.descricao},${t.categoria},${t.valor},${t.status}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transacoes_' + state.currentMonth + '.csv';
    a.click();

    showToast('✅ Excel exportado com sucesso!');
}

function compartilharWhatsApp() {
    const filtered = getFilteredTransactions();
    const receitas = filtered.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + parseFloat(t.valor), 0);
    const despesas = filtered.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + parseFloat(t.valor), 0);
    const saldo = receitas - despesas;

    const message = '📊 *Resumo Financeiro - ' + state.currentMonth + '*\n\n' +
                   '💰 Receitas: ' + formatCurrency(receitas) + '\n' +
                   '💸 Despesas: ' + formatCurrency(despesas) + '\n' +
                   '📈 Saldo: ' + formatCurrency(saldo);

    const url = 'https://wa.me/?text=' + encodeURIComponent(message);
    window.open(url, '_blank');
}

function enviarEmail(event) {
    event.preventDefault();
    showToast('📧 Funcionalidade de email em desenvolvimento');
    closeModal('emailModal');
}

// ========================================
// MODAIS
// ========================================
function openModal(modalId) {
    console.log('Abrindo modal:', modalId);
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    console.log('Fechando modal:', modalId);
    document.getElementById(modalId).classList.remove('active');
}

// ========================================
// UTILITÁRIOS
// ========================================
function getFilteredTransactions() {
    return state.transactions.filter(t => t.data.startsWith(state.currentMonth));
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

function formatDate(dateString) {
    const parts = dateString.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function getStatusBadge(status) {
    const badges = {
        'Pago': 'success',
        'Recebido': 'success',
        'Pendente': 'warning',
        'Atrasado': 'danger'
    };
    return badges[status] || 'warning';
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(function() {
        toast.classList.remove('show');
    }, 3000);
}

// ========================================
// PERSISTÊNCIA
// ========================================
function saveData() {
    localStorage.setItem('organizaGrana', JSON.stringify(state));
    console.log('💾 Dados salvos!');
}

function loadData() {
    const saved = localStorage.getItem('organizaGrana');
    if (saved) {
        state = JSON.parse(saved);
        console.log('📂 Dados carregados!');
    }
}

// ========================================
// SERVICE WORKER (PWA)
// ========================================
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(function() { console.log('✅ PWA ativo'); })
        .catch(function(err) { console.log('❌ Erro no SW:', err); });
}

console.log('🚀 Organiza a Grana carregado!');