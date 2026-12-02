/*
 * Ornamentos em SVG à maneira dos livros litúrgicos impressos:
 * gravura de cabeceira com medalhão, vinhetas finais e símbolos.
 * Cores vêm do CSS (currentColor e classes), para acompanhar o tema.
 */

/* Ramagem: haste ondulada com folhas e flores de quatro pétalas. */
function ramagem() {
    const folhas = [];
    const flores = [];
    // pontos ao longo da haste (x, y, ângulo da folha)
    const pontos = [
        [34, 46, -40], [58, 70, 40], [86, 48, -35], [112, 72, 35],
        [140, 48, -40], [166, 70, 40], [194, 50, -30], [218, 68, 30]
    ];
    pontos.forEach(([x, y, a], i) => {
        folhas.push(`<path class="folha" d="M0 0c6-6 16-6 22 0c-6 6-16 6-22 0z" transform="translate(${x} ${y}) rotate(${a})"/>`);
        if (i % 2 === 1) {
            flores.push(`<g class="flor" transform="translate(${x + 10} ${y > 60 ? 90 : 30})">
                <circle r="4.2" cx="0" cy="-4.4"/><circle r="4.2" cx="4.4" cy="0"/><circle r="4.2" cx="0" cy="4.4"/><circle r="4.2" cx="-4.4" cy="0"/>
                <circle class="miolo" r="2.4"/></g>`);
        }
    });
    return `
        <path class="haste" d="M14 60c14-26 30-26 44 0s30 26 44 0 30-26 44 0 30 26 44 0 30-26 44 0"/>
        <path class="gavinha" d="M58 60c4-20 18-28 28-24M146 60c4-20 18-28 28-24M102 60c4 20 18 28 28 24M190 60c4 20 18 28 28 24"/>
        ${folhas.join('')}
        ${flores.join('')}`;
}

