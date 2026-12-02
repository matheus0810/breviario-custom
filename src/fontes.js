/*
 * Fontes de dados externas.
 *  - Liturgia diária: API pública liturgia.up.railway.app
 *  - Liturgia das Horas: arquivos JSON do Lírio Católico
 *    (lidos diretamente; se falhar, através do proxy r.jina.ai)
 */

const LITURGIA_DIARIA_API = 'https://liturgia.up.railway.app/';
const LIRIO_BASE = 'www.liriocatolico.com.br/liturgia_horas/dados';
const LIRIO_PROXY = 'https://r.jina.ai/http://';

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
    try {
        return JSON.parse(await buscarTexto(`https://${LIRIO_BASE}/${caminho}`));
    } catch {
        const bruto = await buscarTexto(`${LIRIO_PROXY}${LIRIO_BASE}/${caminho}`);
        const marcador = 'Markdown Content:';
        const inicio = bruto.indexOf(marcador);
        return JSON.parse(inicio >= 0 ? bruto.slice(inicio + marcador.length).trim() : bruto);
    }
}

const lirioDia = (data) => comCache(`lirio:${data}`, () => lirioJson(`${data.slice(0, 4)}/${data}.json`));
const lirioInvitatorio = () => comCache('lirio:invitatorio', () => lirioJson('invitatorio.json'));
const lirioExtras = () => comCache('lirio:extras', () => lirioJson('extras.json'));

/** Remove scripts, manipuladores de evento e elementos indesejados do HTML de terceiros. */
function higienizarHtml(html) {
    return String(html || '')
        .replace(/<(script|style|iframe|object|embed|button|form)[\s\S]*?<\/\1>/gi, '')
        .replace(/<(script|style|iframe|object|embed|link|meta)[^>]*>/gi, '')
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/\s(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
}

/** Retira o título repetido que abre o texto de algumas horas ("Laudes", "COMPLETAS"…). */
function retirarTituloInicial(html) {
    return html
        .replace(/^\s*<div>\s*<div class="estrofe">\s*[^<]{2,40}\s*<\/div>/i, '<div>')
        .replace(/^\s*<div>\s*<p>\s*<b>[^<]{2,40}<br>\s*<\/b>\s*(<br>\s*)?/i, '<div><p>');
}

/** Destaca em vermelho os sinais de mediação (*, †) e tira a quebra de linha após os títulos. */
function ornarSalmodia(html) {
    return html
        .replace(/<sup>([\s\S]*?)<\/sup>/gi, (trecho, interno) =>
            interno.replace(/<[^>]+>/g, '').trim().length > 4 ? `<span class="nota">${interno}</span>` : trecho)
        .replace(/(<span class="rubrica titulo">[\s\S]*?<\/span>)\s*<br\s*\/?>/gi, '$1')
        .replace(/>([^<]*)</g, (_, texto) => '>' + texto
            .replace(/\*/g, '<span class="sinal">*</span>')
            .replace(/†/g, '<span class="sinal">†</span>') + '<');
}

const CANTICOS = { laudes: 'Benedictus', vesperas: 'Magnificat', completas: 'Nunc dimittis' };
const SINAL_CRUZ = '<span class="sinal-cruz" title="Sinal da cruz">✠</span>';

/**
 * Ornamentos litúrgicos no texto da hora:
 *  - ✠ na margem onde se faz o sinal da cruz;
 *  - capitular no início do hino;
 *  - cartela dourada na abertura do cântico evangélico e fecho após o Glória.
 */
function ornarOficio(html, slug) {
    let saida = html
        .replace(/(<b class="rubrica versiculo">℣\.<\/b>\s*)(Vinde, ó Deus|Abri os meus lábios)/g, `${SINAL_CRUZ}$1$2`)
        .replace(/(<span class="rubrica titulo">\s*Hino[^<]*<\/span>)((?:\s|<br\s*\/?>|<\/?b>)*)([A-ZÁÉÍÓÚÂÊÔÃÕÀÇ])/,
            '$1$2<span class="capitular-hino" aria-hidden="true">$3</span><span class="sr">$3</span>');

    const latim = CANTICOS[slug];
    if (!latim) return saida;
    const abertura = /<span class="rubrica(?: titulo)?">\s*Cântico evangélico(?:\s*\([^)]*\))?/i;
    const m = saida.match(abertura);
    if (!m) return saida;
    saida = saida.replace(abertura,
        `<span class="cantico-cartela">${SINAL_CRUZ}<span class="cantico-latim">${latim}</span><span class="cantico-nome">Cântico evangélico</span>`);
    // fecho: depois do primeiro "Amém" que segue o Glória do cântico
    const inicio = saida.indexOf('cantico-cartela');
    const gloria = saida.slice(inicio).search(/Glória ao Pai e ao Filho/);
    if (gloria >= 0) {
        const aPartir = inicio + gloria;
        const amem = saida.slice(aPartir).search(/Amém\.?/);
        if (amem >= 0) {
            const fim = aPartir + amem + saida.slice(aPartir + amem).match(/Amém\.?/)[0].length;
            saida = `${saida.slice(0, fim)}<span class="cantico-fecho" aria-hidden="true"></span>${saida.slice(fim)}`;
        }
    }
    return saida;
}

