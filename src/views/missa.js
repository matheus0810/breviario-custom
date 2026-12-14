const { escapar } = require('../util');
const { fleurao, navegacaoDatas } = require('./layout');
const { cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, tituloRubroNegro } = require('./ornamentos');
const { antifona, cabecalho } = require('./diaria');

/*
 * Ordinário da Missa (Missal Romano, 3ª edição típica — tradução CNBB),
 * com o próprio do dia incorporado. Por ora: dos Ritos Iniciais até o Glória.
 */

const SINAL_CRUZ = '<span class="sinal-cruz" title="Sinal da cruz">✠</span>';

/** Rubrica em vermelho, como no Missal. */
const rubrica = (texto, classe = '') => `<p class="rubrica${classe ? ` ${classe}` : ''}">${texto}</p>`;

/** Fala do sacerdote (P.) ou do povo (℟.). */
const fala = (quem, texto, extra = '') =>
    `<p class="fala${quem === 'R' ? ' povo' : ''}">${extra}<span class="r">${quem === 'R' ? '℟.' : 'P.'}</span> ${texto}</p>`;

/** Diz-se hoje o Glória? Devolve { diz, motivo }. */
function regraDoGloria(liturgia, data) {
    const t = String(liturgia || '');
    const [a, m, d] = data.split('-').map(Number);
    const domingo = new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 0;

    if (/solenidade/i.test(t)) return { diz: true, motivo: 'Por ser solenidade, diz-se o hino:' };
    if (/\bfesta\b/i.test(t)) return { diz: true, motivo: 'Por ser festa, diz-se o hino:' };
    if (/oitava/i.test(t)) return { diz: true, motivo: 'Nos dias da oitava, diz-se o hino:' };
    if (/quinta-feira santa|ceia do senhor/i.test(t)) return { diz: true, motivo: 'Na Missa da Ceia do Senhor, diz-se o hino, enquanto se tocam os sinos:' };
    if (/ramos|paixão do senhor/i.test(t)) return { diz: false, motivo: 'No Domingo de Ramos não se diz o Glória.' };
    if (/advento/i.test(t)) return { diz: false, motivo: 'No Tempo do Advento não se diz o Glória.' };
    if (/quaresma|cinzas|semana santa/i.test(t)) return { diz: false, motivo: 'No Tempo da Quaresma não se diz o Glória.' };
    if (domingo) return { diz: true, motivo: 'Aos domingos, fora do Advento e da Quaresma, diz-se o hino:' };
    return { diz: false, motivo: 'Nos dias de semana e nas memórias não se diz o Glória.' };
}

const TEXTO_GLORIA = [
    'Glória a Deus nas alturas, e paz na terra aos homens por ele amados. Senhor Deus, rei dos céus, Deus Pai todo-poderoso: nós vos louvamos, nós vos bendizemos, nós vos adoramos, nós vos glorificamos, nós vos damos graças por vossa imensa glória.',
    'Senhor Jesus Cristo, Filho Unigênito, Senhor Deus, Cordeiro de Deus, Filho de Deus Pai. Vós que tirais o pecado do mundo, tende piedade de nós. Vós que tirais o pecado do mundo, acolhei a nossa súplica. Vós que estais à direita do Pai, tende piedade de nós.',
    'Só vós sois o Santo, só vós, o Senhor, só vós, o Altíssimo, Jesus Cristo, com o Espírito Santo, na glória de Deus Pai. Amém.'
];

function hinoGloria() {
    return `<div class="texto hino-gloria">${TEXTO_GLORIA.map((p, i) => i === 0
        ? `<p><span class="capitular" aria-hidden="true">G</span><span class="sr">G</span>${p.slice(1)}</p>`
        : `<p>${p}</p>`).join('')}</div>`;
}

function secao(latim, nome, corpo) {
    return `<section class="bloco ordo-secao">
        ${cabecalho(latim, nome)}
        ${corpo}
    </section>`;
}

