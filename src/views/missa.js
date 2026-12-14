const { escapar } = require('../util');
const { fleurao, navegacaoDatas } = require('./layout');
const { cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, tituloRubroNegro } = require('./ornamentos');
const { antifona, cabecalho, oracao, leitura, salmo } = require('./diaria');

/*
 * Ordinário da Missa (Missal Romano, 3ª edição típica — tradução CNBB),
 * com o próprio do dia incorporado. Por ora: dos Ritos Iniciais até o Evangelho.
 */

const SINAL_CRUZ = '<span class="sinal-cruz" title="Sinal da cruz">✠</span>';

/** Rubrica em vermelho, como no Missal. */
const rubrica = (texto, classe = '') => `<p class="rubrica${classe ? ` ${classe}` : ''}">${texto}</p>`;

/** Fala: P. sacerdote, D. diácono, L. leitor, ℟. povo; S. = oração em silêncio. */
const SIGLAS = { P: 'P.', D: 'D.', L: 'L.', R: '℟.' };
const fala = (quem, texto, extra = '', classe = '') =>
    `<p class="fala${quem === 'R' ? ' povo' : ''}${classe ? ` ${classe}` : ''}">${extra}<span class="r">${SIGLAS[quem]}</span> ${texto}</p>`;
const emSilencio = (quem, texto) => fala(quem, texto, '', 'silencio');

/** Rubrica numerada (número em negrito, como no Missal). */
const rubricaN = (n, texto, classe = '') => rubrica(`<span class="num">${n}.</span> ${texto}`, classe);

/** Diz-se hoje o Glória? Devolve { diz, motivo } — nota do site, não rubrica. */
function regraDoGloria(liturgia, data) {
    const t = String(liturgia || '');
    const [a, m, d] = data.split('-').map(Number);
    const domingo = new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 0;

    if (/solenidade/i.test(t)) return { diz: true, motivo: 'solenidade — diz-se o Glória.' };
    if (/\bfesta\b/i.test(t)) return { diz: true, motivo: 'festa — diz-se o Glória.' };
    if (/oitava/i.test(t)) return { diz: true, motivo: 'dia da oitava — diz-se o Glória.' };
    if (/quinta-feira santa|ceia do senhor/i.test(t)) return { diz: true, motivo: 'Missa da Ceia do Senhor — diz-se o Glória.' };
    if (/ramos|paixão do senhor/i.test(t)) return { diz: false, motivo: 'Domingo de Ramos — não se diz o Glória.' };
    if (/advento/i.test(t)) return { diz: false, motivo: 'Tempo do Advento — não se diz o Glória.' };
    if (/quaresma|cinzas|semana santa/i.test(t)) return { diz: false, motivo: 'Tempo da Quaresma — não se diz o Glória.' };
    if (domingo) return { diz: true, motivo: 'domingo — diz-se o Glória.' };
    return { diz: false, motivo: 'dia de semana ou memória — não se diz o Glória.' };
}

/** Indicação do site sobre o dia (distinta das rubricas oficiais). */
const notaDoDia = (texto) => `<p class="nota-dia"><span class="nota-dia-rotulo">Hoje:</span> ${texto}</p>`;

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

const formula = (letra, ref, texto) =>
    `<p class="fala formula"><span class="r">${letra})</span> ${texto}${ref ? ` <span class="ref-formula">${ref}</span>` : ''}</p>`;

const RESPOSTA_SAUDACAO = 'Bendito seja Deus, que nos reuniu no amor de Cristo.';