/** Dá rótulo aos links de anexos vazios e descobre quais anexos a hora cita. */
function prepararAnexos(html) {
    const anexos = [];
    // ids que já têm um link com texto: os links vazios repetidos são descartados
    const comTexto = new Set();
    html.replace(/<a class="lh-extra"([^>]*)>([\s\S]*?)<\/a>/gi, (_, atributos, interno) => {
        const id = (atributos.match(/data-url="([^"]+)"/) || [])[1];
        if (id && interno.replace(/<[^>]+>/g, '').trim()) comTexto.add(id);
    });
    const saida = html.replace(/<a class="lh-extra"([^>]*)>([\s\S]*?)<\/a>/gi, (_, atributos, interno) => {
        const id = (atributos.match(/data-url="([^"]+)"/) || [])[1];
        let titulo = (atributos.match(/data-titulo="([^"]+)"/) || [])[1] || 'Texto complementar';
        if (/nuncdimittis/i.test(id || '')) titulo = 'Nunc dimittis em latim';
        if (!id) return interno;
        const vazio = !interno.replace(/<[^>]+>/g, '').trim();
        if (vazio && comTexto.has(id)) return '';
        let indice = anexos.findIndex((a) => a.id === id);
        if (indice < 0) indice = anexos.push({ id, titulo }) - 1;
        const texto = interno.replace(/<[^>]+>/g, '').trim() ? interno : `<span class="rubrica">${titulo}</span>`;
        return `<a class="lh-extra" href="#anexo-${indice}" data-anexo="${indice}">${texto}</a>`;
    });
    return { html: saida, anexos };
}

/**
 * Devolve os dados de uma hora:
 *   { dia, nome, html, anexos: [{indice, titulo, html}], salmos?, salmoAtivo? }
 * No Invitatório, `salmoEscolhido` seleciona o salmo (94, 23, 66 ou 99).
 */
async function horaDoOficio(data, slug, salmoEscolhido) {
    const dia = await lirioDia(data);
    const horas = Array.isArray(dia.horas) ? dia.horas : [];
    const hora = horas.find((h) => h.slug === slug);
    if (!hora || !hora.html) throw new Error(`Hora "${slug}" indisponível em ${data}`);

    let bruto = hora.html;
    let salmos;
    let salmoAtivo;
    if (slug === 'invitatorio' && Array.isArray(hora.salmos) && hora.salmos.length) {
        const indice = await lirioInvitatorio().catch(() => ({}));
        salmos = hora.salmos
            .filter((s) => !s.estrofe && indice[s.texto_id])
            .map((s) => ({ id: s.id, rotulo: s.rotulo, texto_id: s.texto_id }));
        const ativo = salmos.find((s) => s.id === salmoEscolhido) || salmos.find((s) => s.id === '94s') || salmos[0];
        if (ativo) {
            bruto = indice[ativo.texto_id];
            salmoAtivo = ativo.id;
        }
    }

    const preparado = prepararAnexos(ornarOficio(ornarSalmodia(retirarTituloInicial(higienizarHtml(bruto))), slug));
    let anexos = [];
    if (preparado.anexos.length) {
        const extras = await lirioExtras().catch(() => ({}));
        anexos = preparado.anexos.map((a, indice) => {
            const item = extras[a.id];
            const conteudo = typeof item === 'string' ? item : item && item.html;
            return { indice, titulo: a.titulo, html: conteudo ? ornarSalmodia(higienizarHtml(conteudo)) : '' };
        }).filter((a) => a.html);
    }

    return { dia, nome: hora.nome, html: preparado.html, anexos, salmos, salmoAtivo };
}

/** Endereço público da hora no Lírio Católico (para quando a leitura falhar). */
function urlLirio(data, hora) {
    return `https://www.liriocatolico.com.br/liturgia_horas/?data=${data}&hora=${hora}`;
}

module.exports = { liturgiaDiaria, horaDoOficio, urlLirio };