function saudacao() {
    return secao('Salutatio', 'Saudação', `
        ${rubrica('Terminado o canto de entrada, o sacerdote e os fiéis, de pé, fazem o sinal da cruz, enquanto o sacerdote diz:')}
        ${fala('P', 'Em nome do Pai e do Filho e do Espírito Santo.', SINAL_CRUZ)}
        ${fala('R', 'Amém.')}
        ${rubrica('Em seguida, o sacerdote, abrindo os braços, saúda o povo, dizendo:')}
        ${fala('P', 'A graça de nosso Senhor Jesus Cristo, o amor do Pai e a comunhão do Espírito Santo estejam convosco.')}
        ${fala('R', 'Bendito seja Deus que nos reuniu no amor de Cristo.')}
        ${rubrica('Ou:', 'ou')}
        ${fala('P', 'A graça e a paz de Deus, nosso Pai, e de Jesus Cristo, nosso Senhor, estejam convosco.')}
        ${fala('R', 'Bendito seja Deus que nos reuniu no amor de Cristo.')}
        ${rubrica('Ou:', 'ou')}
        ${fala('P', 'O Senhor esteja convosco.')}
        ${fala('R', 'Ele está no meio de nós.')}
        ${rubrica('O sacerdote, o diácono ou outro ministro pode, com brevíssimas palavras, introduzir os fiéis na Missa do dia.')}`);
}

function atoPenitencial(domingo) {
    return secao('Actus pænitentialis', 'Ato Penitencial', `
        ${domingo ? rubrica('Aos domingos, sobretudo no Tempo Pascal, em lugar do ato penitencial, pode-se fazer a bênção e aspersão da água em recordação do Batismo.') : ''}
        ${rubrica('O sacerdote convida os fiéis ao ato penitencial:')}
        ${fala('P', 'Irmãos e irmãs, reconheçamos os nossos pecados, para celebrarmos dignamente os santos mistérios.')}
        ${rubrica('Faz-se breve pausa em silêncio. Em seguida, todos fazem a confissão:')}
        <div class="texto confissao">
            <p><span class="r">℟.</span> Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei muitas vezes por pensamentos e palavras, atos e omissões,</p>
            ${rubrica('e, batendo no peito, dizem:', 'interna')}
            <p>por minha culpa, minha culpa, minha tão grande culpa.</p>
            ${rubrica('E continuam:', 'interna')}
            <p>E peço à Virgem Maria, aos anjos e santos e a vós, irmãos e irmãs, que rogueis por mim a Deus, nosso Senhor.</p>
        </div>
        ${rubrica('Segue-se a absolvição sacerdotal:')}
        ${fala('P', 'Deus todo-poderoso tenha compaixão de nós, perdoe os nossos pecados e nos conduza à vida eterna.')}
        ${fala('R', 'Amém.')}

        <details class="anexo outras-formulas">
            <summary>Outras fórmulas do ato penitencial</summary>
            <div class="anexo-corpo">
                ${rubrica('Segunda fórmula. Depois do convite e da pausa em silêncio:')}
                ${fala('P', 'Tende compaixão de nós, Senhor.')}
                ${fala('R', 'Porque somos pecadores.')}
                ${fala('P', 'Manifestai, Senhor, a vossa misericórdia.')}
                ${fala('R', 'E dai-nos a vossa salvação.')}
                ${rubrica('Segue-se a absolvição: <span class="negro">Deus todo-poderoso tenha compaixão de nós…</span>')}
                ${rubrica('Terceira fórmula, com invocações (pode-se usar esta ou outras do Missal); nela já se incluem as invocações <span class="negro">Senhor, tende piedade de nós</span>:')}
                ${fala('P', 'Senhor, que viestes salvar os corações arrependidos, tende piedade de nós.')}
                ${fala('R', 'Senhor, tende piedade de nós.')}
                ${fala('P', 'Cristo, que viestes chamar os pecadores, tende piedade de nós.')}
                ${fala('R', 'Cristo, tende piedade de nós.')}
                ${fala('P', 'Senhor, que intercedeis por nós junto do Pai, tende piedade de nós.')}
                ${fala('R', 'Senhor, tende piedade de nós.')}
                ${rubrica('Segue-se a absolvição: <span class="negro">Deus todo-poderoso tenha compaixão de nós…</span>')}
            </div>
        </details>`);
}