const SIMBOLOS = {
    /* Cálice com a hóstia radiante — Liturgia Diária */
    calice: `
        <g class="raios">${Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            const r1 = 13, r2 = i % 2 ? 22 : 27;
            return `<line x1="${(300 + r1 * Math.cos(a)).toFixed(1)}" y1="${(44 + r1 * Math.sin(a)).toFixed(1)}" x2="${(300 + r2 * Math.cos(a)).toFixed(1)}" y2="${(44 + r2 * Math.sin(a)).toFixed(1)}"/>`;
        }).join('')}</g>
        <circle class="hostia" cx="300" cy="44" r="10"/>
        <path class="cruz-rubra" d="M298.6 37h2.8v5.6h5.6v2.8h-5.6v5.6h-2.8v-5.6h-5.6v-2.8h5.6z"/>
        <path class="metal" d="M284 58h32c0 13-7 20-16 21-9-1-16-8-16-21z"/>
        <path class="metal" d="M298 79h4v6h-4z"/><ellipse class="metal" cx="300" cy="87" rx="5" ry="3"/>
        <path class="metal" d="M298 89h4v5h-4z"/><path class="metal" d="M287 101c2-5 7-7 13-7s11 2 13 7z"/>`,

    /* Monograma IHS com cruz e raios — Invitatório */
    ihs: `
        <g class="raios">${Array.from({ length: 24 }, (_, i) => {
            const a = (i * Math.PI) / 12;
            const r2 = i % 2 ? 34 : 40;
            return `<line x1="${(300 + 26 * Math.cos(a)).toFixed(1)}" y1="${(62 + 26 * Math.sin(a)).toFixed(1)}" x2="${(300 + r2 * Math.cos(a)).toFixed(1)}" y2="${(62 + r2 * Math.sin(a)).toFixed(1)}"/>`;
        }).join('')}</g>
        <text class="monograma" x="300" y="71" text-anchor="middle">IHS</text>
        <path class="cruz-rubra" d="M298.5 38h3v6h5v3h-5v8h-3v-8h-5v-3h5z"/>
        <path class="cravos" d="M292 80l2 9 1-9zM299 80l1 10 1-10zM305 80l1 9 2-9z"/>`,

    /* Sol nascente sobre o horizonte — Laudes */
    sol: `
        <g class="raios">${Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI + (i * Math.PI) / 12;
            const r2 = i % 2 ? 32 : 40;
            return `<line x1="${(300 + 20 * Math.cos(a)).toFixed(1)}" y1="${(74 + 20 * Math.sin(a)).toFixed(1)}" x2="${(300 + r2 * Math.cos(a)).toFixed(1)}" y2="${(74 + r2 * Math.sin(a)).toFixed(1)}"/>`;
        }).join('')}</g>
        <path class="astro" d="M283 74a17 17 0 0 1 34 0z"/>
        <path class="horizonte" d="M262 74h76M270 80h60M280 86h40M290 92h20"/>`,

    /* Círio aceso — Vésperas (hora do lucernário) */
    cirio: `
        <ellipse class="halo" cx="300" cy="36" rx="16" ry="20"/>
        <path class="chama" d="M300 22c6 8 7 14 3 19-2 2-4 2-6 0-4-5-3-11 3-19z"/>
        <path class="pavio" d="M300 41v4"/>
        <rect class="cera" x="293" y="45" width="14" height="42" rx="1"/>
        <path class="cruz-rubra" d="M299 54h2v5h4v2h-4v8h-2v-8h-4v-2h4z"/>
        <path class="metal" d="M284 87h32l-4 6h-24zM296 93h8v6h-8zM286 103c3-3 8-4 14-4s11 1 14 4z"/>`,

    /* Lua crescente e estrelas — Completas */
    lua: `
        <circle class="astro" cx="296" cy="62" r="23"/><circle class="sombra-lua" cx="307" cy="55" r="20"/>
        ${[[318, 46, 4.5], [325, 70, 3.2], [282, 32, 3], [276, 88, 2.6], [322, 92, 2.4]].map(([x, y, r]) =>
            `<path class="estrela" d="M${x} ${y - r * 2}l${r * 0.5} ${r * 1.5} ${r * 1.5} ${r * 0.5}-${r * 1.5} ${r * 0.5}-${r * 0.5} ${r * 1.5}-${r * 0.5}-${r * 1.5}-${r * 1.5}-${r * 0.5} ${r * 1.5}-${r * 0.5}z"/>`).join('')}`
};

/* Anjo ajoelhado em adoração, de perfil, voltado para a direita (caixa 60×90). */
const ANJO = `
    <path class="anjo-asa" d="M31 30C29 18 24 7 13 0c-3 6-5 12-4 18-4 4-1 8 1 8-4 4-1 8 2 8-3 4 0 8 3 7-2 5 2 8 6 7 1 4 4 5 7 4 4-7 7-13 7-20z"/>
    <path class="anjo-pena" d="M28 25C24 17 19 9 14 3M26 31c-5-3-10-5-15-5M25 37c-4-2-9-3-13-2M25 43c-3-1-7-1-9 0M25 48c-2 0-4 1-5 2"/>
    <circle class="anjo-nimbo" cx="40" cy="15" r="10"/>
    <path class="anjo-veste" d="M36 23c7 1 10 8 9 17-1 6-2 10-1 14 7 3 13 9 14 18 1 5 0 10-1 14H22c0-9 3-17 7-23-3-6-4-14-3-22 1-9 4-16 10-18z"/>
    <path class="anjo-prega" d="M37 31c0 9-1 17-3 24M44 56c-5 6-8 16-8 30M30 64c-2 7-3 15-3 22M50 66c2 6 3 12 3 20"/>
    <path class="anjo-braco" d="M40 30c4 6 9 7 14 3l4-3-3-2c-4 3-8 3-11 0z"/>
    <path class="anjo-mao" d="M54 31l5-6 1 1-3 6z"/>
    <circle class="anjo-rosto" cx="40" cy="16" r="6"/>
    <path class="anjo-cabelo" d="M34.5 19c-1.5-6 1.5-10 6-10.5 2.5-.2 4.5 1 5 2.5-2.5-.5-4.5.3-5.5 2-1 1.6-1 4-.5 7.5-2.5.6-4 0-5-1.5z"/>`;

