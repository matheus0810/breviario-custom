'use strict';

/*
 * Orações Eucarísticas — por ora, o Cânon Romano inteiro e o Rito da Comunhão
 * até o Pai-Nosso, em português ou em latim.
 *
 * Textos e rubricas:
 *  - latim: Missale Romanum, editio typica tertia (2002), Prex eucharistica I
 *    (nn. 84–98) e Ritus communionis (n. 124);
 *  - português: Missal Romano, 3ª edição típica, tradução da CNBB (2023),
 *    com as aclamações da assembleia próprias do Brasil.
 */

const { gravuraCanon, faixaCanon, capitularCanon, filigranaMargem } = require('./ornamentos');
const { escapar } = require('../util');

/* ------------------------------------------------------------ peças ---- */

const rub = (t) => `<span class="rub">${t}</span>`;
const rubC = (t, classe = '') => `<p class="canon-rubrica${classe ? ` ${classe}` : ''}">${t}</p>`;
const texto = (html, classe = '') => `<p class="canon-texto${classe ? ` ${classe}` : ''}">${html}</p>`;
const secao = (t) => `<p class="canon-secao">${t}</p>`;
const cruz = '<span class="cruz-canon" title="Sinal da cruz">✠</span>';
const N = '<span class="n">N.</span>';
/** Parênteses vermelhos: o que se pode omitir. */
const par = (t) => `<span class="parens">(</span>${t}<span class="parens">)</span>`;
/**
 * Início de cada oração, como nas sacras: capitular lombarda vermelha de duas
 * linhas e o resto da primeira palavra em versaletes vermelhos.
 */
const ini = (t) => {
    const m = t.match(/^(\S)([^\s,:;.<]*)([\s\S]*)$/);
    return `${capitularCanon(m[1], 'pequena')}<span class="sr">${m[1]}</span><span class="primeira">${m[2]}</span>${m[3]}`;
};
const conclusao = (t) => `<p class="canon-conclusao">${par(t)}</p>`;
const aclamacao = (t) => `<p class="canon-aclamacao"><span class="r">℟.</span> ${t}</p>`;
/** Palavras do Senhor, como nas sacras: a abertura em preto e a fórmula em versais vermelhas. */
const consagracao = (abertura, linhas, fecho = '') => `
        ${abertura ? `<p class="sa-abertura">${abertura}</p>` : ""}
        <p class="sa-palavras">${linhas.join('<br>')}</p>
        ${fecho ? `<p class="sa-abertura sa-fecho">${fecho}</p>` : ''}`;
const misterio = (t) => `<p class="canon-misterio">${t}</p>`;
/**
 * Doxologia como sacra: no alto, um nicho gótico com um cálice verdadeiro
 * (Hungria, c. 1450–80; Cleveland Museum of Art, 1990.3.1, CC0) entre dois
 * letreiros; no campo, capitular lombarda e a primeira linha em versais vermelhas.
 */
const doxologia = (primeira, resto, [esquerda, direita]) => `
        <div class="sacra-altar sa-doxo">
            <div class="sa-doxo-topo">
                <p class="sa-letreiro">${esquerda}</p>
                <figure class="sa-arco sa-nicho"><img src="/static/canon/sacra-per-ipsum.webp" width="420" height="576" alt="Inicial P de «Per omnia sæcula sæculorum»: um sacerdote celebra a Missa, de mãos erguidas diante do altar; ao lado, um acólito" loading="lazy" decoding="async"></figure>
                <p class="sa-letreiro">${direita}</p>
            </div>
            <div class="sa-campo">
                <p class="canon-doxologia"><span class="sa-doxo-abre">${capitularCanon(primeira[0], 'linha')}<span class="sr">${primeira[0]}</span><span class="sa-caps">${primeira.slice(1)}</span></span>${resto.join('<br>')}</p>
            </div>
        </div>
        <p class="sa-credito">Inicial P de «Per omnia sæcula sæculorum», missal da catedral de Beauvais, c. 1300 — The Cleveland Museum of Art, domínio público (CC0).</p>`;
const dialogo = (v, r) => `<p class="canon-dialogo"><span class="r">℣.</span> ${v}</p>${aclamacao(r)}`;

/** Cordeiro de Deus: três invocações, a última com «dai-nos a paz». */
const agnus = ([a, b, c], ultima) => `
        <div class="canon-agnus">
            ${[c, c, ultima].map((fim, i) => `<p><span class="agnus-abre">${a}</span><br>${b}<br><span class="${i === 2 ? 'agnus-pax' : ''}">${fim}</span></p>`).join('')}
        </div>`;

/*
 * «Eis o Cordeiro de Deus» como sacra: o Cordeiro do Apocalipse, de uma folha
 * de Beato de Liébana (Espanha, c. 1180; Metropolitan Museum, 1991.232.1, CC0), num
 * nicho entre dois letreiros, como a iluminura da doxologia.
 */
const ecce = ({ letreiros: [esquerda, direita], abertura, linhas, fecho = '', rubrica, resposta }) => `
        <div class="sacra-altar sa-doxo sa-ecce">
            <div class="sa-doxo-topo">
                <p class="sa-letreiro">${esquerda}</p>
                <figure class="sa-arco sa-nicho"><img src="/static/canon/sacra-cordeiro.webp" width="420" height="579" alt="O Cordeiro ao pé da cruz, da qual pendem o Alfa e o Ômega, entre dois anjos" loading="lazy" decoding="async"></figure>
                <p class="sa-letreiro">${direita}</p>
            </div>
            <div class="sa-campo">
                ${consagracao(abertura, linhas, fecho)}
                <p class="sa-divisa" aria-hidden="true"></p>
                ${rubC(rubrica)}
                <p class="sa-resposta">${resposta}</p>
            </div>
        </div>
        <p class="sa-credito">O Cordeiro ao pé da cruz, folha de um Beato de Liébana (comentário ao Apocalipse), Espanha, c. 1180 — <a href="https://www.metmuseum.org/art/collection/search/466190" rel="noopener">The Metropolitan Museum of Art</a>, domínio público (CC0).</p>`;

/** Bênção final numa moldura de sacra, sem imagem. */
const bencao = (abertura, linhas) => `
        <div class="sacra-altar sa-bencao">
            <div class="sa-campo">
                <p class="sa-bencao-cruz" aria-hidden="true">✠</p>
                ${consagracao(abertura, linhas)}
            </div>
        </div>`;

const despedida = (v, r) => `
        <div class="sa-despedida">
            <p class="sa-palavras">${v.toUpperCase()}</p>
            <p class="sa-despedida-r"><span class="r">℟.</span> ${r}</p>
        </div>`;

const capitular = (letra, resto, html) => `${capitularCanon(letra)}<span class="sr">${letra}</span><span class="segunda">${resto}</span>${html}`;

/*
 * A consagração como uma sacra de altar: moldura, tríptico de arcos góticos com
 * iluminuras verdadeiras (Cleveland Museum of Art, domínio público CC0) e o
 * relato da instituição no campo de pergaminho.
 */
const ARCOS = [
    { img: 'sacra-gregorio', w: 600, h: 898, lado: 'lateral', alt: 'A Missa de São Gregório: Cristo aparece sobre o altar no momento da consagração' },
    { img: 'sacra-trindade', w: 600, h: 896, lado: 'central', alt: 'A Trindade: o Pai, de tiara, sustenta a cruz e oferece o Filho crucificado; entre eles, o Espírito Santo em forma de pomba' },
    { img: 'sacra-ceia', w: 480, h: 675, lado: 'lateral', alt: 'A Última Ceia: Cristo abençoa entre os apóstolos; no centro da mesa, o cálice dourado e o pão' }
];
const sacra = (conteudo) => `
        <div class="sacra-altar">
            <div class="sa-triptico">
                ${ARCOS.map((a) => `<figure class="sa-arco sa-${a.lado}"><img src="/static/canon/${a.img}.webp" width="${a.w}" height="${a.h}" alt="${a.alt}" loading="lazy" decoding="async"></figure>`).join('')}
            </div>
            <div class="sa-campo">${conteudo}</div>
        </div>
        <p class="sa-credito">A Missa de São Gregório, Hans Baldung, Estrasburgo, 1511 · A Trindade, Laurent Girardin, Lyon, c. 1460 · A Última Ceia, medalhão de esmalte, França, fim do séc. XV — The Cleveland Museum of Art, domínio público (CC0).</p>`;

/** Aclamação da assembleia (só no Missal do Brasil). */
const assembleia = (t) => `${rubC('A assembleia aclama:', 'canon-rubrica-fim')}${aclamacao(t)}`;

/*
 * Separação silábica do latim (os navegadores não hifenizam latim): insere
 * hífens discretos (&shy;) entre as sílabas das palavras longas, só no texto,
 * nunca dentro das etiquetas HTML.
 */
const VOGAL = /[aeiouyáéíóúýæœǽ]/i;
const MUDA_LIQUIDA = /^([bcdfgpt][lr]|ch|ph|th|qu)$/i;
function silabarPalavra(p) {
    if (p.length < 6) return p;
    const letras = [...p];
    const ehVogal = letras.map((c, i) => VOGAL.test(c) && !(/u/i.test(c) && i > 0 && /q/i.test(letras[i - 1])));
    const cortes = [];
    let i = 0;
    while (i < letras.length && !ehVogal[i]) i++;
    while (i < letras.length) {
        let j = i;
        while (j < letras.length && ehVogal[j]) j++;          // fim do grupo vocálico
        let k = j;
        while (k < letras.length && !ehVogal[k]) k++;         // consoantes até a próxima vogal
        if (k >= letras.length) break;
        const n = k - j;
        if (n === 1) cortes.push(j);
        else if (n >= 2) cortes.push(MUDA_LIQUIDA.test(letras[k - 2] + letras[k - 1]) ? k - 2 : k - 1);
        i = k;
    }
    const validos = cortes.filter((c) => c >= 2 && c <= letras.length - 2);
    let out = '';
    letras.forEach((c, idx) => { if (validos.includes(idx)) out += '&shy;'; out += c; });
    return out;
}
/* Rubricas ficam em português mesmo no texto latino: a silabação latina não lhes toca. */
const EM_PORTUGUES = /^<[a-z]+[^>]*\bclass="(?:rub|canon-rubrica|rubrica)\b/;
function silabar(html) {
    let fundo = 0;
    return html.split(/(<[^>]+>|&[#\w]+;)/).map((parte, i) => {
        if (i % 2) {
            if (parte[0] !== '<' || parte.startsWith('<!') || /\/>$/.test(parte) || /^<(br|img|input|hr|wbr)\b/i.test(parte)) return parte;
            if (fundo) fundo += parte[1] === '/' ? -1 : 1;
            else if (EM_PORTUGUES.test(parte)) fundo = 1;
            return parte;
        }
        return fundo ? parte : parte.replace(/[A-Za-zÀ-ÿæœǽÆŒ]+/g, silabarPalavra);
    }).join('');
}

/* ----------------------------------------------- próprios do dia ---- */

/** Domingo de Páscoa (algoritmo gregoriano anônimo), em ms UTC. */
function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(ano, mes - 1, dia);
}