function kyrie() {
    return secao('Kyrie', 'Senhor, tende piedade', `
        ${rubrica('Seguem-se as invocações, a não ser que já tenham sido feitas no ato penitencial:')}
        ${fala('P', 'Senhor, tende piedade de nós.')}
        ${fala('R', 'Senhor, tende piedade de nós.')}
        ${fala('P', 'Cristo, tende piedade de nós.')}
        ${fala('R', 'Cristo, tende piedade de nós.')}
        ${fala('P', 'Senhor, tende piedade de nós.')}
        ${fala('R', 'Senhor, tende piedade de nós.')}
        ${rubrica('Ou, em grego:', 'ou')}
        <p class="fala latim"><span class="r">P.</span> Kýrie, eléison. <span class="r">℟.</span> Kýrie, eléison.<br>
        <span class="r">P.</span> Christe, eléison. <span class="r">℟.</span> Christe, eléison.<br>
        <span class="r">P.</span> Kýrie, eléison. <span class="r">℟.</span> Kýrie, eléison.</p>`);
}

function gloria(regra) {
    if (regra.diz) {
        return secao('Gloria in excelsis', 'Glória', `
            ${rubrica(escapar(regra.motivo))}
            ${hinoGloria()}`);
    }
    return secao('Gloria in excelsis', 'Glória', `
        ${rubrica(`${escapar(regra.motivo)} Passa-se à oração do dia.`, 'aviso-dia')}
        <details class="anexo outras-formulas">
            <summary>Hino do Glória (para os dias em que se diz)</summary>
            <div class="anexo-corpo">${hinoGloria()}</div>
        </details>`);
}

function paginaMissa({ data, liturgia }) {
    const l = liturgia;
    const antifonas = l.antifonas || {};
    const [a, m, d] = data.split('-').map(Number);
    const domingo = new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 0;
    const regra = regraDoGloria(l.liturgia, data);

    return `
        ${cabecalhoCorrente(tempoLatim(l.liturgia), '', data)}
        ${navegacaoDatas('/missa', data)}
        ${cabeceira('calice', { anjos: true })}
        <header class="abertura">
            <p class="rotulo-latim">Ordo Missæ</p>
            <h1 class="titulo-pagina">${tituloRubroNegro(escapar(l.liturgia || 'Liturgia do dia'))}</h1>
            ${l.cor ? `<p class="cor-liturgica"><span class="amostra" aria-hidden="true"></span>Cor litúrgica: ${escapar(l.cor)}</p>` : ''}
            ${fleurao()}
            <p class="alternar-modo"><a class="botao" href="/?data=${escapar(data)}">Exibir só as leituras</a></p>
        </header>

        <div class="corpo-missal ordo">
            <div class="divisao"><span>Ritos Iniciais</span></div>

            ${rubrica('Reunido o povo, o sacerdote dirige-se ao altar com os ministros, enquanto se executa o canto de entrada. Não havendo canto, recita-se a antífona da entrada:', 'abre')}
            ${antifona('Introitus', 'Antífona da Entrada', antifonas.entrada)}
            ${rubrica('Chegando ao altar, o sacerdote faz com os ministros profunda inclinação e beija o altar; se for oportuno, incensa a cruz e o altar. Depois, dirige-se com os ministros à cadeira.')}

            ${saudacao()}
            ${atoPenitencial(domingo)}
            ${kyrie()}
            ${gloria(regra)}

            ${rubrica('Segue-se a Oração do dia (Coleta).', 'fecho-ordo')}
        </div>
        ${vinhetaFinal()}`;
}

module.exports = { paginaMissa, regraDoGloria };
