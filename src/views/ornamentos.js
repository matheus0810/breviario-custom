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

/* Evangelistas: recortes de um vitral (acervo público), em public/evangelistas/ */
const EVANGELISTAS = {
    mt: { nome: 'S. Matthæus', simbolo: 'o homem alado' },
    mc: { nome: 'S. Marcus', simbolo: 'o leão alado' },
    lc: { nome: 'S. Lucas', simbolo: 'o touro alado' },
    jo: { nome: 'S. Ioannes', simbolo: 'a águia' }
};

/** Vitral com o símbolo do evangelista, a partir da referência (Mt, Mc, Lc, Jo). */
function evangelista(referencia) {
    const sigla = ((String(referencia || '').trim().match(/^(Mt|Mc|Lc|Jo)\b/i) || [])[1] || '').toLowerCase();
    const ev = EVANGELISTAS[sigla];
    if (!ev) return '';
    return `<figure class="evangelista">
        <img src="/static/evangelistas/${sigla}.webp" width="150" height="148" alt="${ev.nome}: ${ev.simbolo}, em vitral" loading="lazy" decoding="async">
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

/*
 * Monograma “VD” (Vere dignum) que nos missais antigos abre o Prefácio:
 * V e D entrelaçados em ouro, com a cruz no vão do V, sobre campo azul.
 */
function vereDignum() {
    return `<svg class="vere-dignum" viewBox="0 0 160 160" width="132" height="132" role="img" aria-label="Monograma VD, Vere dignum">
        <defs>
            <linearGradient id="vd-ouro" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f6e3a4"/><stop offset=".35" stop-color="#b48a34"/>
                <stop offset=".55" stop-color="#f3dc95"/><stop offset=".8" stop-color="#8a6420"/><stop offset="1" stop-color="#d8b86a"/>
            </linearGradient>
            <pattern id="vd-filigrana" width="16" height="16" patternUnits="userSpaceOnUse">
                <path d="M2 14c0-7 5-12 12-12" fill="none" stroke="#d8b86a" stroke-width=".7" opacity=".45"/>
                <circle cx="14" cy="2" r="1" fill="#d8b86a" opacity=".7"/><circle cx="5" cy="8" r=".8" fill="#fbf6ea" opacity=".5"/>
            </pattern>
        </defs>
        <rect x="4" y="4" width="152" height="152" fill="url(#vd-ouro)"/>
        <rect x="9" y="9" width="142" height="142" fill="#6d4f17"/>
        <rect x="11" y="11" width="138" height="138" fill="#1f3a72"/>
        <rect x="11" y="11" width="138" height="138" fill="url(#vd-filigrana)"/>
        <rect x="16" y="16" width="128" height="128" fill="none" stroke="#d8b86a" stroke-width=".8" opacity=".8"/>
        <g fill="#a3201b" stroke="#6d4f17" stroke-width=".8">
            <path d="M80 4l6 5-6 5-6-5zM80 146l6 5-6 5-6-5zM4 80l5-6 5 6-5 6zM146 80l5-6 5 6-5 6z"/>
        </g>
        <g fill="url(#vd-ouro)" stroke="#5a3f10" stroke-width="1.1" stroke-linejoin="round">
            <!-- D: haste comum ao braço direito do V e bojo -->
            <path d="M88 32h12c28 0 42 20 42 48s-14 48-42 48H88v-6h6V38h-6z M106 40v80c18 0 26-14 26-40s-8-40-26-40z" fill-rule="evenodd"/>
            <!-- V: braço esquerdo grosso descendo até a base da haste -->
            <path d="M22 32h30v6h-6l40 78V38h-6v-6h14v96H86z"/>
        </g>
        <!-- cruz pátea no vão do V -->
        <g transform="translate(64 58)">
            <path d="M-3 -16h6l-1 10 10-1v6l-10-1 1 10h-6l1-10-10 1v-6l10 1z" fill="#a3201b" stroke="#f3dc95" stroke-width="1"/>
        </g>
    </svg>`;
}

/* Faixa do Sanctus: dois anjos adoradores ladeando a filactéria “Sanctus, Sanctus, Sanctus”. */
function faixaSanctus() {
    return `<div class="faixa-sanctus" aria-hidden="true">
        <svg viewBox="0 0 420 120" width="420" height="120">
            <defs>
                <linearGradient id="sc-ouro" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#f6e3a4"/><stop offset=".4" stop-color="#b48a34"/><stop offset=".6" stop-color="#f3dc95"/><stop offset="1" stop-color="#8a6420"/>
                </linearGradient>
            </defs>
            <g class="anjo" transform="translate(16 10) scale(1.2)">${ANJO}</g>
            <g class="anjo" transform="translate(404 10) scale(-1.2 1.2)">${ANJO}</g>
            <path class="filacteria" d="M98 48h224l-10 12 10 12H98l10-12z"/>
            <path class="filacteria-dobra" d="M98 48l-14 6 10 6-10 6 14 6M322 48l14 6-10 6 10 6-14 6"/>
            <text x="210" y="65" text-anchor="middle">Sanctus · Sanctus · Sanctus</text>
            <g class="estrelas"><path d="M110 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M310 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M210 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M160 94l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><path d="M260 94l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g>
        </svg>
    </div>`;
}

/* ==========================================================================
   Cânon Romano — gravura de página inteira, faixa do título, capitular e
   filigrana de margem, à maneira dos missais impressos antigos.
   ========================================================================== */

/**
 * Frontispício do Cânon: a Crucifixão, folha iluminada de um missal (Mestre de
 * Otto van Moerdrecht, c. 1440–1450). Cleveland Museum of Art, 1959.254 — CC0.
 */
function gravuraCanon() {
    return `<figure class="gravura-canon">
    <img src="/static/canon/crucifixao-760.webp"
        srcset="/static/canon/crucifixao-760.webp 760w, /static/canon/crucifixao-1400.webp 1400w"
        sizes="(max-width: 520px) 92vw, 30rem" width="760" height="995" loading="lazy" decoding="async"
        alt="Iluminura da Crucifixão: Cristo entre os dois ladrões; a Virgem desfalecida amparada pelas santas mulheres; o centurião a cavalo; anjos na margem dourada.">
    <figcaption><i>A Crucifixão</i>, frontispício do Cânon de um missal — Mestre de Otto van Moerdrecht, Utrecht, c. 1440–1450.
        <a href="https://www.clevelandart.org/art/1959.254" rel="noopener">The Cleveland Museum of Art</a>, domínio público (CC0).</figcaption>
</figure>`;
}

/** Faixa enrolada com o título “Canon Missæ”. */
function faixaCanon() {
    const trevos = (y) => Array.from({ length: 9 }, (_, i) => {
        const x = 118 + i * 41;
        return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-2.4" r="2.2"/><circle cx="2.4" cy="1.4" r="2.2"/><circle cx="-2.4" cy="1.4" r="2.2"/></g>`;
    }).join('');
    return `<div class="faixa-canon" role="heading" aria-level="2" aria-label="Canon Missæ">
    <svg viewBox="0 0 560 124" aria-hidden="true">
        <!-- pontas enroladas -->
        <path class="fc-verso" d="M22 46h72v52H22l18-26z"/>
        <path class="fc-verso" d="M538 46h-72v52h72l-18-26z"/>
        <path class="fc-dobra" d="M94 98l-14 12V60l14-14zM466 98l14 12V60l-14-14z"/>
        <path class="fc-fita" d="M80 22h400v88H80z"/>
        <path class="fc-filete" d="M86 30h388M86 102h388"/>
        <g class="fc-ramo">
            <path d="M92 38c30 8 46-6 70 0s40 8 70 0 46-6 70 0 46 8 70 0 40-6 76 0" fill="none"/>
            <path d="M92 94c30-8 46 6 70 0s40-8 70 0 46 6 70 0 46-8 70 0 40 6 76 0" fill="none"/>
        </g>
        <g class="fc-trevos">${trevos(40)}${trevos(92)}</g>
        <g class="fc-cruz"><path d="M42 66h6v-6h4v6h6v4h-6v6h-4v-6h-6z"/><path d="M502 66h6v-6h4v6h6v4h-6v6h-4v-6h-6z"/></g>
        <text x="280" y="83" text-anchor="middle" class="fc-titulo"><tspan class="rubra">C</tspan>anon <tspan class="rubra">M</tspan>issæ</text>
    </svg>
</div>`;
}