/** Qual “Communicantes” usar hoje: próprio da festa, dos domingos (Brasil) ou o comum. */
function communicantesDoDia(data, nomeLiturgia, domingo) {
    const [a, m, d] = data.split('-').map(Number);
    const t = Date.UTC(a, m - 1, d);
    const nome = (nomeLiturgia || '').toLowerCase();
    const DIA = 864e5;
    if ((m === 12 && d >= 25) || (m === 1 && d === 1)) return 'natal';
    const p = pascoa(a);
    if (t >= p - DIA && t <= p + 7 * DIA) return 'pascoa';
    if (/epifania/.test(nome)) return 'epifania';
    if (/ascensão/.test(nome)) return 'ascensao';
    if (/pentecostes/.test(nome)) return 'pentecostes';
    if (domingo) return 'domingo';
    return null;
}

const COMMUNICANTES_PT = {
    comum: { rotulo: '', inicio: 'Em comunhão com toda a Igreja, celebramos em primeiro lugar a memória da Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,' },
    domingo: { rotulo: 'Para os domingos', inicio: 'Em comunhão com toda a Igreja, celebramos o glorioso dia em que o Senhor venceu a morte e nos tornou participantes de sua vida imortal. Veneramos em primeiro lugar a memória da Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,' },
    natal: { rotulo: 'No Natal do Senhor e durante a oitava', inicio: `Em comunhão com toda a Igreja, celebramos ${par('a noite santíssima')} o dia santíssimo, em que Maria, intacta em sua virgindade, deu à luz o Salvador do mundo. Veneramos em primeiro lugar a memória da mesma Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,` },
    epifania: { rotulo: 'Na Epifania do Senhor', inicio: 'Em comunhão com toda a Igreja, celebramos o dia santíssimo, em que vosso Filho unigênito, eterno convosco na glória, se manifestou visivelmente em nossa carne. Veneramos em primeiro lugar a memória da Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,' },
    pascoa: { rotulo: 'Da Vigília Pascal até o 2º domingo da Páscoa', inicio: `Em comunhão com toda a Igreja, celebramos ${par('a noite santíssima')} o dia santíssimo da Ressurreição de nosso Senhor Jesus Cristo segundo a carne. Veneramos em primeiro lugar a memória da Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,` },
    ascensao: { rotulo: 'Na Ascensão do Senhor', inicio: 'Em comunhão com toda a Igreja, celebramos o dia santíssimo em que Nosso Senhor, vosso Filho unigênito, elevou à vossa direita na glória a nossa frágil natureza humana. Veneramos em primeiro lugar a memória da Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,' },
    pentecostes: { rotulo: 'Em Pentecostes', inicio: 'Em comunhão com toda a Igreja, celebramos o dia santíssimo de Pentecostes em que o Espírito Santo, em línguas de fogo, se manifestou aos Apóstolos. Veneramos em primeiro lugar a memória da mesma Mãe de nosso Deus e Senhor Jesus Cristo, a gloriosa sempre Virgem Maria,' }
};

const COMMUNICANTES_LA = {
    comum: { rotulo: '', inicio: 'Communicántes, et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis Dei et Dómini nostri Iesu Christi:' },
    natal: { rotulo: 'In Nativitate Domini et per octavam', inicio: `Communicántes, et ${par('noctem sacratíssimam')} diem sacratíssimum celebrántes, ${par('qua')} quo beátæ Maríæ intemeráta virgínitas huic mundo édidit Salvatórem: sed et memóriam venerántes, in primis eiúsdem gloriósæ semper Vírginis Maríæ, Genetrícis eiúsdem Dei et Dómini nostri Iesu Christi:` },
    epifania: { rotulo: 'In Epiphania Domini', inicio: 'Communicántes, et diem sacratíssimum celebrántes, quo Unigénitus tuus, in tua tecum glória coætérnus, in veritáte carnis nostræ visibíliter corporális appáruit: sed et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis eiúsdem Dei et Dómini nostri Iesu Christi:' },
    pascoa: { rotulo: 'A Missa Vigiliæ paschalis usque ad dominicam II Paschæ', inicio: `Communicántes, et ${par('noctem sacratíssimam')} diem sacratíssimum celebrántes Resurrectiónis Dómini nostri Iesu Christi secúndum carnem: sed et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis eiúsdem Dei et Dómini nostri Iesu Christi:` },
    ascensao: { rotulo: 'In Ascensione Domini', inicio: 'Communicántes, et diem sacratíssimum celebrántes, quo Dóminus noster, unigénitus Fílius tuus, unítam sibi fragilitátis nostræ substántiam in glóriæ tuæ déxtera collocávit: sed et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis eiúsdem Dei et Dómini nostri Iesu Christi:' },
    pentecostes: { rotulo: 'In dominica Pentecostes', inicio: 'Communicántes, et diem sacratíssimum Pentecóstes celebrántes, quo Spíritus Sanctus Apóstolis in ígneis linguis appáruit: sed et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis Dei et Dómini nostri Iesu Christi:' }
};

/* ------------------------------------------------- Cânon: português ---- */