/** Gravura de cabeceira: painel escuro com ramagens e medalhão central. */
function cabeceira(simbolo = 'calice', { anjos = false } = {}) {
    return `<figure class="cabeceira" aria-hidden="true">
    <svg viewBox="0 0 600 124" preserveAspectRatio="xMidYMid meet">
        <defs>
            <linearGradient id="dourado" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f6e3a4"/><stop offset=".35" stop-color="#b48a34"/>
                <stop offset=".55" stop-color="#f3dc95"/><stop offset=".8" stop-color="#8a6420"/><stop offset="1" stop-color="#d8b86a"/>
            </linearGradient>
            <linearGradient id="dourado-h" x1="0" y1="0" x2="250" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#b48a34"/><stop offset=".3" stop-color="#f3dc95"/><stop offset=".6" stop-color="#c79a45"/><stop offset="1" stop-color="#f6e3a4"/>
            </linearGradient>
            <pattern id="hachura" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line class="hachura" x1="0" y1="0" x2="0" y2="3"/>
            </pattern>
            <clipPath id="sem-anjos"><rect x="0" y="0" width="${anjos ? 168 : 600}" height="124"/><rect x="${anjos ? 432 : 0}" y="0" width="600" height="124"/></clipPath>
        </defs>
        <rect class="painel" x="4" y="4" width="592" height="116"/>
        <rect class="painel-hachura" x="4" y="4" width="592" height="116" fill="url(#hachura)"/>
        <rect class="filete-ouro" x="9" y="9" width="582" height="106"/>
        <g class="ramos" clip-path="url(#sem-anjos)">
            <g transform="translate(12 2)">${ramagem()}</g>
            <g transform="translate(588 2) scale(-1 1)">${ramagem()}</g>
        </g>
        ${anjos ? `<g class="anjos">
            <g transform="translate(180 24)">${ANJO}</g>
            <g transform="translate(420 24) scale(-1 1)">${ANJO}</g>
        </g>` : ''}
        <rect class="filete" x="1" y="1" width="598" height="122"/>
        <g class="medalhao">
            <path class="quadrifolio" d="M300 2c20 0 30 14 30 26 12 0 26 10 26 32s-14 32-26 32c0 12-10 30-30 30s-30-18-30-30c-12 0-26-10-26-32s14-32 26-32c0-12 10-26 30-26z"/>
            <path class="quadrifolio-interno" d="M300 8c16 0 24 11 24 23 11 0 22 8 22 29s-11 29-22 29c0 11-8 27-24 27s-24-16-24-27c-11 0-22-8-22-29s11-29 22-29c0-12 8-23 24-23z"/>
            ${SIMBOLOS[simbolo] || SIMBOLOS.calice}
        </g>
    </svg>
</figure>`;
}

/* Asas abertas atrás da figura (comuns aos quatro viventes) */
const ASAS = `<path class="ev-asa" d="M42 46C30 30 14 30 8 42c6 2 7 9 12 14-3 6 0 12 6 16 4-10 10-17 16-21z"/>
    <path class="ev-asa" d="M58 46c12-16 28-16 34-4-6 2-7 9-12 14 3 6 0 12-6 16-4-10-10-17-16-21z"/>
    <path class="ev-pena" d="M36 42c-8-6-16-6-22-2M34 50c-6-3-11-2-14 0M64 42c8-6 16-6 22-2M66 50c6-3 11-2 14 0"/>`;

