/*
 * Fontes de dados externas.
 *  - Liturgia diária: API pública liturgia.up.railway.app
 *  - Liturgia das Horas: arquivos JSON do Lírio Católico, lidos através do r.jina.ai
 */

const LITURGIA_DIARIA_API = 'https://liturgia.up.railway.app/';
const LIRIO_BASE = 'www.liriocatolico.com.br/liturgia_horas/dados';
const LIRIO_PROXY = 'https://r.jina.ai/http://';
const INVITATORIO_DATA_RESERVA = '2026-09-22';

const TEMPO_LIMITE = 15000;
const VALIDADE_CACHE = 6 * 60 * 60 * 1000;
const cache = new Map();

async function comCache(chave, buscar) {
    const item = cache.get(chave);
    if (item && Date.now() - item.em < VALIDADE_CACHE) return item.valor;
    const valor = await buscar();
    cache.set(chave, { valor, em: Date.now() });
    if (cache.size > 200) cache.delete(cache.keys().next().value);
    return valor;
}

async function buscarTexto(url) {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(TEMPO_LIMITE) });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status} em ${url}`);
    return resposta.text();
}

/* ---------- Liturgia diária ---------- */

function liturgiaDiaria(data) {
    const [ano, mes, dia] = data.split('-').map(Number);
    const url = `${LITURGIA_DIARIA_API}?dia=${dia}&mes=${mes}&ano=${ano}`;
    return comCache(`diaria:${data}`, async () => JSON.parse(await buscarTexto(url)));
}

/* ---------- Liturgia das Horas (Lírio Católico) ---------- */

async function lirioJson(caminho) {
    const bruto = await buscarTexto(`${LIRIO_PROXY}${LIRIO_BASE}/${caminho}`);
    const marcador = 'Markdown Content:';
    const inicio = bruto.indexOf(marcador);
    return JSON.parse(inicio >= 0 ? bruto.slice(inicio + marcador.length).trim() : bruto);
}

function lirioDia(data) {
    const ano = data.slice(0, 4);
    return comCache(`lirio:${data}`, () => lirioJson(`${ano}/${data}.json`));
}

function lirioIndiceInvitatorio() {
    return comCache('lirio:invitatorio', () => lirioJson('invitatorio.json'));
}

function lirioExtras() {
    return comCache('lirio:extras', () => lirioJson('extras.json'));
}

/** Remove scripts, manipuladores de evento e botões do HTML de terceiros. */
function higienizarHtml(html) {
    return String(html || '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
        .replace(/<button[\s\S]*?<\/button>/gi, '')
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/\s(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
}

/**
 * Devolve os dados de uma hora:
 *   { titulo, cor, html, salmos?: [{id, rotulo, html}], salmoAtivo?, extras? }
 */
async function horaDoOficio(data, hora, salmoEscolhido) {
    const dia = await lirioDia(data);
    const horas = Array.isArray(dia.horas) ? dia.horas : [];
    const base = { titulo: dia.titulo || dia.dia_liturgico || '', cor: dia.cor || '' };

    if (hora === 'invitatorio') {
        let horaInv = horas.find((h) => h.slug === 'invitatorio');
        if (!horaInv || !Array.isArray(horaInv.salmos)) {
            const reserva = await lirioDia(INVITATORIO_DATA_RESERVA);
            horaInv = (reserva.horas || []).find((h) => h.slug === 'invitatorio') || horaInv;
        }
        if (!horaInv) throw new Error('Invitatório indisponível');

        const indice = await lirioIndiceInvitatorio().catch(() => ({}));
        const salmos = (horaInv.salmos || [])
            .filter((s) => !s.estrofe)
            .map((s) => ({ id: s.id, rotulo: s.rotulo, html: higienizarHtml(indice[s.texto_id] || '') }))
            .filter((s) => s.html);
        const ativo = salmos.find((s) => s.id === salmoEscolhido) || salmos.find((s) => s.id === '94s') || salmos[0];
        return { ...base, html: ativo ? ativo.html : higienizarHtml(horaInv.html), salmos, salmoAtivo: ativo && ativo.id };
    }

    const selecionada = horas.find((h) => h.slug === hora);
    if (!selecionada || !selecionada.html) throw new Error(`Hora "${hora}" indisponível`);
    const resultado = { ...base, html: higienizarHtml(selecionada.html) };

    if (hora === 'completas') {
        try {
            const extras = await lirioExtras();
            resultado.extras = [
                { id: 'oficio/outros/exameconsciencia.htm', titulo: 'Exame de Consciência', html: higienizarHtml(extras['oficio/outros/exameconsciencia.htm']?.html) },
                { id: 'oficio/outros/atopenitencial.htm', titulo: 'Ato Penitencial', html: higienizarHtml(extras['oficio/outros/atopenitencial.htm']?.html) }
            ].filter((e) => e.html);
        } catch {
            resultado.extras = [];
        }
    }
    return resultado;
}

/** Endereço público da hora no Lírio Católico (para quando a leitura falhar). */
function urlLirio(data, hora) {
    return `https://www.liriocatolico.com.br/liturgia_horas/?data=${data}&hora=${hora}`;
}

module.exports = { liturgiaDiaria, horaDoOficio, urlLirio };