function canonPt(proprio) {
    const comm = COMMUNICANTES_PT[proprio] || COMMUNICANTES_PT.comum;
    const pascal = proprio === 'pascoa';
    return `
        <p class="canon-sub">Oração Eucarística I ou Cânon Romano</p>
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('P', 'ai', ` de misericórdia, a quem sobem nossos louvores, suplicantes, vos rogamos e pedimos por Jesus Cristo, vosso Filho e Senhor nosso, ${rub('une as mãos e traça o sinal da cruz, ao mesmo tempo que sobre o pão e o cálice, dizendo:')} que aceiteis e abençoeis ${cruz} estes dons, estas oferendas, este sacrifício puro e santo, ${rub('de braços abertos, prossegue:')} que oferecemos, antes de tudo, pela vossa Igreja santa e católica: concedei-lhe paz e proteção, unindo-a num só corpo e governando-a por toda a terra, em comunhão com o vosso servo o Papa ${N}, o nosso Bispo ${N}, e todos os que guardam a fé católica que receberam dos Apóstolos.`))}
            ${assembleia('Abençoai nossa oferenda, ó Senhor!')}
        </div>

        ${secao('Memento dos vivos')}
        ${texto(`${ini('Lembrai-vos')}, ó Pai, dos vossos filhos e filhas ${N} ${N} ${rub('Une as mãos e reza por alguns momentos em silêncio por aqueles que quer recordar. De braços abertos, prossegue:')} e de todos os que circundam este altar, dos quais conheceis a fé e a dedicação ao vosso serviço. Por eles nós vos oferecemos e também eles vos oferecem este sacrifício de louvor por si e por todos os seus, e elevam a vós as suas preces, Deus eterno, vivo e verdadeiro, para alcançar o perdão de suas faltas, a segurança em suas vidas e a salvação que esperam.`)}
        ${assembleia('Lembrai-vos, ó Pai, de vossos filhos!')}

        ${secao(`Infra actionem${comm.rotulo ? ` <span class="canon-secao-dia">· ${comm.rotulo}</span>` : ''}`)}
        ${texto(`${ini(comm.inicio)} a de seu esposo São José, e também a dos Santos Apóstolos e Mártires: Pedro e Paulo, André, ${par('Tiago e João, Tomé, Tiago e Filipe, Bartolomeu e Mateus, Simão e Tadeu, Lino, Cleto, Clemente, Sisto, Cornélio e Cipriano, Lourenço e Crisógono, João e Paulo, Cosme e Damião')} e a de todos os vossos Santos. Por seus méritos e preces concedei-nos sem cessar a vossa proteção.`)}
        ${conclusao('Por Cristo, nosso Senhor. Amém.')}
        ${assembleia('Em comunhão com os vossos Santos vos louvamos!')}

        ${rubC('O sacerdote, com os braços abertos, continua:')}
        ${pascal ? secao('<span class="canon-secao-dia">Da Vigília Pascal até o 2º domingo da Páscoa</span>') : ''}
        ${texto(pascal
        ? `${ini('Aceitai')}, ó Pai, com bondade, a oblação dos vossos servos e de toda a vossa família; nós a oferecemos também por aqueles que vos dignastes regenerar pela água e pelo Espírito Santo, concedendo-lhes a remissão de todos os pecados. Dai aos nossos dias a vossa paz, livrai-nos da condenação eterna e acolhei-nos entre os vossos eleitos.`
        : `${ini('Aceitai')}, ó Pai, com bondade, a oblação dos vossos servos e de toda a vossa família; dai-nos sempre a vossa paz, livrai-nos da condenação eterna e acolhei-nos entre os vossos eleitos.`)}
        ${rubC('Une as mãos.')}
        ${conclusao('Por Cristo, nosso Senhor. Amém.')}

        ${rubC('Estendendo as mãos sobre as oferendas, diz:')}
        ${texto(`${ini('Dignai-vos')}, ó Pai, aceitar, abençoar e santificar estas oferendas; recebei-as como sacrifício espiritual perfeito, a fim de que se tornem para nós o Corpo e o Sangue de vosso amado Filho, nosso Senhor Jesus Cristo.`)}
        ${rubC('Une as mãos.')}
        ${assembleia('Enviai o vosso Espírito Santo!')}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível, como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Na')} véspera de sua paixão, ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} ele tomou o pão em suas santas e veneráveis mãos, ${rub('eleva os olhos,')} elevou os olhos ao céu, a vós, ó Pai todo-poderoso, pronunciou a bênção de ação de graças, partiu o pão e o deu a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E COMEI:', ['ISTO É O MEU CORPO,', 'QUE SERÁ ENTREGUE POR VÓS.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Do')} mesmo modo, no fim da Ceia, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} ele tomou este precioso cálice em suas santas e veneráveis mãos, pronunciou novamente a bênção de ação de graças e o deu a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E BEBEI:', ['ESTE É O CÁLICE DO MEU SANGUE,', 'O SANGUE DA NOVA E ETERNA ALIANÇA,', 'QUE SERÁ DERRAMADO', 'POR VÓS E POR TODOS', 'PARA REMISSÃO DOS PECADOS.'], 'FAZEI ISTO EM MEMÓRIA DE MIM.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mistério da fé!')}
        ${assembleia('Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé e do amor!')}
        ${assembleia('Todas as vezes que comemos deste pão e bebemos deste cálice, anunciamos, Senhor, a vossa morte, enquanto esperamos a vossa vinda!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé para a salvação do mundo!')}
        ${assembleia('Salvador do mundo, salvai-nos, vós que nos libertastes pela cruz e ressurreição.')}

        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Celebrando')}, pois, a memória da bem-aventurada paixão do vosso Filho, da sua ressurreição dentre os mortos e gloriosa ascensão aos céus, nós, vossos servos, e também vosso povo santo, vos oferecemos, ó Pai, dentre os bens que nos destes, o sacrifício puro, santo e imaculado, Pão santo da vida eterna e Cálice da perpétua salvação.`)}
        ${texto(`${ini('Recebei')}, ó Pai, com olhar benigno, esta oferta, como recebestes os dons do justo Abel, o sacrifício de nosso patriarca Abraão e a oblação pura e santa do sumo sacerdote Melquisedeque.`)}
        ${assembleia('Aceitai, ó Senhor, a nossa oferta!')}

        ${rubC('Une as mãos e, inclinando-se, diz:')}
        ${texto(`${ini('Suplicantes')}, vos pedimos, ó Deus onipotente, que esta nossa oferenda seja levada à vossa presença, no altar do céu, pelas mãos do vosso santo Anjo, para que todos nós, participando deste altar pela comunhão do santíssimo Corpo e Sangue do vosso Filho, ${rub('ergue-se e faz sobre si o sinal da cruz, dizendo:')} sejamos repletos de todas as graças e bênçãos do céu.`)}
        ${rubC('Une as mãos.')}
        ${conclusao('Por Cristo, nosso Senhor. Amém.')}
        ${assembleia('O Espírito nos una num só corpo!')}

        ${secao('Memento dos mortos')}
        ${rubC('De braços abertos, diz:')}
        ${texto(`${ini('Lembrai-vos')}, ó Pai, dos vossos filhos e filhas ${N} ${N} que nos precederam com o sinal da fé e dormem o sono da paz.`)}
        ${rubC('Une as mãos e, em silêncio, reza brevemente pelos defuntos que deseja recordar. De braços abertos, prossegue:')}
        ${texto('A eles, e a todos os que descansam no Cristo, concedei o repouso, a luz e a paz.')}
        ${rubC('Une as mãos.')}
        ${conclusao('Por Cristo, nosso Senhor. Amém.')}
        ${assembleia('Concedei-lhes, ó Senhor, a luz eterna!')}

        ${rubC('Bate no peito, dizendo:')}
        ${texto(`${ini('E')} a todos nós pecadores, ${rub('e, de braços abertos, prossegue:')} que esperamos na vossa infinita misericórdia, concedei, não por nossos méritos, mas por vossa bondade, o convívio dos Apóstolos e Mártires: João Batista e Estêvão, Matias e Barnabé, ${par('Inácio, Alexandre, Marcelino e Pedro, Felicidade e Perpétua, Águeda e Luzia, Inês, Cecília, Anastácia')} e de todos os vossos Santos.`)}
        ${rubC('Une as mãos:')}
        ${texto('Por Cristo, nosso Senhor.')}
        ${rubC('E prossegue:')}
        ${texto(`${ini('Por')} ele não cessais de criar e santificar, vivificar, abençoar estes bens e distribuí-los entre nós.`)}

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('POR CRISTO, COM CRISTO, E EM CRISTO,', ['a vós, Deus Pai todo-poderoso,', 'na unidade do Espírito Santo,', 'toda a honra e toda a glória,', 'por todos os séculos dos séculos.'], ['Toda a honra', 'e toda a glória'])}
        ${assembleia('Amém.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Obedientes</p>`;
}

/* ----------------------------------------------------- Cânon: latim ---- */

function canonLa(proprio) {
    const comm = COMMUNICANTES_LA[proprio] || COMMUNICANTES_LA.comum;
    const pascal = proprio === 'pascoa';
    return silabar(`
        <p class="canon-sub">Prex Eucharistica I, seu Canon Romanus</p>
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('T', 'e', ` ígitur, clementíssime Pater, per Iesum Christum, Fílium tuum, Dóminum nostrum, súpplices rogámus ac pétimus, ${rub('une as mãos e diz:')} uti accépta hábeas ${rub('traça o sinal da cruz, ao mesmo tempo sobre o pão e o cálice, dizendo:')} et benedícas ${cruz} hæc dona, hæc múnera, hæc sancta sacrifícia illibáta, ${rub('de braços abertos, prossegue:')} in primis, quæ tibi offérimus pro Ecclésia tua sancta cathólica: quam pacificáre, custodíre, adunáre et régere dignéris toto orbe terrárum: una cum fámulo tuo Papa nostro ${N} et Antístite nostro ${N} et ómnibus orthodóxis atque cathólicæ et apostólicæ fídei cultóribus.`))}
        </div>

        ${secao('Commemoratio pro vivis')}
        ${texto(`${ini('Meménto')}, Dómine, famulórum famularúmque tuárum ${N} et ${N} ${rub('Une as mãos e reza por alguns momentos em silêncio por aqueles que quer recordar. De braços abertos, prossegue:')} et ómnium circumstántium, quorum tibi fides cógnita est et nota devótio, pro quibus tibi offérimus: vel qui tibi ófferunt hoc sacrifícium laudis, pro se suísque ómnibus: pro redemptióne animárum suárum, pro spe salútis et incolumitátis suæ: tibíque reddunt vota sua ætérno Deo, vivo et vero.`)}

        ${secao(`Infra Actionem${comm.rotulo ? ` <span class="canon-secao-dia">· ${comm.rotulo}</span>` : ''}`)}
        ${texto(`${ini(comm.inicio)} sed et beáti Ioseph, eiúsdem Vírginis Sponsi, et beatórum Apostolórum ac Mártyrum tuórum, Petri et Pauli, Andréæ, ${par('Iacóbi, Ioánnis, Thomæ, Iacóbi, Philíppi, Bartholomǽi, Matthǽi, Simónis et Thaddǽi: Lini, Cleti, Cleméntis, Xysti, Cornélii, Cypriáni, Lauréntii, Chrysógoni, Ioánnis et Pauli, Cosmæ et Damiáni')} et ómnium Sanctórum tuórum; quorum méritis precibúsque concédas, ut in ómnibus protectiónis tuæ muniámur auxílio.`)}
        ${conclusao('Per Christum Dóminum nostrum. Amen.')}

        ${rubC('De braços abertos, prossegue:')}
        ${pascal ? secao('<span class="canon-secao-dia">A Missa Vigiliæ paschalis usque ad dominicam II Paschæ</span>') : ''}
        ${texto(pascal
        ? `${ini('Hanc')} ígitur oblatiónem servitútis nostræ, sed et cunctæ famíliæ tuæ, quam tibi offérimus pro his quoque, quos regeneráre dignátus es ex aqua et Spíritu Sancto, tríbuens eis remissiónem ómnium peccatórum, quǽsumus, Dómine, ut placátus accípias: diésque nostros in tua pace dispónas, atque ab ætérna damnatióne nos éripi et in electórum tuórum iúbeas grege numerári.`
        : `${ini('Hanc')} ígitur oblatiónem servitútis nostræ, sed et cunctæ famíliæ tuæ, quǽsumus, Dómine, ut placátus accípias: diésque nostros in tua pace dispónas, atque ab ætérna damnatióne nos éripi et in electórum tuórum iúbeas grege numerári.`)}
        ${rubC('Une as mãos.')}
        ${conclusao('Per Christum Dóminum nostrum. Amen.')}

        ${rubC('Estendendo as mãos sobre as oferendas, diz:')}
        ${texto(`${ini('Quam')} oblatiónem tu, Deus, in ómnibus, quǽsumus, benedíctam, adscríptam, ratam, rationábilem, acceptabilémque fácere dignéris: ut nobis Corpus et Sanguis fiat dilectíssimi Fílii tui, Dómini nostri Iesu Christi.`)}
        ${rubC('Une as mãos.')}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível, como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Qui')}, prídie quam paterétur, ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} accépit panem in sanctas ac venerábiles manus suas, ${rub('eleva os olhos,')} et elevátis óculis in cælum ad te Deum Patrem suum omnipoténtem, tibi grátias agens benedíxit, fregit, dedítque discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et manducáte ex hoc omnes:', ['HOC EST ENIM CORPUS MEUM,', 'QUOD PRO VOBIS TRADÉTUR.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca-a na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Símili')} modo, postquam cenátum est, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} accípiens et hunc præclárum cálicem in sanctas ac venerábiles manus suas, item tibi grátias agens benedíxit, dedítque discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et bíbite ex eo omnes:', ['HIC EST ENIM CALIX SÁNGUINIS MEI', 'NOVI ET ÆTÉRNI TESTAMÉNTI,', 'QUI PRO VOBIS ET PRO MULTIS EFFUNDÉTUR', 'IN REMISSIÓNEM PECCATÓRUM.'], 'Hoc fácite in meam commemoratiónem.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mystérium fídei.')}
        ${rubC('E o povo prossegue, aclamando:', 'canon-rubrica-fim')}
        ${aclamacao('Mortem tuam annuntiámus, Dómine, et tuam resurrectiónem confitémur, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Quotiescúmque manducámus panem hunc et cálicem bíbimus, mortem tuam annuntiámus, Dómine, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Salvátor mundi, salva nos, qui per crucem et resurrectiónem tuam liberásti nos.')}

        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Unde')} et mémores, Dómine, nos servi tui, sed et plebs tua sancta, eiúsdem Christi, Fílii tui, Dómini nostri, tam beátæ passiónis, necnon et ab ínferis resurrectiónis, sed et in cælos gloriósæ ascensiónis: offérimus præcláræ maiestáti tuæ de tuis donis ac datis hóstiam puram, hóstiam sanctam, hóstiam immaculátam, Panem sanctum vitæ ætérnæ et Cálicem salútis perpétuæ.`)}
        ${texto(`${ini('Supra')} quæ propítio ac seréno vultu respícere dignéris: et accépta habére, sícuti accépta habére dignátus es múnera púeri tui iusti Abel, et sacrifícium Patriárchæ nostri Abrahæ, et quod tibi óbtulit summus sacérdos tuus Melchísedech, sanctum sacrifícium, immaculátam hóstiam.`)}

        ${rubC('Une as mãos e, inclinando-se, diz:')}
        ${texto(`${ini('Súpplices')} te rogámus, omnípotens Deus: iube hæc perférri per manus sancti Angeli tui in sublíme altáre tuum, in conspéctu divínæ maiestátis tuæ; ut, quotquot ex hac altáris participatióne sacrosánctum Fílii tui Corpus et Sánguinem sumpsérimus, ${rub('ergue-se e faz sobre si o sinal da cruz, dizendo:')} omni benedictióne cælésti et grátia repleámur.`)}
        ${rubC('Une as mãos.')}
        ${conclusao('Per Christum Dóminum nostrum. Amen.')}

        ${secao('Commemoratio pro defunctis')}
        ${rubC('De braços abertos, diz:')}
        ${texto(`${ini('Meménto')} étiam, Dómine, famulórum famularúmque tuárum ${N} et ${N}, qui nos præcessérunt cum signo fídei, et dórmiunt in somno pacis.`)}
        ${rubC('Une as mãos e, em silêncio, reza brevemente pelos defuntos que deseja recordar. De braços abertos, prossegue:')}
        ${texto('Ipsis, Dómine, et ómnibus in Christo quiescéntibus, locum refrigérii, lucis et pacis, ut indúlgeas, deprecámur.')}
        ${rubC('Une as mãos.')}
        ${conclusao('Per Christum Dóminum nostrum. Amen.')}

        ${rubC('Bate no peito, dizendo:')}
        ${texto(`${ini('Nobis')} quoque peccatóribus fámulis tuis, ${rub('e, de braços abertos, prossegue:')} de multitúdine miseratiónum tuárum sperántibus, partem áliquam et societátem donáre dignéris cum tuis sanctis Apóstolis et Martýribus: cum Ioánne, Stéphano, Matthía, Bárnaba, ${par('Ignátio, Alexándro, Marcellíno, Petro, Felicitáte, Perpétua, Agatha, Lúcia, Agnéte, Cæcília, Anastásia')} et ómnibus Sanctis tuis: intra quorum nos consórtium, non æstimátor mériti, sed véniæ, quǽsumus, largítor admítte.`)}
        ${rubC('Une as mãos.')}
        ${texto('Per Christum Dóminum nostrum.')}
        ${rubC('E prossegue:')}
        ${texto(`${ini('Per')} quem hæc ómnia, Dómine, semper bona creas, sanctíficas, vivíficas, benedícis, et præstas nobis.`)}

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('PER IPSUM, ET CUM IPSO, ET IN IPSO,', ['est tibi Deo Patri omnipoténti,', 'in unitáte Spíritus Sancti,', 'omnis honor et glória', 'per ómnia sǽcula sæculórum.'], ['Omnis honor', 'et glória'])}
        ${rubC('O povo aclama:', 'canon-rubrica-fim')}
        ${aclamacao('Amen.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Præcéptis</p>`);
}

/* ------------------------------------------ Rito da Comunhão (Pai-Nosso) ---- */

function comunhaoPt() {
    const monicoes = [
        'Rezemos, com amor e confiança, a oração que o Senhor Jesus nos ensinou:',
        'Somos chamados filhos de Deus e realmente o somos, por isso, podemos rezar confiantes:',
        'O Senhor nos comunicou o seu Espírito. Com a confiança e a liberdade de filhos e filhas, digamos juntos:',
        'O banquete da Eucaristia é sinal de reconciliação e vínculo de união fraterna. Unidos como irmãos e irmãs, rezemos, juntos, como o Senhor nos ensinou:',
        'Guiados pelo Espírito de Jesus e iluminados pela sabedoria do Evangelho, ousamos dizer:',
        'Guiados pelo Espírito Santo, que ora em nós e por nós, elevemos as mãos ao Pai e rezemos juntos a oração que o próprio Jesus nos ensinou:'
    ];
    return `
        <p class="canon-sub">Rito da Comunhão · Oração do Senhor</p>
        ${rubC('<span class="n-item">124.</span> Tendo colocado o cálice e a patena sobre o altar, o sacerdote diz, de mãos unidas:')}
        ${texto(`${ini('Obedientes')} à palavra do Salvador e formados por seu divino ensinamento, ousamos dizer:`)}
        <details class="canon-outras">
            <summary>Outras monições</summary>
            ${monicoes.map((m) => `${rubC('Ou:', 'canon-ou')}${texto(m)}`).join('')}
        </details>
        ${rubC('O sacerdote abre os braços e prossegue com o povo:')}
        <div class="canon-corpo">
            ${texto(capitular('P', 'ai', ' nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal.'), 'canon-pater')}
        </div>
        ${rubC('<span class="n-item">125.</span> O sacerdote prossegue sozinho, de braços abertos:')}
        ${texto(`${ini('Livrai-nos')} de todos os males, ó Pai, e dai-nos hoje a vossa paz. Ajudados pela vossa misericórdia, sejamos sempre livres do pecado e protegidos de todos os perigos, enquanto aguardamos a feliz esperança e a vinda do nosso Salvador, Jesus Cristo.`)}
        ${rubC('O sacerdote une as mãos. O povo conclui a oração, aclamando:', 'canon-rubrica-fim')}
        ${aclamacao('Vosso é o reino, o poder e a glória para sempre.')}

        ${secao('Rito da Paz')}
        ${rubC('<span class="n-item">126.</span> O sacerdote, de braços abertos, diz em voz alta:')}
        ${texto(`${ini('Senhor')} Jesus Cristo, dissestes aos vossos Apóstolos: Eu vos deixo a paz, eu vos dou a minha paz. Não olheis os nossos pecados, mas a fé que anima vossa Igreja; dai-lhe, segundo o vosso desejo, a paz e a unidade. ${rub('Une as mãos e conclui:')} Vós, que sois Deus, com o Pai e o Espírito Santo.`)}
        ${aclamacao('Amém.')}
        ${rubC('<span class="n-item">127.</span> O sacerdote, voltado para o povo, estendendo e unindo as mãos, acrescenta:')}
        ${dialogo('A paz do Senhor esteja sempre convosco.', 'O amor de Cristo nos uniu.')}
        ${rubC('<span class="n-item">128.</span> Em seguida, se for oportuno, o diácono ou o sacerdote diz:')}
        ${texto('Irmãos e irmãs, saudai-vos em Cristo Jesus.', 'canon-formula')}
        <details class="canon-outras">
            <summary>Outros convites</summary>
            ${['Como filhos e filhas do Deus da paz, saudai-vos com um gesto de comunhão fraterna.',
               'Em Jesus, que nos tornou todos irmãos e irmãs, saudai-vos com um sinal de reconciliação e de paz.',
               'No Espírito de Cristo ressuscitado, saudai-vos com um sinal de paz.'].map((m) => `${rubC('Ou:', 'canon-ou')}${texto(m, 'canon-formula')}`).join('')}
        </details>
        ${rubC('E todos, segundo o costume do lugar, manifestam uns aos outros a paz, a comunhão e a caridade; o sacerdote dá a paz ao diácono ou ao ministro.')}

        ${secao('Fração do Pão')}
        ${rubC('<span class="n-item">129.</span> Em seguida, o sacerdote parte o pão consagrado sobre a patena e coloca um pedaço no cálice, rezando em silêncio:')}
        ${texto(`${ini('Esta')} união do Corpo e do Sangue de Jesus, o Cristo e Senhor nosso, que vamos receber, nos faça participar da vida eterna.`, 'canon-secreta')}
        ${rubC('<span class="n-item">130.</span> Enquanto isso, canta-se ou recita-se:')}
        ${agnus(['Cordeiro de Deus,', 'que tirais o pecado do mundo,', 'tende piedade de nós.'], 'dai-nos a paz.')}
        ${rubC('Essas palavras podem ser repetidas ainda mais vezes, se a fração do pão se prolongar. Contudo, na última vez se diz: dai-nos a paz.')}
        ${rubC('<span class="n-item">131.</span> O sacerdote, de mãos unidas, reza em silêncio:')}
        ${texto(`${ini('Senhor')} Jesus Cristo, Filho do Deus vivo, que, cumprindo a vontade do Pai e agindo com o Espírito Santo, pela vossa morte destes vida ao mundo, livrai-me por este vosso santíssimo Corpo e Sangue dos meus pecados e de todo mal; dai-me cumprir sempre a vossa vontade e jamais separar-me de vós.`, 'canon-secreta')}
        ${rubC('Ou:', 'canon-ou')}
        ${texto('Senhor Jesus Cristo, o vosso Corpo e o vosso Sangue, que vou receber, não se tornem causa de juízo e condenação; mas, por vossa bondade, sejam proteção e remédio para minha vida.', 'canon-secreta')}

        ${rubC('<span class="n-item">132.</span> O sacerdote faz genuflexão, toma a hóstia na mão e, elevando-a um pouco sobre a patena ou sobre o cálice, diz em voz alta, voltado para o povo:')}
        ${ecce({
            letreiros: ['Eis o Cordeiro', 'de Deus'],
            abertura: 'Felizes os convidados para a Ceia do Senhor.',
            linhas: ['EIS O CORDEIRO DE DEUS,', 'QUE TIRA O PECADO DO MUNDO.'],
            rubrica: 'E acrescenta, com o povo, uma só vez:',
            resposta: 'Senhor, eu não sou digno(a) de que entreis em minha morada, mas dizei uma palavra e serei salvo(a).'
        })}
        <details class="canon-outras">
            <summary>Outras fórmulas antes de «Eis o Cordeiro de Deus»</summary>
            ${['Quem come minha carne e bebe meu sangue permanece em mim e eu nele.',
               'Provai e vede como o Senhor é bom; feliz de quem nele encontra seu refúgio.',
               'Eu sou o Pão vivo, que desceu do céu; se alguém come deste Pão, viverá eternamente.',
               'Felizes os convidados para o banquete nupcial do Cordeiro.'].map((m) => `${rubC('Ou:', 'canon-ou')}${texto(m, 'canon-formula')}`).join('')}
        </details>

        ${secao('Comunhão')}
        ${rubC('<span class="n-item">133.</span> O sacerdote, voltado para o altar, reza em silêncio:')}
        ${texto('O Corpo de Cristo me guarde para a vida eterna.', 'canon-secreta')}
        ${rubC('E reverentemente comunga o Corpo de Cristo. Depois, segura o cálice e reza em silêncio:')}
        ${texto('O Sangue de Cristo me guarde para a vida eterna.', 'canon-secreta')}
        ${rubC('E reverentemente comunga o Sangue de Cristo.')}
        ${rubC('<span class="n-item">134.</span> Em seguida, toma a patena ou o cibório, aproxima-se dos que vão comungar e mostra a hóstia um pouco elevada a cada um deles, dizendo:')}
        ${dialogo('O Corpo de Cristo.', 'Amém.')}
        ${rubC('E comunga. O diácono ou o ministro extraordinário da distribuição da sagrada Comunhão, ao distribuir a sagrada Comunhão, procede do mesmo modo.')}
        ${rubC('<span class="n-item">135.</span> Se houver Comunhão sob as duas espécies, observe-se o rito prescrito em seu lugar.')}
        ${rubC('<span class="n-item">136.</span> Enquanto o sacerdote comunga o Corpo de Cristo, inicia-se o canto da Comunhão.')}`;
}

function comunhaoLa() {
    return silabar(`
        <p class="canon-sub">Ritus Communionis · Oratio dominica</p>
        ${rubC('<span class="n-item">124.</span> Tendo colocado o cálice e a patena sobre o altar, o sacerdote diz, de mãos unidas:')}
        ${texto(`${ini('Præcéptis')} salutáribus móniti, et divína institutióne formáti, audémus dícere:`)}
        ${rubC('O sacerdote abre os braços e prossegue com o povo:')}
        <div class="canon-corpo">
            ${texto(capitular('P', 'ater', ' noster, qui es in cælis: sanctificétur nomen tuum; advéniat regnum tuum; fiat volúntas tua, sicut in cælo, et in terra. Panem nostrum cotidiánum da nobis hódie; et dimítte nobis débita nostra, sicut et nos dimíttimus debitóribus nostris; et ne nos indúcas in tentatiónem; sed líbera nos a malo.'), 'canon-pater')}
        </div>
        ${rubC('<span class="n-item">125.</span> O sacerdote prossegue sozinho, de braços abertos:')}
        ${texto(`${ini('Líbera')} nos, quǽsumus, Dómine, ab ómnibus malis, da propítius pacem in diébus nostris, ut, ope misericórdiæ tuæ adiúti, et a peccáto simus semper líberi et ab omni perturbatióne secúri: exspectántes beátam spem et advéntum Salvatóris nostri Iesu Christi.`)}
        ${rubC('O sacerdote une as mãos. O povo conclui a oração, aclamando:', 'canon-rubrica-fim')}
        ${aclamacao('Quia tuum est regnum, et potéstas, et glória in sǽcula.')}

        ${secao('Ritus pacis')}
        ${rubC('<span class="n-item">126.</span> O sacerdote, de braços abertos, diz em voz alta:')}
        ${texto(`${ini('Dómine')} Iesu Christe, qui dixísti Apóstolis tuis: Pacem relínquo vobis, pacem meam do vobis: ne respícias peccáta nostra, sed fidem Ecclésiæ tuæ; eámque secúndum voluntátem tuam pacificáre et coadunáre dignéris. ${rub('Une as mãos.')} Qui vivis et regnas in sǽcula sæculórum.`)}
        ${aclamacao('Amen.')}
        ${rubC('<span class="n-item">127.</span> O sacerdote, voltado para o povo, estendendo e unindo as mãos, acrescenta:')}
        ${dialogo('Pax Dómini sit semper vobíscum.', 'Et cum spíritu tuo.')}
        ${rubC('<span class="n-item">128.</span> Em seguida, se for oportuno, o diácono ou o sacerdote diz:')}
        ${texto('Offérte vobis pacem.', 'canon-formula')}
        ${rubC('E todos, segundo o costume do lugar, manifestam uns aos outros a paz, a comunhão e a caridade; o sacerdote dá a paz ao diácono ou ao ministro.')}

        ${secao('Fractio panis')}
        ${rubC('<span class="n-item">129.</span> Em seguida, o sacerdote parte o pão consagrado sobre a patena e coloca um pedaço no cálice, rezando em silêncio:')}
        ${texto(`${ini('Hæc')} commíxtio Córporis et Sánguinis Dómini nostri Iesu Christi fiat accipiéntibus nobis in vitam ætérnam.`, 'canon-secreta')}
        ${rubC('<span class="n-item">130.</span> Enquanto isso, canta-se ou recita-se:')}
        ${agnus(['Agnus Dei,', 'qui tollis peccáta mundi:', 'miserére nobis.'], 'dona nobis pacem.')}
        ${rubC('Essas palavras podem ser repetidas ainda mais vezes, se a fração do pão se prolongar. Contudo, na última vez se diz: dona nobis pacem.')}
        ${rubC('<span class="n-item">131.</span> O sacerdote, de mãos unidas, reza em silêncio:')}
        ${texto(`${ini('Dómine')} Iesu Christe, Fili Dei vivi, qui ex voluntáte Patris, cooperánte Spíritu Sancto, per mortem tuam mundum vivificásti: líbera me per hoc sacrosánctum Corpus et Sánguinem tuum ab ómnibus iniquitátibus meis et univérsis malis: et fac me tuis semper inhærére mandátis, et a te numquam separári permíttas.`, 'canon-secreta')}
        ${rubC('Ou:', 'canon-ou')}
        ${texto('Percéptio Córporis et Sánguinis tui, Dómine Iesu Christe, non mihi provéniat in iudícium et condemnatiónem: sed pro tua pietáte prosit mihi ad tutaméntum mentis et córporis, et ad medélam percipiéndam.', 'canon-secreta')}

        ${rubC('<span class="n-item">132.</span> O sacerdote faz genuflexão, toma a hóstia na mão e, elevando-a um pouco sobre a patena ou sobre o cálice, diz em voz alta, voltado para o povo:')}
        ${ecce({
            letreiros: ['Ecce Agnus', 'Dei'],
            abertura: '',
            linhas: ['ECCE AGNUS DEI,', 'ECCE QUI TOLLIT', 'PECCÁTA MUNDI.'],
            fecho: 'Beáti qui ad cenam Agni vocáti sunt.',
            rubrica: 'E acrescenta, com o povo, uma só vez:',
            resposta: 'Dómine, non sum dignus, ut intres sub téctum meum, sed tantum dic verbo, et sanábitur ánima mea.'
        })}

        ${secao('Communio')}
        ${rubC('<span class="n-item">133.</span> O sacerdote, voltado para o altar, reza em silêncio:')}
        ${texto('Corpus Christi custódiat me in vitam ætérnam.', 'canon-secreta')}
        ${rubC('E reverentemente comunga o Corpo de Cristo. Depois, segura o cálice e reza em silêncio:')}
        ${texto('Sanguis Christi custódiat me in vitam ætérnam.', 'canon-secreta')}
        ${rubC('E reverentemente comunga o Sangue de Cristo.')}
        ${rubC('<span class="n-item">134.</span> Em seguida, toma a patena ou o cibório, aproxima-se dos que vão comungar e mostra a hóstia um pouco elevada a cada um deles, dizendo:')}
        ${dialogo('Corpus Christi.', 'Amen.')}
        ${rubC('E comunga. O diácono ou o ministro extraordinário da distribuição da sagrada Comunhão, ao distribuir a sagrada Comunhão, procede do mesmo modo.')}
        ${rubC('<span class="n-item">135.</span> Se houver Comunhão sob as duas espécies, observe-se o rito prescrito em seu lugar.')}
        ${rubC('<span class="n-item">136.</span> Enquanto o sacerdote comunga o Corpo de Cristo, inicia-se o canto da Comunhão.')}`);
}

/* ---------------------------- depois da Comunhão e Ritos Finais ---- */

function purificacaoPt() {
    return `
        ${rubC('<span class="n-item">137.</span> Terminada a Comunhão, o sacerdote, o diácono ou o acólito purifica a patena e o cálice. Enquanto se faz a purificação, o sacerdote reza em silêncio:')}
        ${texto(`${ini('Fazei')}, Senhor, que conservemos num coração puro o que a nossa boca recebeu. E que esta dádiva temporal se transforme para nós em remédio eterno.`, 'canon-secreta')}
        ${rubC('<span class="n-item">138.</span> Então o sacerdote pode voltar à cadeira. É aconselhável guardar algum tempo de silêncio sagrado ou proferir um salmo ou cântico de louvor.')}
        ${rubC('<span class="n-item">139.</span> Em seguida, junto ao altar ou à cadeira, o sacerdote, de pé, voltado para o povo, diz de mãos unidas:')}
        ${texto('Oremos.', 'canon-formula')}
        ${rubC('E todos, com o sacerdote, rezam algum tempo em silêncio, se ainda não o fizeram. Em seguida, o sacerdote, de braços abertos, profere a oração Depois da Comunhão.')}`;
}

function purificacaoLa() {
    return silabar(`
        ${rubC('<span class="n-item">137.</span> Terminada a Comunhão, o sacerdote, o diácono ou o acólito purifica a patena e o cálice. Enquanto se faz a purificação, o sacerdote reza em silêncio:')}
        ${texto(`${ini('Quod')} ore súmpsimus, Dómine, pura mente capiámus, et de múnere temporáli fiat nobis remédium sempitérnum.`, 'canon-secreta')}
        ${rubC('<span class="n-item">138.</span> Então o sacerdote pode voltar à cadeira. É aconselhável guardar algum tempo de silêncio sagrado ou proferir um salmo ou cântico de louvor.')}
        ${rubC('<span class="n-item">139.</span> Em seguida, junto ao altar ou à cadeira, o sacerdote, de pé, voltado para o povo, diz de mãos unidas:')}
        ${texto('Orémus.', 'canon-formula')}
        ${rubC('E todos, com o sacerdote, rezam algum tempo em silêncio, se ainda não o fizeram. Em seguida, o sacerdote, de braços abertos, profere a oração Depois da Comunhão.')}`);
}

/** Antífona da Comunhão do dia (só há o texto em português). */
function antifonaComunhao(texto_, la) {
    if (!texto_) return '';
    const m = String(texto_).match(/^(.*?)\s*(\((?:Cf\.\s*)?[^()]*\d[^()]*\))\s*$/);
    const corpo = m ? m[1] : texto_;
    const ref = m ? m[2].replace(/^\(|\)$/g, '') : '';
    return `
        ${secao(la ? 'Antiphona ad Communionem' : 'Antífona da Comunhão')}
        ${la ? rubC('Texto do dia somente em português.', 'canon-ou') : ''}
        <p class="canon-texto canon-antifona" lang="pt-BR"><span class="r">Ant.</span> ${escapar(corpo)}${ref ? ` <span class="canon-ref">${escapar(ref)}</span>` : ''}</p>`;
}

/** Oração Depois da Comunhão do dia, com versal. */
function oracaoDepoisComunhao(texto_, la) {
    if (!texto_) return '';
    const partes = String(texto_).split(/\n+/).map((p) => p.trim()).filter(Boolean);
    const corpo = partes.map((p, i) => {
        const t = escapar(p);
        return i === 0 ? texto(`${capitularCanon(t[0], 'pequena')}<span class="sr">${t[0]}</span>${t.slice(1)}`, 'canon-oracao-dia') : texto(t);
    }).join('');
    return `
        ${secao(la ? 'Oratio post Communionem' : 'Oração Depois da Comunhão')}
        ${la ? rubC('Texto do dia somente em português.', 'canon-ou') : ''}
        <div lang="pt-BR">${corpo}</div>
        ${rubC('Ao terminar, o povo aclama:', 'canon-rubrica-fim')}
        ${aclamacao(la ? 'Amen.' : 'Amém.')}`;
}

function ritosFinaisPt() {
    const despedidas = ['Ide em paz, e anunciai o Evangelho do Senhor.', 'Ide em paz, e glorificai o Senhor com vossa vida.', 'Em nome do Senhor, ide em paz e o Senhor vos acompanhe.', 'A alegria do Senhor seja a vossa força; ide em paz e o Senhor vos acompanhe.'];
    return `
        <p class="canon-sub">Ritos Finais</p>
        ${rubC('<span class="n-item">140.</span> Se necessário, fazem-se breves comunicações ao povo.')}
        ${rubC('<span class="n-item">141.</span> Em seguida, faz-se a despedida. O sacerdote, voltado para o povo, abre os braços e diz:')}
        ${dialogo('O Senhor esteja convosco.', 'Ele está no meio de nós.')}
        ${rubC('O sacerdote abençoa o povo, dizendo:')}
        ${bencao('Abençoe-vos Deus todo-poderoso,', ['PAI E FILHO ✠', 'E ESPÍRITO SANTO.'])}
        ${aclamacao('Amém.')}
        ${rubC('<span class="n-item">142.</span> Em alguns dias ou ocasiões, esta fórmula de bênção poderá ser precedida, de acordo com as rubricas, por outra fórmula mais solene ou pela oração sobre o povo.')}
        <details class="canon-outras">
            <summary>Na Missa pontifical</summary>
            ${rubC('<span class="n-item">143.</span> Na Missa pontifical, o celebrante recebe a mitra e, estendendo as mãos, diz:')}
            ${dialogo('O Senhor esteja convosco.', 'Ele está no meio de nós.')}
            ${dialogo('Bendito seja o nome do Senhor.', 'Agora e para sempre.')}
            ${dialogo('Nossa proteção está no nome do Senhor.', 'Que fez o céu e a terra.')}
            ${rubC('Então o celebrante recebe o báculo, se o utilizar, e diz:')}
            ${texto(`Abençoe-vos Deus todo-poderoso, ${rub('e fazendo três vezes o sinal da cruz sobre o povo, acrescenta:')} Pai ${cruz} e Filho ${cruz} e Espírito ${cruz} Santo.`, 'canon-formula')}
            ${aclamacao('Amém.')}
        </details>
        ${rubC('<span class="n-item">144.</span> Depois, o diácono ou o próprio sacerdote diz ao povo, de mãos unidas:')}
        ${despedida('Ide em paz, e o Senhor vos acompanhe.', 'Graças a Deus.')}
        <details class="canon-outras">
            <summary>Outras despedidas</summary>
            ${despedidas.map((d) => `${rubC('Ou:', 'canon-ou')}${texto(d, 'canon-formula')}`).join('')}
        </details>
        ${rubC('<span class="n-item">145.</span> Então o sacerdote beija o altar em sinal de veneração, como no início. Feita com os ministros a devida reverência, retira-se.')}
        ${rubC('<span class="n-item">146.</span> Caso ocorra ainda alguma ação litúrgica, omite-se o rito de despedida.')}`;
}

function ritosFinaisLa() {
    return silabar(`
        <p class="canon-sub">Ritus conclusionis</p>
        ${rubC('<span class="n-item">140.</span> Se necessário, fazem-se breves comunicações ao povo.')}
        ${rubC('<span class="n-item">141.</span> Em seguida, faz-se a despedida. O sacerdote, voltado para o povo, abre os braços e diz:')}
        ${dialogo('Dóminus vobíscum.', 'Et cum spíritu tuo.')}
        ${rubC('O sacerdote abençoa o povo, dizendo:')}
        ${bencao('Benedícat vos omnípotens Deus,', ['PATER, ET FÍLIUS, ✠', 'ET SPÍRITUS SANCTUS.'])}
        ${aclamacao('Amen.')}
        ${rubC('<span class="n-item">142.</span> Em alguns dias ou ocasiões, esta fórmula de bênção poderá ser precedida, de acordo com as rubricas, por outra fórmula mais solene ou pela oração sobre o povo.')}
        <details class="canon-outras">
            <summary>In Missa pontificali</summary>
            ${rubC('<span class="n-item">143.</span> Na Missa pontifical, o celebrante recebe a mitra e, estendendo as mãos, diz:')}
            ${dialogo('Dóminus vobíscum.', 'Et cum spíritu tuo.')}
            ${dialogo('Sit nomen Dómini benedíctum.', 'Ex hoc nunc et usque in sǽculum.')}
            ${dialogo('Adiutórium nostrum in nómine Dómini.', 'Qui fecit cælum et terram.')}
            ${rubC('Então o celebrante recebe o báculo, se o utilizar, e diz:')}
            ${texto(`Benedícat vos omnípotens Deus, ${rub('e fazendo três vezes o sinal da cruz sobre o povo, acrescenta:')} Pater, ${cruz} et Fílius, ${cruz} et Spíritus ${cruz} Sanctus.`, 'canon-formula')}
            ${aclamacao('Amen.')}
        </details>
        ${rubC('<span class="n-item">144.</span> Depois, o diácono ou o próprio sacerdote diz ao povo, de mãos unidas:')}
        ${despedida('Ite, missa est.', 'Deo grátias.')}
        <details class="canon-outras">
            <summary>Vel</summary>
            ${['Ite ad Evangélium Dómini nuntiándum.', 'Ite in pace, glorificándo vita vestra Dóminum.', 'Ite in pace.'].map((d) => `${rubC('Ou:', 'canon-ou')}${texto(d, 'canon-formula')}`).join('')}
        </details>
        ${rubC('<span class="n-item">145.</span> Então o sacerdote beija o altar em sinal de veneração, como no início. Feita com os ministros a devida reverência, retira-se.')}
        ${rubC('<span class="n-item">146.</span> Caso ocorra ainda alguma ação litúrgica, omite-se o rito de despedida.')}`);
}

/* ------------------------------------- Oração Eucarística II ---- */

/** Prefácio próprio, recolhido: pode ser trocado por outro, sobretudo os comuns. */
const prefacioProprio = (titulo, rubrica, corpo) => `
        <details class="canon-outras canon-prefacio-proprio">
            <summary>${titulo}</summary>
            ${rubC(rubrica)}
            ${corpo}
        </details>`;

function oe2Pt() {
    return `
        <p class="canon-sub">Oração Eucarística II</p>
        ${prefacioProprio('Prefácio próprio desta Oração', 'Embora tenha prefácio próprio, esta Oração Eucarística pode ser usada também com outros prefácios, sobretudo aqueles que de maneira sucinta apresentem o mistério da salvação, por exemplo, os prefácios comuns.', `
            ${texto(`${ini('Na')} verdade, é digno e justo, é nosso dever e salvação dar-vos graças sempre e em todo lugar, Senhor, Pai santo, por vosso amado Filho, Jesus Cristo.`)}
            ${texto('Ele é a vossa Palavra, pela qual tudo criastes. Ele é o nosso Salvador e Redentor, que se encarnou pelo Espírito Santo e nasceu da Virgem Maria. Ele, para cumprir a vossa vontade e adquirir para vós um povo santo, estendeu os braços na hora da sua paixão, a fim de vencer a morte e manifestar a ressurreição.')}
            ${texto(`Por isso, com os Anjos e todos os Santos, proclamamos vossa glória, cantando ${par('dizendo')} a uma só voz:`)}
            ${texto('Santo, Santo, Santo, Senhor Deus do universo. O céu e a terra proclamam a vossa glória. Hosana nas alturas! Bendito o que vem em nome do Senhor! Hosana nas alturas!', 'canon-sanctus')}`)}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('N', 'a', ' verdade, ó Pai, vós sois Santo, fonte de toda santidade.'), 'canon-oe2-abre')}
        </div>
        ${rubC('Une as mãos e, estendendo-as sobre as oferendas, diz:')}
        ${texto(`${ini('Santificai')}, pois, estes dons, derramando sobre eles o vosso Espírito, ${rub('une as mãos e traça o sinal da cruz, ao mesmo tempo sobre o pão e o cálice, dizendo:')} a fim de que se tornem para nós o Corpo e ${cruz} o Sangue de nosso Senhor Jesus Cristo.`)}
        ${rubC('Une as mãos.')}
        ${assembleia('Enviai o vosso Espírito Santo!')}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Estando')} para ser entregue e abraçando livremente a paixão, ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} Jesus tomou o pão, pronunciou a bênção de ação de graças, partiu e o deu a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E COMEI:', ['ISTO É O MEU CORPO,', 'QUE SERÁ ENTREGUE POR VÓS.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca-a na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Do')} mesmo modo, no fim da Ceia, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} ele tomou o cálice em suas mãos e, dando graças novamente, o entregou a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E BEBEI:', ['ESTE É O CÁLICE DO MEU SANGUE,', 'O SANGUE DA NOVA E ETERNA ALIANÇA,', 'QUE SERÁ DERRAMADO', 'POR VÓS E POR TODOS', 'PARA REMISSÃO DOS PECADOS.'], 'FAZEI ISTO EM MEMÓRIA DE MIM.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mistério da fé!')}
        ${assembleia('Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé e do amor!')}
        ${assembleia('Todas as vezes que comemos deste pão e bebemos deste cálice, anunciamos, Senhor, a vossa morte, enquanto esperamos a vossa vinda!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé para a salvação do mundo!')}
        ${assembleia('Salvador do mundo, salvai-nos, vós que nos libertastes pela cruz e ressurreição.')}

        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Celebrando')}, pois, o memorial da morte e ressurreição do vosso Filho, nós vos oferecemos, ó Pai, o Pão da vida e o Cálice da salvação; e vos agradecemos porque nos tornastes dignos de estar aqui na vossa presença e vos servir.`)}
        ${assembleia('Aceitai, ó Senhor, a nossa oferta!')}
        ${texto(`${ini('Suplicantes')}, vos pedimos que, participando do Corpo e Sangue de Cristo, sejamos reunidos pelo Espírito Santo num só corpo.`)}
        ${assembleia('O Espírito nos una num só corpo!')}

        ${secao('Pela Igreja')}
        ${texto(`${ini('Lembrai-vos')}, ó Pai, da vossa Igreja que se faz presente pelo mundo inteiro; que ela cresça na caridade, em comunhão com o Papa ${N}, com o nosso Bispo ${N}, os bispos do mundo inteiro, os presbíteros, os diáconos e todos os ministros do vosso povo.`)}
        ${assembleia('Lembrai-vos, ó Pai, da vossa Igreja!')}

        ${secao('Pelos mortos')}
        ${texto(`${ini('Lembrai-vos')} também, na vossa misericórdia, dos ${par('outros')} nossos irmãos e irmãs que adormeceram na esperança da ressurreição e de todos os que partiram desta vida; acolhei-os junto a vós na luz da vossa face.`)}
        ${assembleia('Concedei-lhes, ó Senhor, a luz eterna!')}

        ${secao('Com os Santos')}
        ${texto(`${ini('Enfim')}, nós vos pedimos, tende piedade de todos nós e dai-nos participar da vida eterna, com a Virgem Maria, Mãe de Deus, São José, seu esposo, os Apóstolos, ${par(`São ${N}: ${rub('Santo do dia ou padroeiro')}`)} e todos os Santos que neste mundo viveram na vossa amizade, a fim de vos louvarmos e glorificarmos ${rub('une as mãos')} por Jesus Cristo, vosso Filho.`)}

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('POR CRISTO, COM CRISTO, E EM CRISTO,', ['a vós, Deus Pai todo-poderoso,', 'na unidade do Espírito Santo,', 'toda a honra e toda a glória,', 'por todos os séculos dos séculos.'], ['Toda a honra', 'e toda a glória'])}
        ${assembleia('Amém.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Obedientes</p>`;
}

function oe2La() {
    return silabar(`
        <p class="canon-sub">Prex Eucharistica II</p>
        ${prefacioProprio('Præfatio propria', 'Embora tenha prefácio próprio, esta Oração Eucarística pode ser usada também com outros prefácios, sobretudo aqueles que de maneira sucinta apresentem o mistério da salvação, por exemplo, os prefácios comuns.', `
            ${texto(`${ini('Vere')} dignum et iustum est, æquum et salutáre, nos tibi, sancte Pater, semper et ubíque grátias ágere per Fílium dilectiónis tuæ Iesum Christum, Verbum tuum per quod cuncta fecísti: quem misísti nobis Salvatórem et Redemptórem, incarnátum de Spíritu Sancto et ex Vírgine natum.`)}
            ${texto('Qui voluntátem tuam adímplens et pópulum tibi sanctum acquírens exténdit manus cum paterétur, ut mortem sólveret et resurrectiónem manifestáret.')}
            ${texto('Et ídeo cum Angelis et ómnibus Sanctis glóriam tuam prædicámus, una voce dicéntes:')}
            ${texto('Sanctus, Sanctus, Sanctus Dóminus Deus Sábaoth. Pleni sunt cæli et terra glória tua. Hosánna in excélsis. Benedíctus qui venit in nómine Dómini. Hosánna in excélsis.', 'canon-sanctus')}`)}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('V', 'ere', ' Sanctus es, Dómine, fons omnis sanctitátis.'), 'canon-oe2-abre')}
        </div>
        ${rubC('Une as mãos e, estendendo-as sobre as oferendas, diz:')}
        ${texto(`${ini('Hæc')} ergo dona, quǽsumus, Spíritus tui rore sanctífica, ${rub('une as mãos e traça o sinal da cruz, ao mesmo tempo sobre o pão e o cálice, dizendo:')} ut nobis Corpus et ${cruz} Sanguis fiant Dómini nostri Iesu Christi.`)}
        ${rubC('Une as mãos.')}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível, como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Qui')} cum Passióni voluntárie traderétur, ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} accépit panem et grátias agens fregit, dedítque discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et manducáte ex hoc omnes:', ['HOC EST ENIM CORPUS MEUM,', 'QUOD PRO VOBIS TRADÉTUR.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca-a na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Símili')} modo, postquam cenátum est, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} accípiens et cálicem íterum tibi grátias agens dedit discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et bíbite ex eo omnes:', ['HIC EST ENIM CALIX SÁNGUINIS MEI', 'NOVI ET ÆTÉRNI TESTAMÉNTI,', 'QUI PRO VOBIS ET PRO MULTIS EFFUNDÉTUR', 'IN REMISSIÓNEM PECCATÓRUM.'], 'Hoc fácite in meam commemoratiónem.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mystérium fídei.')}
        ${rubC('E o povo prossegue, aclamando:', 'canon-rubrica-fim')}
        ${aclamacao('Mortem tuam annuntiámus, Dómine, et tuam resurrectiónem confitémur, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Quotiescúmque manducámus panem hunc et cálicem bíbimus, mortem tuam annuntiámus, Dómine, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Salvátor mundi, salva nos, qui per crucem et resurrectiónem tuam liberásti nos.')}

        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Mémores')} ígitur mortis et resurrectiónis eius, tibi, Dómine, panem vitæ et cálicem salútis offérimus, grátias agéntes quia nos dignos habuísti astáre coram te et tibi ministráre.`)}
        ${texto(`${ini('Et')} súpplices deprecámur ut Córporis et Sánguinis Christi partícipes a Spíritu Sancto congregémur in unum.`)}
        ${texto(`${ini('Recordáre')}, Dómine, Ecclésiæ tuæ toto orbe diffúsæ, ut eam in caritáte perfícias una cum Papa nostro ${N} et Epíscopo nostro ${N} et univérso clero.`)}
        <details class="canon-outras">
            <summary>In Missis pro defunctis addi potest</summary>
            ${texto(`Meménto fámuli tui ${par('fámulæ tuæ')} ${N}, quem ${par('quam')} ${par('hódie')} ad te ex hoc mundo vocásti. Concéde, ut, qui ${par('quæ')} complantátus ${par('complantáta')} fuit similitúdini mortis Fílii tui, simul fiat et resurrectiónis ipsíus.`)}
        </details>
        ${texto(`${ini('Meménto')} étiam fratrum nostrórum, qui in spe resurrectiónis dormiérunt, omniúmque in tua miseratióne defunctórum, et eos in lumen vultus tui admítte.`)}
        ${texto(`${ini('Omnium')} nostrum, quǽsumus, miserére, ut cum beáta Dei Genetríce Vírgine María, beáto Ioseph, eius Sponso, beátis Apóstolis et ómnibus Sanctis, qui tibi a sǽculo placuérunt, ætérnæ vitæ mereámur esse consórtes, et te laudémus et glorificémus ${rub('une as mãos')} per Fílium tuum Iesum Christum.`)}

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('PER IPSUM, ET CUM IPSO, ET IN IPSO,', ['est tibi Deo Patri omnipoténti,', 'in unitáte Spíritus Sancti,', 'omnis honor et glória', 'per ómnia sǽcula sæculórum.'], ['Omnis honor', 'et glória'])}
        ${rubC('O povo aclama:', 'canon-rubrica-fim')}
        ${aclamacao('Amen.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Præcéptis</p>`);
}

/* ------------------------------------ Oração Eucarística III ---- */

function oe3Pt() {
    return `
        <p class="canon-sub">Oração Eucarística III</p>
        ${rubC('Segue-se, conforme as rubricas, o prefácio, com a conclusão:')}
        ${texto('Santo, Santo, Santo, Senhor Deus do universo. O céu e a terra proclamam a vossa glória. Hosana nas alturas! Bendito o que vem em nome do Senhor! Hosana nas alturas!', 'canon-sanctus')}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('N', 'a', ' verdade, vós sois Santo, ó Deus do universo, e tudo o que criastes proclama o vosso louvor, porque, por Jesus Cristo, vosso Filho e Senhor nosso, e pela força do Espírito Santo, dais vida e santidade a todas as coisas e não cessais de reunir para vós um povo que vos ofereça em toda parte, do nascer ao pôr do sol, um sacrifício perfeito.'))}
        </div>
        ${rubC('Une as mãos e, estendendo-as sobre as oferendas, diz:')}
        ${texto(`${ini('Por')} isso, ó Pai, nós vos suplicamos: santificai pelo Espírito Santo as oferendas que vos apresentamos para serem consagradas, ${rub('une as mãos e traça o sinal da cruz, ao mesmo tempo sobre o pão e o cálice, dizendo:')} a fim de que se tornem o Corpo e ${cruz} o Sangue de vosso Filho, nosso Senhor Jesus Cristo, ${rub('une as mãos')} que nos mandou celebrar estes mistérios.`)}
        ${assembleia('Enviai o vosso Espírito Santo!')}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Na')} noite em que ia ser entregue, ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} Jesus tomou o pão, pronunciou a bênção de ação de graças, partiu e o deu a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E COMEI:', ['ISTO É O MEU CORPO,', 'QUE SERÁ ENTREGUE POR VÓS.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca-a na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Do')} mesmo modo, no fim da Ceia, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} ele tomou o cálice em suas mãos, pronunciou a bênção de ação de graças, e o deu a seus discípulos, dizendo:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('TOMAI, TODOS, E BEBEI:', ['ESTE É O CÁLICE DO MEU SANGUE,', 'O SANGUE DA NOVA E ETERNA ALIANÇA,', 'QUE SERÁ DERRAMADO', 'POR VÓS E POR TODOS', 'PARA REMISSÃO DOS PECADOS.'], 'FAZEI ISTO EM MEMÓRIA DE MIM.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mistério da fé!')}
        ${assembleia('Anunciamos, Senhor, a vossa morte e proclamamos a vossa ressurreição. Vinde, Senhor Jesus!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé e do amor!')}
        ${assembleia('Todas as vezes que comemos deste pão e bebemos deste cálice, anunciamos, Senhor, a vossa morte, enquanto esperamos a vossa vinda!')}
        ${rubC('Ou:', 'canon-ou')}
        ${misterio('Mistério da fé para a salvação do mundo!')}
        ${assembleia('Salvador do mundo, salvai-nos, vós que nos libertastes pela cruz e ressurreição.')}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Celebrando')} agora, ó Pai, o memorial da paixão redentora do vosso Filho, da sua gloriosa ressurreição e ascensão ao céu, e enquanto esperamos sua nova vinda, nós vos oferecemos em ação de graças este sacrifício vivo e santo.`)}
        ${assembleia('Aceitai, ó Senhor, a nossa oferta!')}
        ${texto(`${ini('Olhai')} com bondade a oblação da vossa Igreja e reconhecei nela o sacrifício que nos reconciliou convosco; concedei que, alimentando-nos com o Corpo e o Sangue do vosso Filho, repletos do Espírito Santo, nos tornemos em Cristo um só corpo e um só espírito.`)}
        ${assembleia('O Espírito nos una num só corpo!')}

        ${secao('Com os Santos')}
        ${texto(`${ini('Que')} o mesmo Espírito faça de nós uma eterna oferenda para alcançarmos a herança com os vossos eleitos: a santíssima Virgem Maria, Mãe de Deus, São José, seu esposo, os vossos santos Apóstolos e gloriosos Mártires, ${par(`São ${N}: ${rub('Santo do dia ou padroeiro')}`)} e todos os Santos, que não cessam de interceder por nós na vossa presença.`)}
        ${assembleia('Fazei de nós uma perfeita oferenda!')}

        ${secao('Pela Igreja')}
        ${texto(`${ini('Nós')} vos suplicamos, Senhor, que este sacrifício da nossa reconciliação estenda a paz e a salvação ao mundo inteiro. Confirmai na fé e na caridade a vossa Igreja que caminha neste mundo com o vosso servo o Papa ${N} e o nosso Bispo ${N}, com os bispos do mundo inteiro, os presbíteros e diáconos, os outros ministros e o povo por vós redimido.`)}
        ${texto(`${ini('Atendei')} propício às preces desta família, que reunistes em vossa presença. Reconduzi a vós, Pai de misericórdia, todos os vossos filhos e filhas dispersos pelo mundo inteiro.`)}
        ${assembleia('Lembrai-vos, ó Pai, da vossa Igreja!')}

        ${secao('Pelos mortos')}
        ${texto(`${ini('Acolhei')} com bondade no vosso reino os nossos irmãos e irmãs que partiram desta vida e todos os que morreram na vossa amizade. Unidos a eles, esperamos também nós saciar-nos eternamente da vossa glória, ${rub('une as mãos')} por Cristo, Senhor nosso. Por ele dais ao mundo todo bem e toda graça.`)}

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('POR CRISTO, COM CRISTO, E EM CRISTO,', ['a vós, Deus Pai todo-poderoso,', 'na unidade do Espírito Santo,', 'toda a honra e toda a glória,', 'por todos os séculos dos séculos.'], ['Toda a honra', 'e toda a glória'])}
        ${assembleia('Amém.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Obedientes</p>`;
}

function oe3La() {
    return silabar(`
        <p class="canon-sub">Prex Eucharistica III</p>
        ${rubC('Segue-se, conforme as rubricas, o prefácio, com a conclusão:')}
        ${texto('Sanctus, Sanctus, Sanctus Dóminus Deus Sábaoth. Pleni sunt cæli et terra glória tua. Hosánna in excélsis. Benedíctus qui venit in nómine Dómini. Hosánna in excélsis.', 'canon-sanctus')}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        <div class="canon-corpo">
            ${filigranaMargem()}
            ${texto(capitular('V', 'ere', ' Sanctus es, Dómine, et mérito te laudat omnis a te cóndita creatúra, quia per Fílium tuum, Dóminum nostrum Iesum Christum, Spíritus Sancti operánte virtúte, vivíficas et sanctíficas univérsa, et pópulum tibi congregáre non désinis, ut a solis ortu usque ad occásum oblátio munda offerátur nómini tuo.'))}
        </div>
        ${rubC('Une as mãos e, estendendo-as sobre as oferendas, diz:')}
        ${texto(`${ini('Súpplices')} ergo te, Dómine, deprecámur, ut hæc múnera, quæ tibi sacránda detúlimus, eódem Spíritu sanctificáre dignéris, ${rub('une as mãos e traça o sinal da cruz, ao mesmo tempo sobre o pão e o cálice, dizendo:')} ut Corpus et ${cruz} Sanguis fiant Fílii tui Dómini nostri Iesu Christi, ${rub('une as mãos')} cuius mandáto hæc mystéria celebrámus.`)}

        ${rubC('O relato da instituição da Eucaristia seja proferido de modo claro e audível, como requer a sua natureza.')}
        ${sacra(`
            ${texto(`${ini('Ipse')} enim in qua nocte tradebátur ${rub('toma o pão e, mantendo-o um pouco elevado acima do altar, prossegue:')} accépit panem et tibi grátias agens benedíxit, fregit, dedítque discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et manducáte ex hoc omnes:', ['HOC EST ENIM CORPUS MEUM,', 'QUOD PRO VOBIS TRADÉTUR.'])}
            ${rubC('Mostra ao povo a hóstia consagrada, coloca-a na patena e genuflete em adoração.')}
            <p class="sa-divisa" aria-hidden="true"></p>
            ${rubC('Então prossegue:')}
            ${texto(`${ini('Símili')} modo, postquam cenátum est, ${rub('toma o cálice nas mãos e, mantendo-o um pouco elevado acima do altar, prossegue:')} accípiens cálicem, et tibi grátias agens benedíxit, dedítque discípulis suis, dicens:`)}
            ${rubC('inclina-se levemente')}
            ${consagracao('Accípite et bíbite ex eo omnes:', ['HIC EST ENIM CALIX SÁNGUINIS MEI', 'NOVI ET ÆTÉRNI TESTAMÉNTI,', 'QUI PRO VOBIS ET PRO MULTIS EFFUNDÉTUR', 'IN REMISSIÓNEM PECCATÓRUM.'], 'Hoc fácite in meam commemoratiónem.')}
            ${rubC('Mostra o cálice ao povo, coloca-o sobre o corporal e genuflete em adoração.')}`)}

        ${rubC('Em seguida, diz:')}
        ${misterio('Mystérium fídei.')}
        ${rubC('E o povo prossegue, aclamando:', 'canon-rubrica-fim')}
        ${aclamacao('Mortem tuam annuntiámus, Dómine, et tuam resurrectiónem confitémur, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Quotiescúmque manducámus panem hunc et cálicem bíbimus, mortem tuam annuntiámus, Dómine, donec vénias.')}
        ${rubC('Ou:', 'canon-ou')}
        ${aclamacao('Salvátor mundi, salva nos, qui per crucem et resurrectiónem tuam liberásti nos.')}
        ${rubC('O sacerdote, de braços abertos, diz:')}
        ${texto(`${ini('Mémores')} ígitur, Dómine, eiúsdem Fílii tui salutíferæ passiónis necnon mirábilis resurrectiónis et ascensiónis in cælum, sed et præstolántes álterum eius advéntum, offérimus tibi, grátias referéntes, hoc sacrifícium vivum et sanctum.`)}
        ${texto(`${ini('Réspice')}, quǽsumus, in oblatiónem Ecclésiæ tuæ et, agnóscens Hóstiam, cuius voluísti immolatióne placári, concéde, ut qui Córpore et Sánguine Fílii tui refícimur, Spíritu eius Sancto repléti, unum corpus et unus spíritus inveniámur in Christo.`)}
        ${texto(`${ini('Ipse')} nos tibi perfíciat munus ætérnum, ut cum eléctis tuis hereditátem cónsequi valeámus, in primis cum beatíssima Vírgine, Dei Genetríce, María, cum beáto Ioseph, eius Sponso, cum beátis Apóstolis tuis et gloriósis Martýribus ${par(`cum Sancto ${N}: ${rub('Santo do dia ou padroeiro')}`)} et ómnibus Sanctis, quorum intercessióne perpétuo apud te confídimus adiuvári.`)}
        ${texto(`${ini('Hæc')} Hóstia nostræ reconciliatiónis profíciat, quǽsumus, Dómine, ad totíus mundi pacem atque salútem. Ecclésiam tuam, peregrinántem in terra, in fide et caritáte firmáre dignéris cum fámulo tuo Papa nostro ${N} et Epíscopo nostro ${N}, cum episcopáli órdine et univérso clero et omni pópulo acquisitiónis tuæ.`)}
        ${texto(`${ini('Votis')} huius famíliæ, quam tibi astáre voluísti, adésto propítius. Omnes fílios tuos ubíque dispérsos tibi, clemens Pater, miserátus coniúnge.`)}
        ${texto(`${ini('Fratres')} nostros defúnctos et omnes qui, tibi placéntes, ex hoc sǽculo transiérunt, in regnum tuum benígnus admítte, ubi fore sperámus, ut simul glória tua perénniter satiémur, ${rub('une as mãos')} per Christum Dóminum nostrum, per quem mundo bona cuncta largíris.`)}
        <details class="canon-outras">
            <summary>In Missis pro defunctis dici potest</summary>
            ${texto(`Meménto fámuli tui ${par('fámulæ tuæ')} ${N}, quem ${par('quam')} ${par('hódie')} ad te ex hoc mundo vocásti. Concéde, ut, qui ${par('quæ')} complantátus ${par('complantáta')} fuit similitúdini mortis Fílii tui, simul fiat et resurrectiónis ipsíus, quando mórtuos suscitábit in carne de terra et corpus humilitátis nostræ configurábit córpori claritátis suæ.`)}
            ${texto(`Sed et fratres nostros defúnctos, et omnes qui, tibi placéntes, ex hoc sǽculo transiérunt, in regnum tuum benígnus admítte, ubi fore sperámus, ut simul glória tua perénniter satiémur, quando omnem lácrimam abstérges ab óculis nostris, quia te, sícuti es, Deum nostrum vidéntes, tibi símiles érimus cuncta per sǽcula, et te sine fine laudábimus, ${rub('une as mãos')} per Christum Dóminum nostrum, per quem mundo bona cuncta largíris.`)}
        </details>

        ${rubC('Ergue a patena com a hóstia e o cálice, dizendo:')}
        ${doxologia('PER IPSUM, ET CUM IPSO, ET IN IPSO,', ['est tibi Deo Patri omnipoténti,', 'in unitáte Spíritus Sancti,', 'omnis honor et glória', 'per ómnia sǽcula sæculórum.'], ['Omnis honor', 'et glória'])}
        ${rubC('O povo aclama:', 'canon-rubrica-fim')}
        ${aclamacao('Amen.')}
        ${rubC('Segue-se o Rito da Comunhão.')}
        <p class="reclamante" aria-hidden="true">Præcéptis</p>`);
}

/* ------------------------------------------------------------ página ---- */

/** Menu das Orações Eucarísticas, com a escolha de língua, o Cânon Romano e o Pai-Nosso. */
function oracoesEucaristicas({ data, liturgia, domingo, ordinario = false }) {
    const proprio = ordinario ? null : communicantesDoDia(data, liturgia && liturgia.liturgia, domingo);
    const antComunhao = liturgia && liturgia.antifonas && liturgia.antifonas.comunhao;
    const posComunhao = liturgia && liturgia.comunhao;
    const oracoes = [
        { num: 'I', nome: 'Cânon Romano', latim: 'Canon Romanus', pronta: true },
        { num: 'II', nome: 'Oração Eucarística II', latim: 'Prex Eucharistica II', pronta: true },
        { num: 'III', nome: 'Oração Eucarística III', latim: 'Prex Eucharistica III', pronta: true },
        { num: 'IV', nome: 'Oração Eucarística IV', latim: 'Prex Eucharistica IV' }
    ];
    const lista = oracoes.map((o, i) => o.pronta
        ? `<label class="prece" for="prece-${i + 1}"><span class="prece-num">${o.num}</span><span class="prece-nome">${o.nome}</span><span class="prece-latim">${o.latim}</span></label>`
        : `<span class="prece em-breve" aria-disabled="true"><span class="prece-num">${o.num}</span><span class="prece-nome">${o.nome}</span><span class="prece-latim">em breve</span></span>`).join('');
    const marcadores = '<span class="marcador m-rubro" aria-hidden="true"></span><span class="marcador m-verde" aria-hidden="true"></span><span class="marcador m-roxo" aria-hidden="true"></span>';

    return `
        <section class="preces" aria-labelledby="titulo-preces">
            <input type="radio" name="prece" id="prece-1" class="lingua-opcao" value="1" checked>
            <input type="radio" name="prece" id="prece-2" class="lingua-opcao" value="2">
            <input type="radio" name="prece" id="prece-3" class="lingua-opcao" value="3">

            <div class="preces-menu">
                <p class="sacra-rotulo" id="titulo-preces">Preces Eucharisticæ</p>
                <p class="preces-sub">Orações Eucarísticas</p>
                <div class="preces-lista" role="radiogroup" aria-label="Orações Eucarísticas">${lista}</div>
                <div class="lingua-alterna" role="group" aria-label="Língua do texto">
                    <label for="lingua-pt"><span class="lingua-marca" aria-hidden="true">✠</span>Português</label>
                    <label for="lingua-la" lang="la"><span class="lingua-marca" aria-hidden="true">✠</span>Latine</label>
                </div>
            </div>

            <article class="canon" id="canon">
                ${gravuraCanon()}

                <div class="canon-pagina so-oe1">
                    ${marcadores}
                    <span class="orelha" aria-hidden="true">Canon</span>
                    <header class="canon-corrente">
                        <span>Prex Eucharistica I</span><span class="canon-corrente-cruz" aria-hidden="true">✠</span><span>Canon Romanus</span>
                    </header>
                    ${faixaCanon()}
                    <div class="canon-lingua so-pt" lang="pt-BR">${canonPt(proprio)}</div>
                    <div class="canon-lingua so-la" lang="la">${canonLa(proprio)}</div>
                    <footer class="canon-folio"><span aria-hidden="true">✠</span> Canon Missæ <span aria-hidden="true">✠</span></footer>
                </div>

                <div class="canon-pagina so-oe2">
                    ${marcadores}
                    <span class="orelha" aria-hidden="true">Prex II</span>
                    <header class="canon-corrente">
                        <span>Ordo Missæ</span><span class="canon-corrente-cruz" aria-hidden="true">✠</span><span>Prex Eucharistica II</span>
                    </header>
                    ${faixaCanon('<span class="rubra">P</span>rex <span class="rubra">E</span>ucharistica <span class="rubra">II</span>')}
                    <div class="canon-lingua so-pt" lang="pt-BR">${oe2Pt()}</div>
                    <div class="canon-lingua so-la" lang="la">${oe2La()}</div>
                    <footer class="canon-folio"><span aria-hidden="true">✠</span> Prex Eucharistica II <span aria-hidden="true">✠</span></footer>
                </div>

                <div class="canon-pagina so-oe3">
                    ${marcadores}
                    <span class="orelha" aria-hidden="true">Prex III</span>
                    <header class="canon-corrente">
                        <span>Ordo Missæ</span><span class="canon-corrente-cruz" aria-hidden="true">✠</span><span>Prex Eucharistica III</span>
                    </header>
                    ${faixaCanon('<span class="rubra">P</span>rex <span class="rubra">E</span>ucharistica <span class="rubra">III</span>')}
                    <div class="canon-lingua so-pt" lang="pt-BR">${oe3Pt()}</div>
                    <div class="canon-lingua so-la" lang="la">${oe3La()}</div>
                    <footer class="canon-folio"><span aria-hidden="true">✠</span> Prex Eucharistica III <span aria-hidden="true">✠</span></footer>
                </div>

                <div class="canon-pagina canon-pagina-comunhao" id="pai-nosso">
                    <header class="canon-corrente">
                        <span>Ordo Missæ</span><span class="canon-corrente-cruz" aria-hidden="true">✠</span><span>Ritus Communionis</span>
                    </header>
                    ${faixaCanon('<span class="rubra">P</span>ater <span class="rubra">N</span>oster')}
                    <div class="canon-lingua so-pt" lang="pt-BR">${comunhaoPt()}${antifonaComunhao(antComunhao, false)}${purificacaoPt()}${oracaoDepoisComunhao(posComunhao, false)}</div>
                    <div class="canon-lingua so-la" lang="la">${comunhaoLa()}${antifonaComunhao(antComunhao, true)}${purificacaoLa()}${oracaoDepoisComunhao(posComunhao, true)}</div>
                    <footer class="canon-folio"><span aria-hidden="true">✠</span> Ritus Communionis <span aria-hidden="true">✠</span></footer>
                </div>

                <div class="canon-pagina canon-pagina-final" id="ritos-finais">
                    <header class="canon-corrente">
                        <span>Ordo Missæ</span><span class="canon-corrente-cruz" aria-hidden="true">✠</span><span>Ritus conclusionis</span>
                    </header>
                    ${faixaCanon('<span class="rubra">I</span>te, <span class="rubra">M</span>issa <span class="rubra">E</span>st')}
                    <div class="canon-lingua so-pt" lang="pt-BR">${ritosFinaisPt()}</div>
                    <div class="canon-lingua so-la" lang="la">${ritosFinaisLa()}</div>
                    <footer class="canon-folio"><span aria-hidden="true">✠</span> Deo gratias <span aria-hidden="true">✠</span></footer>
                </div>
            </article>
        </section>`;
}

module.exports = { oracoesEucaristicas, communicantesDoDia, silabarPalavra, silabar };