const EVANGELISTAS = {
    mt: {
        nome: 'S. Matthæus', simbolo: 'o anjo',
        figura: `${ASAS}
            <circle class="ev-nimbo" cx="50" cy="30" r="13"/>
            <path class="ev-corpo" d="M40 44c4-3 16-3 20 0l7 40H33z"/>
            <path class="ev-prega" d="M46 48l-4 34M54 48l4 34"/>
            <rect class="ev-livro" x="41" y="57" width="18" height="13" rx="1"/>
            <path class="ev-livro-cruz" d="M49 59h2v4h3v2h-3v3h-2v-3h-3v-2h3z"/>
            <circle class="ev-carne" cx="50" cy="31" r="8"/>
            <path class="ev-cabelo" d="M42 30c0-7 5-10 8-10s8 3 8 10c-2-3-5-5-8-5s-6 2-8 5z"/>`
    },
    mc: {
        nome: 'S. Marcus', simbolo: 'o leão',
        figura: `${ASAS}
            <circle class="ev-nimbo" cx="50" cy="46" r="27"/>
            <path class="ev-juba" d="${Array.from({ length: 28 }, (_, i) => {
                const a = (i * Math.PI) / 14 - Math.PI / 2;
                const r = i % 2 ? 17 : 23;
                return `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(48 + r * Math.sin(a)).toFixed(1)}`;
            }).join('')}Z"/>
            <circle class="ev-carne" cx="40" cy="36" r="3.5"/><circle class="ev-carne" cx="60" cy="36" r="3.5"/>
            <path class="ev-carne" d="M50 33c8 0 12 6 12 13 0 8-5 15-12 15s-12-7-12-15c0-7 4-13 12-13z"/>
            <circle class="ev-olho" cx="45.5" cy="44" r="1.4"/><circle class="ev-olho" cx="54.5" cy="44" r="1.4"/>
            <path class="ev-traco" d="M47 51h6l-3 3zM50 54v2M46 57c2 1.5 6 1.5 8 0"/>`
    },
    lc: {
        nome: 'S. Lucas', simbolo: 'o touro',
        figura: `${ASAS}
            <circle class="ev-nimbo" cx="50" cy="44" r="22"/>
            <path class="ev-chifre" d="M39 34C29 31 24 22 28 14c2 9 8 14 14 17zM61 34c10-3 15-12 11-20-2 9-8 14-14 17z"/>
            <ellipse class="ev-carne" cx="33" cy="42" rx="6" ry="3" transform="rotate(-20 33 42)"/>
            <ellipse class="ev-carne" cx="67" cy="42" rx="6" ry="3" transform="rotate(20 67 42)"/>
            <path class="ev-carne" d="M38 32c6-4 18-4 24 0 2 14-2 28-6 37-4 5-8 5-12 0-4-9-8-23-6-37z"/>
            <ellipse class="ev-focinho" cx="50" cy="64" rx="8" ry="6"/>
            <circle class="ev-olho" cx="44" cy="44" r="1.5"/><circle class="ev-olho" cx="56" cy="44" r="1.5"/>
            <circle class="ev-olho" cx="47" cy="64" r="1.2"/><circle class="ev-olho" cx="53" cy="64" r="1.2"/>`
    },
    jo: {
        nome: 'S. Ioannes', simbolo: 'a águia',
        figura: `
            <circle class="ev-nimbo" cx="50" cy="31" r="12"/>
            <path class="ev-asa" d="M44 46C34 37 20 33 9 37l5 6-5 6 7 4-4 7 8 2-2 7c12-4 22-9 26-14z"/>
            <path class="ev-asa" d="M56 46c10-9 24-13 35-9l-5 6 5 6-7 4 4 7-8 2 2 7c-12-4-22-9-26-14z"/>
            <path class="ev-pena" d="M40 47c-8-4-18-5-25-3M40 53c-7-2-14-2-20 0M60 47c8-4 18-5 25-3M60 53c7-2 14-2 20 0"/>
            <path class="ev-corpo" d="M43 70l-4 15 6-4 5 6 5-6 6 4-4-15z"/>
            <ellipse class="ev-carne" cx="50" cy="56" rx="8" ry="16"/>
            <path class="ev-traco" d="M46 50c2 2 6 2 8 0M45 57c3 2 7 2 10 0M46 64c2 2 6 2 8 0"/>
            <circle class="ev-carne" cx="50" cy="33" r="7"/>
            <path class="ev-bico" d="M56 32l7 2-6 3z"/>
            <circle class="ev-olho" cx="52.5" cy="31.5" r="1.3"/>`
    }
};