function saudacao() {
    return secao('Salutatio', 'Saudação', `
        ${rubrica('Terminado o canto de entrada, o sacerdote e os fiéis, todos de pé, fazem o sinal da cruz, enquanto o sacerdote, voltado para o povo, diz:')}
        ${fala('P', 'Em nome do Pai e do Filho e do Espírito Santo.', SINAL_CRUZ)}
        ${rubrica('O povo responde:')}
        ${fala('R', 'Amém.')}
        ${rubricaN(2, 'Em seguida, o sacerdote, abrindo os braços, saúda o povo com uma das seguintes fórmulas:')}
        ${formula('a', 'Cf. 2Cor 13,13', 'A graça de nosso Senhor Jesus Cristo, o amor do Pai e a comunhão do Espírito Santo estejam convosco.')}
        ${formula('b', 'Cf. 1Cor 1,3', 'A graça e a paz de Deus, nosso Pai, e de Jesus Cristo, nosso Senhor, estejam convosco.')}
        <details class="anexo outras-formulas">
            <summary>Fórmulas c a g</summary>
            <div class="anexo-corpo">
                ${formula('c', '2Ts 3,5', 'O Senhor, que encaminha os nossos corações para o amor de Deus e a constância de Cristo, esteja convosco.')}
                ${formula('d', 'Rm 15,13', 'O Deus da esperança, que nos cumula de toda alegria e paz em nossa fé, pela ação do Espírito Santo, esteja convosco.')}
                ${formula('e', 'Ef 6,23', 'A vós, irmãos, paz e fé da parte de Deus, o Pai, e do Senhor Jesus Cristo.')}
                ${formula('f', '1Pd 1,1-2', 'Irmãos eleitos segundo a presciência de Deus Pai, pela santificação do Espírito para obedecer a Jesus Cristo e participar da bênção da aspersão do seu sangue, graça e paz vos sejam concedidas abundantemente.')}
                ${formula('g', 'Ap 1,8', 'A graça e a paz daquele que é, que era e que vem, estejam convosco.')}
            </div>
        </details>
        ${rubrica('O povo responde:')}
        ${fala('R', RESPOSTA_SAUDACAO)}
        ${rubrica('Ou, o sacerdote, abrindo os braços, diz:')}
        ${formula('h', '', 'O Senhor esteja convosco.')}
        ${rubrica('O povo responde:')}
        ${fala('R', 'Ele está no meio de nós.')}
        <div class="nota-bispo">
            ${rubrica('O Bispo, nesta primeira saudação, em vez de <span class="negro">O Senhor esteja convosco</span>, diz:')}
            ${fala('P', 'A paz esteja convosco.')}
            ${rubrica('E o povo responde:')}
            ${fala('R', RESPOSTA_SAUDACAO)}
        </div>
        ${rubricaN(3, 'O sacerdote, o diácono ou outro ministro poderá, com brevíssimas palavras, introduzir os fiéis na Missa do dia.')}`);
}

const CONVITE = 'Irmãos e irmãs, reconheçamos os nossos pecados, para celebrarmos dignamente os santos mistérios.';
const ABSOLVICAO = 'Deus todo-poderoso tenha compaixão de nós, perdoe os nossos pecados e nos conduza à vida eterna.';

function atoPenitencial(domingo) {
    return secao('Actus pænitentialis', 'Ato Penitencial', `
        ${domingo ? rubrica('* Aos domingos, especialmente no tempo pascal, no lugar do Ato Penitencial habitual pode-se fazer a bênção e a aspersão da água em memória do Batismo. Neste caso, após a conclusão, seguem-se as invocações <span class="negro">Senhor, tende piedade de nós</span> (<span class="negro">Kýrie, eléison</span>).', 'nota-rodape') : ''}
        <p class="rotulo-formula">Primeira fórmula</p>
        ${rubricaN(4, 'O sacerdote convida os fiéis ao ato penitencial:')}
        ${fala('P', CONVITE)}
        ${rubrica('Ou:', 'ou')}
        ${fala('P', 'O Senhor Jesus, que nos convida à mesa da Palavra e da Eucaristia, nos chama a segui-lo fielmente. Reconheçamos ser pecadores e invoquemos com confiança a misericórdia do Pai.')}
        ${rubrica('Ou, especialmente aos domingos e durante a oitava da Páscoa:', 'ou')}
        ${fala('P', 'No dia em que celebramos a vitória de Cristo sobre o pecado e a morte, também nós somos convidados a morrer para o pecado e ressurgir para uma vida nova. Reconheçamo-nos necessitados da misericórdia do Pai.')}
        ${rubrica('Após um momento de silêncio, usa-se a seguinte fórmula:')}
        ${rubrica('O sacerdote diz:')}
        ${fala('P', 'Confessemos os nossos pecados:')}
        ${rubrica('Todos:')}
        <div class="texto confissao">
            <p>Confesso a Deus todo-poderoso e a vós, irmãos e irmãs, que pequei muitas vezes por pensamentos e palavras, atos e omissões,</p>
            ${rubrica('e, batendo no peito, dizem:', 'interna')}
            <p>por minha culpa, minha culpa, minha tão grande culpa. E peço à Virgem Maria, aos Anjos e Santos e a vós, irmãos e irmãs, que rogueis por mim a Deus, nosso Senhor.</p>
        </div>
        ${rubrica('Segue-se a absolvição sacerdotal:')}
        ${fala('P', ABSOLVICAO)}
        ${rubrica('O povo responde:')}
        ${fala('R', 'Amém.')}

        <details class="anexo outras-formulas">
            <summary>Segunda e terceira fórmulas</summary>
            <div class="anexo-corpo">
                <p class="rotulo-formula">Segunda fórmula</p>
                ${rubricaN(5, 'O sacerdote convida os fiéis ao ato penitencial:')}
                ${fala('P', CONVITE)}
                ${rubrica('Após um momento de silêncio, o sacerdote diz:')}
                ${fala('P', 'Tende compaixão de nós, Senhor.')}
                ${fala('R', 'Porque somos pecadores.')}
                ${fala('P', 'Manifestai, Senhor, a vossa misericórdia.')}
                ${fala('R', 'E dai-nos a vossa salvação.')}
                ${fala('P', ABSOLVICAO)}
                ${fala('R', 'Amém.')}

                <p class="rotulo-formula">Terceira fórmula</p>
                ${rubricaN(6, 'O sacerdote convida os fiéis ao ato penitencial:')}
                ${fala('P', CONVITE)}
                ${rubrica('Após um momento de silêncio, o sacerdote, o diácono ou outro ministro propõe as seguintes invocações ou outras semelhantes com <span class="negro">Senhor, tende piedade de nós</span>.')}
                ${rubrica('Para o canto se pode usar a aclamação grega: <span class="negro">Kýrie, eléison</span>.')}
                ${fala('P', 'Senhor, que viestes salvar os corações arrependidos, tende piedade de nós.')}
                ${rubrica('O povo responde:')}
                ${fala('R', 'Senhor, tende piedade de nós.')}
                ${fala('P', 'Cristo, que viestes chamar os pecadores, tende piedade de nós.')}
                ${fala('R', 'Cristo, tende piedade de nós.')}
                ${fala('P', 'Senhor, que intercedeis por nós junto do Pai, tende piedade de nós.')}
                ${fala('R', 'Senhor, tende piedade de nós.')}
                ${fala('P', ABSOLVICAO)}
                ${fala('R', 'Amém.')}
            </div>
        </details>`);
}

