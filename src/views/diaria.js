const { escapar } = require('../util');
const { fleurao, navegacaoDatas } = require('./layout');
const { cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, evangelista, tituloRubroNegro } = require('./ornamentos');

/** Escapa o texto e põe os números de versículo em sobrescrito vermelho. */
function versiculos(texto) {
    return escapar(texto).replace(
        /(^|[\s.,;:!?»”"'(—–-])(\d{1,3}[a-d]?)(?=[A-Za-zÀ-ÿ“"‘«—–&])/g,
        '$1<sup class="vers">$2</sup>'
    );
}

/** Quebra o texto em parágrafos; o primeiro ganha a letra capitular. */
function paragrafos(texto, { capitular = false } = {}) {
    const partes = String(texto || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
    return partes.map((p, i) => {
        let html = versiculos(p);
        if (capitular && i === 0) html = comCapitular(html);
        return `<p>${html}</p>`;
    }).join('');
}

/** Envolve a primeira letra (depois de versículos e aspas) numa capitular iluminada. */
function comCapitular(html) {
    return html.replace(/^((?:<sup class="vers">[^<]*<\/sup>|[\s“"«‘])*)([A-Za-zÀ-ÿ])/, (_, antes, letra) =>
        `${antes.replace(/<sup class="vers">[^<]*<\/sup>/g, '').trim()}<span class="capitular" aria-hidden="true">${letra.toUpperCase()}</span><span class="sr">${letra}</span>`);
}

function cabecalho(latim, nome, referencia) {
    return `<header class="cab-secao">
        <p class="rotulo-latim">${latim}</p>
        <h2>${nome}</h2>
        ${referencia ? `<p class="referencia">${escapar(referencia)}</p>` : ''}
    </header>`;
}

function oracao(latim, nome, texto, { amem = true } = {}) {
    if (!texto) return '';
    return `<section class="bloco oracao">
        ${cabecalho(latim, nome)}
        <div class="texto">${paragrafos(texto, { capitular: true })}</div>
        ${amem ? '<p class="resposta"><span class="r">℟.</span> Amém.</p>' : ''}
    </section>`;
}

function antifona(latim, nome, texto) {
    if (!texto) return '';
    const m = String(texto).match(/^(.*?)\s*(\((?:Cf\.\s*)?[^()]*\d[^()]*\))\s*$/);
    const corpo = m ? m[1] : texto;
    const ref = m ? m[2].replace(/^\(|\)$/g, '') : '';
    return `<section class="bloco antifona">
        ${cabecalho(latim, nome, ref)}
        <p class="texto-antifona"><span class="r">Ant.</span> ${escapar(corpo)}</p>
    </section>`;
}

function leitura(latim, nome, dados, { evangelho = false, conclusao: comConclusao = true, titulo: comTitulo = true } = {}) {
    if (!dados || typeof dados !== 'object' || !dados.texto) return '';
    const titulo = comTitulo && dados.titulo
        ? `<p class="titulo-leitura">${evangelho ? '<span class="sinal-cruz" title="Sinal da cruz">✠</span>' : ''}${escapar(dados.titulo).replace(/✠/g, '<span class="cruz">✠</span>')}</p>`
        : '';
    const conclusao = evangelho
        ? `<p class="resposta"><span class="r">—</span> Palavra da Salvação.<br><span class="r">℟.</span> Glória a vós, Senhor.</p>`
        : `<p class="resposta"><span class="r">—</span> Palavra do Senhor.<br><span class="r">℟.</span> Graças a Deus.</p>`;
    return `<section class="bloco leitura${evangelho ? ' evangelho' : ''}">
        ${evangelho ? evangelista(dados.referencia) : ''}
        ${cabecalho(latim, nome, dados.referencia)}
        ${titulo}
        <div class="texto">${paragrafos(dados.texto, { capitular: true })}</div>
        ${comConclusao ? conclusao : ''}
    </section>`;
}

function salmo(dados) {
    if (!dados || !dados.texto) return '';
    const estrofes = String(dados.texto)
        .split(/\n+|(?=—)/)
        .map((e) => e.replace(/^[—–-]\s*/, '').trim())
        .filter(Boolean);
    const refrao = dados.refrao ? escapar(dados.refrao) : '';
    return `<section class="bloco salmo">
        ${cabecalho('Psalmus responsorius', 'Salmo Responsorial', dados.referencia)}
        ${refrao ? `<p class="refrao"><span class="r">℟.</span> ${refrao}</p>` : ''}
        <div class="estrofes">
            ${estrofes.map((e) => `<p class="estrofe-salmo"><span class="r">—</span> ${versiculos(e)}${refrao ? ` <span class="r refrao-curto">℟.</span>` : ''}</p>`).join('')}
        </div>
    </section>`;
}

function paginaDiaria({ data, liturgia }) {
    const l = liturgia;
    const antifonas = l.antifonas || {};
    return `
        ${cabecalhoCorrente(tempoLatim(l.liturgia), '', data)}
        ${navegacaoDatas('/', data)}
        ${cabeceira('calice', { anjos: true })}
        <header class="abertura">
            <p class="rotulo-latim">Proprium Missæ</p>
            <h1 class="titulo-pagina">${tituloRubroNegro(escapar(l.liturgia || 'Liturgia do dia'))}</h1>
            ${l.cor ? `<p class="cor-liturgica"><span class="amostra" aria-hidden="true"></span>Cor litúrgica: ${escapar(l.cor)}</p>` : ''}
            ${fleurao()}
            <p class="alternar-modo"><a class="botao" href="/missa?data=${escapar(data)}">Exibir liturgia da Missa</a></p>
        </header>

        <div class="corpo-missal">
            ${antifona('Introitus', 'Antífona da Entrada', antifonas.entrada)}
            ${oracao('Collecta', 'Oração do Dia', l.dia)}

            <div class="divisao"><span>Liturgia da Palavra</span></div>

            ${leitura('Lectio prima', 'Primeira Leitura', l.primeiraLeitura)}
            ${salmo(l.salmo)}
            ${leitura('Lectio altera', 'Segunda Leitura', l.segundaLeitura)}
            ${leitura('Evangelium', 'Evangelho', l.evangelho, { evangelho: true })}

            <div class="divisao"><span>Liturgia Eucarística</span></div>

            ${oracao('Super oblata', 'Sobre as Oferendas', l.oferendas)}
            ${antifona('Communio', 'Antífona da Comunhão', antifonas.comunhao)}
            ${oracao('Post communionem', 'Depois da Comunhão', l.comunhao)}
        </div>
        ${vinhetaFinal()}`;
}

module.exports = { paginaDiaria, antifona, cabecalho, oracao, leitura, salmo };
