const { escapar, deslocarData, dataPorExtenso, hoje } = require('../util');

const SECOES = [
    { id: 'diaria', rotulo: 'Liturgia Diária', latim: 'Missale', href: '/' },
    { id: 'horas', rotulo: 'Liturgia das Horas', latim: 'Breviarium', href: '/liturgia' }
];

/** Filete ornamental (— ◆ ✠ ◆ —) usado como separador. */
function fleurao(classe = '') {
    return `<div class="fleurao ${classe}" aria-hidden="true">
        <svg viewBox="0 0 240 16" width="240" height="16">
            <line x1="0" y1="8" x2="96" y2="8"/><line x1="144" y1="8" x2="240" y2="8"/>
            <path d="M104 8l4-4 4 4-4 4z M128 8l4-4 4 4-4 4z"/>
            <path class="cruz" d="M117 2h6v4h4v4h-4v4h-6v-4h-4v-4h4z"/>
        </svg>
    </div>`;
}

/** Barra de navegação entre datas: ‹ dia anterior · data por extenso · dia seguinte › */
function navegacaoDatas(caminho, data, extras = {}) {
    const consulta = (d) => {
        const p = new URLSearchParams({ ...extras, data: d });
        return `${caminho}?${p.toString()}`;
    };
    const anterior = deslocarData(data, -1);
    const seguinte = deslocarData(data, 1);
    const ehHoje = data === hoje();
    return `
    <nav class="datas" aria-label="Escolher data">
        <a class="datas-seta" href="${escapar(consulta(anterior))}" rel="prev" data-tecla="ArrowLeft" title="Dia anterior">‹<span class="sr"> Dia anterior</span></a>
        <form class="datas-centro" method="get" action="${escapar(caminho)}">
            ${Object.entries(extras).map(([k, v]) => `<input type="hidden" name="${escapar(k)}" value="${escapar(v)}">`).join('')}
            <label class="datas-extenso" for="campo-data">${escapar(dataPorExtenso(data))}</label>
            <span class="datas-acoes">
                <input id="campo-data" class="datas-campo" type="date" name="data" value="${escapar(data)}" data-auto-envio>
                ${ehHoje ? '' : `<a class="datas-hoje" href="${escapar(caminho)}${extras.hora ? `?hora=${escapar(extras.hora)}` : ''}">voltar a hoje</a>`}
                <noscript><button type="submit">Ir</button></noscript>
            </span>
        </form>
        <a class="datas-seta" href="${escapar(consulta(seguinte))}" rel="next" data-tecla="ArrowRight" title="Dia seguinte">›<span class="sr"> Dia seguinte</span></a>
    </nav>`;
}

function layout({ titulo, secao, cor = 'verde', conteudo, descricao = '' }) {
    const abas = SECOES.map((s) => `
        <a class="aba ${s.id === secao ? 'ativa' : ''}" href="${s.href}"${s.id === secao ? ' aria-current="page"' : ''}>
            <span class="aba-latim">${s.latim}</span>
            <span class="aba-nome">${s.rotulo}</span>
        </a>`).join('<span class="aba-sep" aria-hidden="true">✠</span>');

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapar(titulo)} · Breviário</title>
    <meta name="description" content="${escapar(descricao || 'Liturgia diária e Liturgia das Horas')}">
    <meta name="theme-color" content="#f3ead8">
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23a3201b' d='M13 2h6v10h10v6H19v12h-6V18H3v-6h10z'/%3E%3C/svg%3E">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=IM+Fell+DW+Pica:ital@0;1&family=IM+Fell+French+Canon&family=Libre+Caslon+Text:wght@700&family=UnifrakturCook:wght@700&family=UnifrakturMaguntia&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/static/missal.css">
    <script src="/static/missal.js" defer></script>
</head>
<body data-cor="${escapar(cor)}">
    <div class="fitas" aria-hidden="true"><span class="fita fita-cor"></span><span class="fita fita-rubra"></span><span class="fita fita-ouro"></span></div>
    <header class="frontispicio">
        <a class="marca" href="/">
            <span class="marca-cruz" aria-hidden="true">✠</span>
            <span class="marca-nome">Breviário</span>
            <span class="marca-cruz" aria-hidden="true">✠</span>
        </a>
        <nav class="abas" aria-label="Seções">${abas}</nav>
    </header>
    <main class="folha">
        <div class="moldura">
            ${conteudo}
        </div>
    </main>
    <footer class="colofao">
        ${fleurao('pequeno')}
        <p>Textos litúrgicos: tradução oficial da CNBB. Liturgia das Horas via <a href="https://www.liriocatolico.com.br/liturgia_horas/" rel="noopener">Lírio Católico</a>. Vitral dos evangelistas: acervo público.</p>
        <div class="tamanho" role="group" aria-label="Tamanho do texto">
            <button type="button" data-tamanho="-1" aria-label="Diminuir texto">A−</button>
            <button type="button" data-tamanho="1" aria-label="Aumentar texto">A+</button>
        </div>
    </footer>
</body>
</html>`;
}

function paginaErro({ titulo, secao, mensagem, linkExterno, rotuloLink, navegacao = '' }) {
    return layout({
        titulo,
        secao,
        conteudo: `
            ${navegacao}
            <section class="aviso">
                <p class="rotulo-latim">Nota bene</p>
                <h1 class="titulo-pagina">${escapar(titulo)}</h1>
                ${fleurao()}
                <p>${escapar(mensagem)}</p>
                ${linkExterno ? `<p><a class="botao" href="${escapar(linkExterno)}" rel="noopener">${escapar(rotuloLink)}</a></p>` : ''}
            </section>`
    });
}

module.exports = { layout, fleurao, navegacaoDatas, paginaErro };