function kyrie() {
    const par = (pt, gr) => `${fala('P', `${pt} <span class="ou-inline">Ou:</span> <i>${gr}</i>`)}${fala('R', `${pt} <span class="ou-inline">Ou:</span> <i>${gr}</i>`)}`;
    return secao('Kyrie', 'Senhor, tende piedade', `
        ${rubricaN(7, 'Seguem-se as invocações <span class="negro">Senhor, tende piedade de nós</span> (<span class="negro">Kýrie, eléison</span>), caso já não tenham ocorrido no ato penitencial:')}
        ${par('Senhor, tende piedade de nós.', 'Kýrie, eléison.')}
        ${par('Cristo, tende piedade de nós.', 'Christe, eléison.')}
        ${par('Senhor, tende piedade de nós.', 'Kýrie, eléison.')}`);
}

function gloria(regra) {
    const rubricaOficial = rubricaN(8, 'Quando for prescrito, canta-se ou recita-se em seguida o hino:');
    if (regra.diz) {
        return secao('Gloria in excelsis', 'Glória', `
            ${notaDoDia(escapar(regra.motivo))}
            ${rubricaOficial}
            ${hinoGloria()}`);
    }
    return secao('Gloria in excelsis', 'Glória', `
        ${notaDoDia(escapar(regra.motivo))}
        <details class="anexo outras-formulas">
            <summary>Hino do Glória</summary>
            <div class="anexo-corpo">${rubricaOficial}${hinoGloria()}</div>
        </details>`);
}

function coleta(texto) {
    return `
        ${rubricaN(9, 'Terminado o hino, de mãos unidas, o sacerdote diz:')}
        ${fala('P', 'Oremos.')}
        ${rubrica('E todos oram com o sacerdote, por algum tempo, em silêncio.')}
        ${rubrica('Então o sacerdote, de braços abertos, profere a oração Coleta;')}
        ${oracao('Collecta', 'Oração do Dia', texto, { amem: false })}
        ${rubrica('ao terminar, o povo aclama:')}
        ${fala('R', 'Amém.')}`;
}

const fimDaLeitura = () => `
        ${rubrica('Para indicar o fim da leitura, o leitor aclama:')}
        ${fala('L', 'Palavra do Senhor.')}
        ${rubrica('Todos respondem:')}
        ${fala('R', 'Graças a Deus.')}`;

/** Indicação do site sobre a aclamação ao Evangelho no dia. */
function notaAclamacao(liturgia) {
    const t = String(liturgia || '');
    if (/quaresma|cinzas|semana santa|ramos|paixão do senhor/i.test(t)) return 'Tempo da Quaresma — não se canta o Aleluia; usa-se outra aclamação ao Evangelho.';
    return 'canta-se o Aleluia com o versículo próprio do Lecionário.';
}

/** Nome do evangelista a partir do título “Proclamação do Evangelho … segundo João”. */
function segundoQuem(evangelho) {
    const m = String((evangelho && evangelho.titulo) || '').match(/segundo\s+(.+?)\s*$/i);
    return m ? m[1].replace(/[✠.]/g, '').trim() : 'N.';
}