/** Capitular do Cânon, em tipo de chumbo grande e tinta vermelha, como nos missais impressos. */
function capitularCanon(letra) {
    return `<span class="capitular-canon" aria-hidden="true">${letra}</span>`;
}

/** Filigrana vermelha que desce pela margem a partir da capitular. */
function filigranaMargem() {
    const voltas = Array.from({ length: 7 }, (_, i) => {
        const y = 30 + i * 52;
        const lado = i % 2 ? 1 : -1;
        return `<path d="M20 ${y}c${10 * lado} 4 ${14 * lado} 14 ${6 * lado} 20s${-12 * lado}-2 ${-8 * lado}-10"/>
            <path class="fm-folha" d="M20 ${y + 26}c${6 * -lado}-2 ${9 * -lado} 2 ${10 * -lado} 6c${-5 * -lado} 1 ${-8 * -lado}-1 ${-10 * -lado}-6z"/>`;
    }).join('');
    return `<svg class="filigrana-margem" viewBox="0 0 40 420" aria-hidden="true">
        <path d="M20 0v420"/><path d="M17 0v420" class="fm-fina"/>
        ${voltas}
        <circle cx="20" cy="412" r="3" class="fm-folha"/><path class="fm-folha" d="M20 400l5 8-5 8-5-8z"/>
    </svg>`;
}

module.exports = { gravuraCanon, faixaCanon, capitularCanon, filigranaMargem, vereDignum, faixaSanctus, cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, evangelista, tituloRubroNegro };
