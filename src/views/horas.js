const { escapar, dataPorExtenso } = require('../util');
const { fleurao, navegacaoDatas } = require('./layout');
const { cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim } = require('./ornamentos');

const HORAS = [
    { slug: 'invitatorio', nome: 'Invitatório', latim: 'Invitatorium', simbolo: 'ihs' },
    { slug: 'laudes', nome: 'Laudes', latim: 'Ad Laudes', simbolo: 'sol' },
    { slug: 'vesperas', nome: 'Vésperas', latim: 'Ad Vesperas', simbolo: 'cirio' },
    { slug: 'completas', nome: 'Completas', latim: 'Ad Completorium', simbolo: 'lua' }
];

function seletorHoras(data, ativa) {
    return `<nav class="horas" aria-label="Horas do Ofício">
        ${HORAS.map((h) => `
            <a class="hora ${h.slug === ativa ? 'ativa' : ''}" href="/liturgia?data=${data}&amp;hora=${h.slug}"${h.slug === ativa ? ' aria-current="page"' : ''}>
                <span class="hora-latim">${h.latim}</span>
                <span class="hora-nome">${h.nome}</span>
            </a>`).join('')}
    </nav>`;
}

function seletorSalmo(data, salmos, ativo) {
    if (!salmos || salmos.length < 2) return '';
    return `<form class="escolha-salmo" method="get" action="/liturgia">
        <input type="hidden" name="data" value="${escapar(data)}">
        <input type="hidden" name="hora" value="invitatorio">
        <label for="salmo">Salmo invitatório</label>
        <select id="salmo" name="salmo" data-auto-envio>
            ${salmos.map((s) => `<option value="${escapar(s.id)}"${s.id === ativo ? ' selected' : ''}>${escapar(s.rotulo)}</option>`).join('')}
        </select>
        <noscript><button type="submit">Trocar</button></noscript>
    </form>`;
}

function atalhosAnexos(anexos, apenas) {
    const lista = anexos.filter((a) => apenas.includes(a.titulo));
    if (!lista.length) return '';
    return `<p class="atalhos">${lista.map((a) =>
        `<a class="lh-extra atalho" href="#anexo-${a.indice}" data-anexo="${a.indice}">${escapar(a.titulo)}</a>`).join('<span aria-hidden="true"> ✠ </span>')}</p>`;
}

function apendice(anexos) {
    if (!anexos.length) return '';
    return `<section class="apendice" aria-labelledby="apendice-titulo">
        ${fleurao()}
        <p class="rotulo-latim">Appendix</p>
        <h2 id="apendice-titulo">Textos complementares</h2>
        ${anexos.map((a) => `
            <details class="anexo" id="anexo-${a.indice}">
                <summary>${escapar(a.titulo)}</summary>
                <div class="oficio anexo-corpo">${a.html}</div>
            </details>`).join('')}
    </section>
    <dialog class="janela" id="janela-anexo" aria-labelledby="janela-titulo">
        <div class="janela-moldura">
            <header class="janela-topo">
                <h2 id="janela-titulo"></h2>
                <button type="button" class="janela-fechar" data-fechar aria-label="Fechar">×</button>
            </header>
            <div class="janela-corpo oficio" id="janela-corpo"></div>
        </div>
    </dialog>`;
}

function paginaHoras({ data, hora, oficio }) {
    const info = HORAS.find((h) => h.slug === hora);
    const dia = oficio.dia || {};
    const detalhes = [dia.tempo, dia.dia_liturgico].filter(Boolean).map(escapar).join(' · ');
    const celebracao = [dia.celebracao, dia.memoria_facultativa].filter(Boolean).map(escapar).join(' · ');

    return `
        ${cabecalhoCorrente(`<span class="corrente-extra">Liturgia Horarum · </span>${tempoLatim(dia.tempo || dia.titulo)}`, '', data)}
        ${navegacaoDatas('/liturgia', data, { hora })}
        ${seletorHoras(data, hora)}
        ${cabeceira(info.simbolo)}
        <header class="abertura">
            <p class="rotulo-latim">${info.latim}</p>
            <h1 class="titulo-pagina">${info.nome}</h1>
            <p class="subtitulo">${escapar(dia.titulo || dataPorExtenso(data))}</p>
            ${celebracao ? `<p class="celebracao">${celebracao}</p>` : ''}
            ${detalhes ? `<p class="detalhes">${detalhes}</p>` : ''}
            ${dia.cor ? `<p class="cor-liturgica"><span class="amostra" aria-hidden="true"></span>Cor litúrgica: ${escapar(dia.cor)}</p>` : ''}
            ${fleurao()}
        </header>
        ${hora === 'invitatorio' ? seletorSalmo(data, oficio.salmos, oficio.salmoAtivo) : ''}
        ${hora === 'completas' ? atalhosAnexos(oficio.anexos, ['Exame de Consciência', 'Ato Penitencial']) : ''}
        <article class="oficio oficio-${hora}">
            ${oficio.html}
        </article>
        ${apendice(oficio.anexos)}
        ${vinhetaFinal()}`;
}

module.exports = { paginaHoras, HORAS };