function liturgiaDaPalavra(l) {
    const temSegunda = l.segundaLeitura && typeof l.segundaLeitura === 'object' && l.segundaLeitura.texto;
    const ev = l.evangelho;
    return `
        <div class="divisao"><span>Liturgia da Palavra</span></div>

        ${rubricaN(10, 'O leitor dirige-se ao ambão e proclama a primeira leitura, que todos ouvem sentados.', 'abre')}
        ${leitura('Lectio prima', 'Primeira Leitura', l.primeiraLeitura, { conclusao: false })}
        ${fimDaLeitura()}
        ${rubrica('Após as leituras, é aconselhável um momento de silêncio para meditação.')}

        ${rubricaN(11, 'O salmista ou o cantor canta ou recita o salmo, e o povo, o refrão.', 'abre')}
        ${salmo(l.salmo)}

        ${temSegunda ? `
        ${rubricaN(12, 'Se houver uma segunda leitura, o leitor a proclama do ambão, como descrito acima.', 'abre')}
        ${leitura('Lectio altera', 'Segunda Leitura', l.segundaLeitura, { conclusao: false })}
        ${fimDaLeitura()}` : ''}

        ${secao('Acclamatio ante Evangelium', 'Aclamação ao Evangelho', `
            ${notaDoDia(escapar(notaAclamacao(l.liturgia)))}
            ${rubricaN(13, 'Segue-se o Aleluia ou outro canto estabelecido pelas rubricas, conforme o tempo litúrgico exige.')}`)}

        ${rubricaN(14, 'Enquanto isso, o sacerdote, quando se usa incenso, coloca-o no turíbulo.', 'abre')}
        ${rubrica('O diácono, que vai proclamar o Evangelho, inclinando-se profundamente diante do sacerdote, pede a bênção em voz baixa:')}
        ${emSilencio('D', 'Dá-me a tua bênção.')}
        ${rubrica('O sacerdote diz em voz baixa:')}
        ${emSilencio('P', 'O Senhor esteja em teu coração e em teus lábios para que possas anunciar dignamente o seu Evangelho: em nome do Pai e do Filho <span class="r">✠</span> e do Espírito Santo.')}
        ${rubrica('O diácono faz o sinal da cruz e responde:')}
        ${fala('D', 'Amém.')}
        ${rubrica('Se não houver diácono, o sacerdote, inclinado diante do altar, reza em silêncio:')}
        ${emSilencio('P', 'Ó Deus todo-poderoso, purificai-me o coração e os lábios, para que eu possa anunciar dignamente o vosso santo Evangelho.')}

        ${rubricaN(15, 'O diácono ou o sacerdote dirige-se ao ambão, acompanhado, se for oportuno, pelos ministros com o incenso e velas, e diz:', 'abre')}
        ${fala('P', 'O Senhor esteja convosco.')}
        ${rubrica('O povo responde:')}
        ${fala('R', 'Ele está no meio de nós.')}
        ${rubrica('O diácono ou o sacerdote diz:')}
        ${fala('P', `Proclamação do Evangelho de Jesus Cristo, segundo ${escapar(segundoQuem(ev))}.`, SINAL_CRUZ)}
        ${rubrica('E, enquanto isso, faz o sinal da cruz sobre o livro e, depois, sobre si mesmo, na fronte, na boca e no peito.')}
        ${rubrica('O povo aclama:')}
        ${fala('R', 'Glória a vós, Senhor.')}
        ${rubrica('Então o diácono ou o sacerdote, se for o caso, incensa o livro, e proclama o Evangelho.')}
        ${leitura('Evangelium', 'Evangelho', ev, { evangelho: true, conclusao: false, titulo: false })}

        ${rubricaN(16, 'Terminado o Evangelho, o diácono ou o sacerdote aclama:')}
        ${fala('P', 'Palavra da Salvação.')}
        ${rubrica('Todos respondem:')}
        ${fala('R', 'Glória a vós, Senhor.')}
        ${rubrica('Depois beija o livro, dizendo em silêncio:')}
        ${emSilencio('P', 'Pelas palavras do santo Evangelho sejam perdoados os nossos pecados.')}`;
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

            ${rubricaN(1, 'Reunido o povo, o sacerdote dirige-se com os ministros ao altar, enquanto se executa o canto de entrada.', 'abre')}
            ${antifona('Introitus', 'Antífona da Entrada', antifonas.entrada)}
            ${rubrica('Chegando ao altar, faz com os ministros uma profunda inclinação, beija o altar em sinal de veneração e, se for oportuno, incensa a cruz e o altar. Depois se dirige com os ministros à cadeira.')}

            ${saudacao()}
            ${atoPenitencial(domingo)}
            ${kyrie()}
            ${gloria(regra)}
            ${coleta(l.dia)}
            ${liturgiaDaPalavra(l)}
        </div>
        ${vinhetaFinal()}`;
}

module.exports = { paginaMissa, regraDoGloria };
