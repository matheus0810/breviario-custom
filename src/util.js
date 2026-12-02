const FUSO = 'America/Sao_Paulo';

const DIAS_SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function escapar(texto) {
    return String(texto ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** Data de hoje (YYYY-MM-DD) no fuso de Brasília. */
function hoje() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

/** Aceita YYYY-MM-DD válido; caso contrário devolve hoje. */
function normalizarData(valor) {
    const texto = String(valor || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return hoje();
    const [a, m, d] = texto.split('-').map(Number);
    const data = new Date(Date.UTC(a, m - 1, d));
    if (data.getUTCFullYear() !== a || data.getUTCMonth() !== m - 1 || data.getUTCDate() !== d) return hoje();
    return texto;
}

function deslocarData(iso, dias) {
    const [a, m, d] = iso.split('-').map(Number);
    const data = new Date(Date.UTC(a, m - 1, d + dias));
    return data.toISOString().slice(0, 10);
}

function dataPorExtenso(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    const semana = DIAS_SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
    return `${semana}, ${d} de ${MESES[m - 1]} de ${a}`;
}

/** Converte o nome da cor litúrgica em um token de cor do CSS. */
function corLiturgica(nome) {
    const n = String(nome || '').toLowerCase();
    if (n.includes('roxo') || n.includes('violeta')) return 'roxo';
    if (n.includes('rosa') || n.includes('róseo')) return 'rosa';
    if (n.includes('vermelh')) return 'vermelho';
    if (n.includes('branc') || n.includes('dourad')) return 'branco';
    if (n.includes('pret')) return 'preto';
    if (n.includes('verde')) return 'verde';
    return 'verde';
}

module.exports = { escapar, hoje, normalizarData, deslocarData, dataPorExtenso, corLiturgica };