/** Medalhão com o símbolo do evangelista, a partir da referência (Mt, Mc, Lc, Jo). */
function evangelista(referencia) {
    const sigla = (String(referencia || '').trim().match(/^(Mt|Mc|Lc|Jo)\b/i) || [])[1];
    const ev = sigla && EVANGELISTAS[sigla.toLowerCase()];
    if (!ev) return '';
    return `<figure class="evangelista">
        <svg viewBox="0 0 100 100" width="92" height="92" role="img" aria-label="${ev.nome}: ${ev.simbolo}">
            <circle class="ev-fundo" cx="50" cy="50" r="47"/>
            <circle class="ev-aro" cx="50" cy="50" r="47"/>
            <circle class="ev-aro-interno" cx="50" cy="50" r="43"/>
            ${ev.figura}
        </svg>
        <figcaption>${ev.nome}</figcaption>
    </figure>`;
}

/** Título em vermelho e preto, como nas folhas de rosto: a primeira palavra em rubro. */
function tituloRubroNegro(htmlEscapado) {
    const m = String(htmlEscapado).match(/^(\S+)(\s+[\s\S]*)?$/);
    if (!m || !m[2]) return htmlEscapado;
    return `${m[1]}<span class="negro">${m[2]}</span>`;
}

/** Vinheta final (cul-de-lampe), em forma de triângulo invertido. */
function vinhetaFinal() {
    return `<div class="vinheta" aria-hidden="true">
    <svg viewBox="0 0 160 70" width="160" height="70">
        <path class="v-linha" d="M10 6h140"/>
        <path class="v-folha" d="M80 10c-18 0-34 4-46 12 14-2 30 0 46 8 16-8 32-10 46-8-12-8-28-12-46-12z"/>
        <path class="v-ramo" d="M40 30c10 0 26 4 40 14 14-10 30-14 40-14"/>
        <path class="v-folha" d="M80 34c-8 6-16 8-24 8 8 4 16 8 24 16 8-8 16-12 24-16-8 0-16-2-24-8z"/>
        <path class="v-cruz" d="M78 56h4v3h3v3h-3v6h-4v-6h-3v-3h3z"/>
        <circle class="v-ponto" cx="34" cy="22" r="2.2"/><circle class="v-ponto" cx="126" cy="22" r="2.2"/>
        <circle class="v-ponto" cx="54" cy="44" r="1.8"/><circle class="v-ponto" cx="106" cy="44" r="1.8"/>
    </svg>
</div>`;
}

const DIAS_LATIM = ['Dominica', 'Feria II', 'Feria III', 'Feria IV', 'Feria V', 'Feria VI', 'Sabbato'];

/** Tempo litúrgico em latim, a partir do nome em português. */
function tempoLatim(texto) {
    const t = String(texto || '').toLowerCase();
    if (t.includes('semana santa') || t.includes('feira santa') || t.includes('sábado santo') || t.includes('paixão') || t.includes('ramos')) return 'Hebdomada Sancta';
    if (/(^|\s)(s\.|são|santo|santa|santos|santas|beato|beata|nossa senhora|virgem maria|apóstolo|mártir|protomártir)(\s|,|$)/.test(t)) return 'Proprium Sanctorum';
    if (t.includes('advento')) return 'Tempus Adventus';
    if (t.includes('natal') || t.includes('epifania')) return 'Tempus Nativitatis';
    if (t.includes('quaresma') || t.includes('cinzas')) return 'Tempus Quadragesimæ';
    if (t.includes('páscoa') || t.includes('pascal') || t.includes('pentecostes')) return 'Tempus Paschale';
    if (t.includes('comum')) return 'Tempus per annum';
    return 'Proprium de Tempore';
}

/** Cabeçalho corrente, como no alto das páginas do missal. */
function cabecalhoCorrente(esquerda, direita, data) {
    const [a, m, d] = data.split('-').map(Number);
    const dia = DIAS_LATIM[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
    return `<div class="corrente" aria-hidden="true">
        <span>${esquerda}</span>
        <span class="corrente-cruz">✠</span>
        <span>${direita || dia}</span>
    </div>`;
}

module.exports = { cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, evangelista, tituloRubroNegro };
