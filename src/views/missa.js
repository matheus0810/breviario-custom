const { escapar, dataPorExtenso } = require('../util');
const { fleurao, navegacaoDatas } = require('./layout');
const { vereDignum, faixaSanctus, cabeceira, vinhetaFinal, cabecalhoCorrente, tempoLatim, tituloRubroNegro } = require('./ornamentos');
const { oracoesEucaristicas, silabar } = require('./canon');
const { antifona, cabecalho, oracao, leitura, salmo } = require('./diaria');

/*
 * Ordinário da Missa (Missal Romano, 3ª edição típica — tradução CNBB),
 * com o próprio do dia incorporado. Por ora: dos Ritos Iniciais até o início do Cânon Romano.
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
const notaDoDia = (texto) => (texto ? `<p class="nota-dia"><span class="nota-dia-rotulo">Hoje:</span> ${texto}</p>` : '');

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
            ${notaDoDia(regra.motivo && escapar(regra.motivo))}
            ${rubricaOficial}
            ${hinoGloria()}`);
    }
    return secao('Gloria in excelsis', 'Glória', `
        ${notaDoDia(regra.motivo && escapar(regra.motivo))}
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

function liturgiaDaPalavra(l, ordinario = false) {
    const temSegunda = ordinario || (l.segundaLeitura && typeof l.segundaLeitura === 'object' && l.segundaLeitura.texto);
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
            ${ordinario ? '' : notaDoDia(escapar(notaAclamacao(l.liturgia)))}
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

/** Diz-se hoje o Creio? (nota do site) */
function regraDoCredo(liturgia, data) {
    const [a, m, d] = data.split('-').map(Number);
    const domingo = new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 0;
    if (/solenidade/i.test(String(liturgia || ''))) return { diz: true, motivo: 'solenidade — diz-se o Creio.' };
    if (domingo) return { diz: true, motivo: 'domingo — diz-se o Creio.' };
    return { diz: false, motivo: 'não é domingo nem solenidade — não se diz o Creio.' };
}

/** Texto em linhas (versos), com rubricas intercaladas: itens string = linha; {rubrica} = rubrica. */
function emLinhas(itens, capitular) {
    let primeira = true;
    const blocos = [];
    let atual = [];
    const fecha = () => { if (atual.length) { blocos.push(`<p>${atual.join('<br>')}</p>`); atual = []; } };
    for (const it of itens) {
        if (typeof it === 'object') { fecha(); if (it.rubrica) blocos.push(rubrica(it.rubrica, 'interna')); continue; }
        if (primeira && capitular) {
            atual.push(`<span class="capitular" aria-hidden="true">${it[0]}</span><span class="sr">${it[0]}</span>${it.slice(1)}`);
            primeira = false;
        } else atual.push(it);
    }
    fecha();
    return `<div class="texto em-linhas">${blocos.join('')}</div>`;
}

const CREDO_NICENO = [
    'Creio em um só Deus, Pai todo-poderoso,', 'Criador do céu e da terra,', 'de todas as coisas visíveis e invisíveis.',
    'Creio em um só Senhor, Jesus Cristo,', 'Filho Unigênito de Deus,', 'nascido do Pai antes de todos os séculos:',
    'Deus de Deus,', 'luz da luz,', 'Deus verdadeiro de Deus verdadeiro,', 'gerado, não criado,', 'consubstancial ao Pai.',
    'Por ele todas as coisas foram feitas.', 'E por nós, homens, e para nossa salvação,', 'desceu dos céus',
    { rubrica: 'Às palavras seguintes, até <span class="negro">e se fez homem</span>, todos se inclinam.' },
    'e se encarnou pelo Espírito Santo, no seio da Virgem Maria,', 'e se fez homem.',
    { rubrica: '' },
    'Também por nós foi crucificado', 'sob Pôncio Pilatos;', 'padeceu e foi sepultado.', 'Ressuscitou ao terceiro dia,',
    'conforme as Escrituras,', 'e subiu aos céus,', 'onde está sentado à direita do Pai.', 'E de novo há de vir, em sua glória,',
    'para julgar os vivos e os mortos;', 'e o seu reino não terá fim.', 'Creio no Espírito Santo,', 'Senhor que dá a vida,',
    'e procede do Pai e do Filho;', 'e com o Pai e o Filho é adorado e glorificado:', 'ele que falou pelos profetas.',
    'Creio na Igreja,', 'una, santa, católica e apostólica.', 'Professo um só batismo', 'para remissão dos pecados.',
    'E espero a ressurreição dos mortos', 'e a vida do mundo que há de vir.', 'Amém.'
];

const CREDO_APOSTOLOS = [
    'Creio em Deus Pai todo-poderoso,', 'Criador do céu e da terra.', 'E em Jesus Cristo, seu único Filho, nosso Senhor,',
    { rubrica: 'Às palavras seguintes, até <span class="negro">Virgem Maria</span>, todos se inclinam.' },
    'que foi concebido pelo poder do Espírito Santo,', 'nasceu da Virgem Maria,',
    { rubrica: '' },
    'padeceu sob Pôncio Pilatos,', 'foi crucificado, morto e sepultado,', 'desceu à mansão dos mortos,', 'ressuscitou ao terceiro dia,',
    'subiu aos céus,', 'está sentado à direita de Deus Pai todo-poderoso,', 'donde há de vir a julgar os vivos e os mortos.',
    'Creio no Espírito Santo,', 'na Santa Igreja católica,', 'na comunhão dos santos,', 'na remissão dos pecados,',
    'na ressurreição da carne', 'e na vida eterna. Amém.'
];

function credo(regra) {
    const linhas = (lista) => emLinhas(lista, true);
    const corpo = `
        ${rubricaN(18, 'Terminada a homilia, quando prescrito, canta-se ou recita-se o símbolo ou profissão de fé:')}
        ${rubrica('Símbolo Niceno-constantinopolitano:')}
        ${linhas(CREDO_NICENO)}
        <details class="anexo outras-formulas">
            <summary>Símbolo dos Apóstolos</summary>
            <div class="anexo-corpo">
                ${rubricaN(19, 'No lugar do símbolo niceno-constantinopolitano, pode-se usar, sobretudo nos tempos da Quaresma e da Páscoa, a profissão de fé batismal da Igreja Romana, o assim chamado símbolo dos Apóstolos:')}
                ${linhas(CREDO_APOSTOLOS)}
            </div>
        </details>`;
    if (regra.diz) return secao('Credo', 'Profissão de Fé', `${notaDoDia(regra.motivo && escapar(regra.motivo))}${corpo}`);
    return secao('Credo', 'Profissão de Fé', `
        ${notaDoDia(regra.motivo && escapar(regra.motivo))}
        <details class="anexo outras-formulas">
            <summary>Profissão de fé</summary>
            <div class="anexo-corpo">${corpo}</div>
        </details>`);
}

function homiliaAteOracaoUniversal(l, data, ordinario = false) {
    return `
        ${secao('Homilia', 'Homilia', `
            ${rubricaN(17, 'Em seguida, faz-se a homilia, que compete ao sacerdote ou diácono; ela é obrigatória em todos domingos e festas de preceito e recomendada também nos outros dias.')}`)}
        ${credo(ordinario ? { diz: true } : regraDoCredo(l.liturgia, data))}
        ${secao('Oratio universalis', 'Oração Universal', `
            ${rubricaN(20, 'Em seguida, faz-se a oração universal ou dos fiéis.')}`)}`;
}

const ACLAMACAO_OFERTA = () => `
        ${rubrica('Se o canto da preparação das oferendas não continuar, o sacerdote poderá recitar em voz alta as palavras acima, e o povo acrescentar a aclamação:')}
        ${fala('R', 'Bendito seja Deus para sempre!')}`;

function preparacaoDasOferendas(l) {
    const orai = (linhas) => fala('P', linhas.join('<br>'));
    return `
        <div class="divisao"><span>Liturgia Eucarística</span></div>

        ${secao('Præparatio donorum', 'Preparação das Oferendas', `
            ${rubricaN(21, 'Inicia-se o canto da preparação das oferendas, enquanto os ministros colocam no altar o corporal, o sanguinho, o cálice, a pala e o Missal.')}
            ${rubricaN(22, 'Convém que os fiéis expressem sua participação trazendo uma oferenda, seja pão e vinho para a celebração da Eucaristia, seja outro donativo para auxílio da comunidade e dos pobres.')}

            ${rubricaN(23, 'O sacerdote, de pé junto ao altar, recebe a patena com o pão em suas mãos e, levantando-a um pouco sobre o altar, diz em silêncio:')}
            ${emSilencio('P', 'Bendito sejais, Senhor, Deus do universo,<br>pelo pão que recebemos de vossa bondade,<br>fruto da terra e do trabalho humano,<br>que agora vos apresentamos,<br>e para nós se vai tornar pão da vida.')}
            ${rubrica('Em seguida, coloca a patena com o pão sobre o corporal.')}
            ${ACLAMACAO_OFERTA()}

            ${rubricaN(24, 'O diácono ou o sacerdote coloca o vinho e um pouco d’água no cálice, rezando em silêncio:')}
            ${emSilencio('P', 'Pelo mistério desta água e deste vinho<br>possamos participar da divindade do vosso Filho,<br>que se dignou assumir a nossa humanidade.')}

            ${rubricaN(25, 'Em seguida, o sacerdote recebe o cálice em suas mãos e, elevando-o um pouco sobre o altar, diz em silêncio:')}
            ${emSilencio('P', 'Bendito sejais, Senhor, Deus do universo,<br>pelo vinho que recebemos de vossa bondade,<br>fruto da videira e do trabalho humano,<br>que agora vos apresentamos,<br>e que para nós se vai tornar vinho da salvação.')}
            ${rubrica('Coloca o cálice sobre o corporal.')}
            ${ACLAMACAO_OFERTA()}

            ${rubricaN(26, 'Em seguida o sacerdote, profundamente inclinado, reza em silêncio:')}
            ${emSilencio('P', 'De coração contrito e humilde,<br>sejamos, Senhor, acolhidos por vós;<br>e seja o nosso sacrifício de tal modo oferecido<br>que vos agrade, Senhor, nosso Deus.')}

            ${rubricaN(27, 'E, se for oportuno, incensa as oferendas, a cruz e o altar. Depois, o diácono ou outro ministro incensa o sacerdote e o povo.')}

            ${rubricaN(28, 'Em seguida, o sacerdote, de pé ao lado do altar, lava as mãos, dizendo em silêncio:')}
            ${emSilencio('P', 'Lavai-me, Senhor, de minhas faltas<br>e purificai-me do meu pecado.')}`)}

        ${secao('Orate, fratres', 'Convite à Oração', `
            ${rubricaN(29, 'Estando, depois, no meio do altar e voltado para o povo, o sacerdote estende e une as mãos e diz:')}
            ${orai(['Orai, irmãos e irmãs,', 'para que o meu e o vosso sacrifício', 'seja aceito por Deus Pai todo-poderoso.'])}
            <details class="anexo outras-formulas">
                <summary>Outras fórmulas</summary>
                <div class="anexo-corpo">
                    ${orai(['Orai, irmãos e irmãs,', 'para que esta nossa família,', 'reunida em nome de Cristo,', 'possa oferecer um sacrifício', 'que seja aceito por Deus Pai todo-poderoso.'])}
                    ${rubrica('Ou:', 'ou')}
                    ${orai(['Orai, irmãos e irmãs,', 'para que, trazendo ao altar', 'as alegrias e fadigas de cada dia,', 'nos disponhamos a oferecer um sacrifício', 'aceito por Deus Pai todo-poderoso.'])}
                    ${rubrica('Ou:', 'ou')}
                    ${orai(['Orai, irmãos e irmãs,', 'para que o sacrifício da Igreja,', 'nesta pausa restauradora na caminhada rumo ao céu,', 'seja aceito por Deus Pai todo-poderoso.'])}
                </div>
            </details>
            ${rubrica('O povo se levanta e responde:')}
            ${fala('R', 'Receba o Senhor por tuas mãos este sacrifício,<br>para glória do seu nome,<br>para nosso bem e de toda a sua santa Igreja.')}`)}

        ${rubricaN(30, 'Em seguida, abrindo os braços, o sacerdote profere a oração sobre as oferendas;', 'abre')}
        ${oracao('Super oblata', 'Sobre as Oferendas', l.oferendas, { amem: false })}
        ${rubrica('ao terminar, o povo aclama:')}
        ${fala('R', 'Amém.')}`;
}

/** Linha bilíngue: latim à esquerda, português à direita (como nos missais de mão). */
const bi = (quem, la, pt) => `<div class="bi-linha${quem === 'R' ? ' povo' : ''}">
        <p class="bi-la" lang="la"><span class="r">${quem === 'R' ? '℟.' : '℣.'}</span> ${la}</p>
        <p class="bi-pt"><span class="r">${SIGLAS[quem]}</span> ${pt}</p>
    </div>`;
const biRubrica = (html) => `<div class="bi-rubrica">${html}</div>`;

function prefacioESanto() {
    return `
        <section class="sacra-prefacio" aria-labelledby="titulo-prefacio">
            <span class="canto canto-se" aria-hidden="true"></span><span class="canto canto-sd" aria-hidden="true"></span>
            <span class="canto canto-ie" aria-hidden="true"></span><span class="canto canto-id" aria-hidden="true"></span>

            <p class="sacra-rotulo">Prex Eucharistica</p>
            <div class="bilingue">
                <div class="bi-cabecalho"><span lang="la">Latine</span><span>Português</span></div>
                ${biRubrica(rubricaN(31, 'Começando a Oração Eucarística, o sacerdote abre os braços e diz ou canta:'))}
                ${bi('P', 'Dóminus vobíscum.', 'O Senhor esteja convosco.')}
                ${biRubrica(rubrica('O povo responde:'))}
                ${bi('R', 'Et cum spíritu tuo.', 'Ele está no meio de nós.')}
                ${biRubrica(rubrica('Erguendo as mãos, o sacerdote prossegue:'))}
                ${bi('P', 'Sursum corda.', 'Corações ao alto.')}
                ${biRubrica(rubrica('O povo:'))}
                ${bi('R', 'Habémus ad Dóminum.', 'O nosso coração está em Deus.')}
                ${biRubrica(rubrica('O sacerdote, com os braços abertos, acrescenta:'))}
                ${bi('P', 'Grátias agámus Dómino Deo nostro.', 'Demos graças ao Senhor, nosso Deus.')}
                ${biRubrica(rubrica('O povo:'))}
                ${bi('R', 'Dignum et iustum est.', 'É nosso dever e nossa salvação.')}
            </div>

            <header class="titulo-prefacio">
                ${vereDignum()}
                <div>
                    <p class="rotulo-latim">Præfatio</p>
                    <h2 id="titulo-prefacio">Prefácio</h2>
                </div>
            </header>
            ${rubrica('O sacerdote, de braços abertos, reza ou canta o Prefácio.', 'centro')}
            ${rubrica('Ao seu final, une as mãos e, com o povo, conclui o Prefácio, cantando ou em voz alta dizendo:', 'centro')}

            ${faixaSanctus()}
            <div class="sanctus">
                <p class="sanctus-pt"><span class="capitular capitular-grande" aria-hidden="true">S</span><span class="sr">S</span>anto, Santo, Santo,<br>
                    Senhor, Deus do universo.<br>
                    O céu e a terra proclamam a vossa glória.<br>
                    <span class="hosana">Hosana nas alturas!</span><br>
                    Bendito o que vem em nome do Senhor!<br>
                    <span class="hosana">Hosana nas alturas!</span></p>
                <p class="sanctus-la" lang="la">Sanctus, Sanctus, Sanctus<br>
                    Dóminus Deus Sábaoth.<br>
                    Pleni sunt cæli et terra glória tua.<br>
                    <span class="hosana">Hosánna in excélsis.</span><br>
                    Benedíctus qui venit in nómine Dómini.<br>
                    <span class="hosana">Hosánna in excélsis.</span></p>
            </div>
        </section>

        ${rubricaN(32, 'Em todas as Missas, o sacerdote pode cantar as partes mais importantes da Oração Eucarística.', 'abre')}`;
}

/* ======================================================================
   Ordo Missæ em latim (Missale Romanum, editio typica tertia, 2002, nn. 1–30).
   As leituras e as orações do dia seguem em português: o site não tem o
   Lecionário nem o Próprio em latim.
   ====================================================================== */

/*
 * Os próprios do dia (em português) entram no bloco latino guardados num
 * comentário, para que a silabação latina não lhes toque; voltam depois.
 */
let guardados = [];
const guarda = (html) => (html ? `<!--g${guardados.push(html) - 1}-->` : '');
const guardaNota = (texto) => guarda(notaDoDia(texto));
function latino(html) {
    guardados = [];
    const pronto = silabar(html());
    return pronto.replace(/<!--g(\d+)-->/g, (_, n) => guardados[n]);
}

const notaVernacula = () => rubrica('Texto do dia somente em português.', 'nota-vernacula');

function ritosIniciaisLa(l, { domingo, regra, antifonaEntrada }) {
    const gloriaLa = `
        ${rubricaN(8, 'Quando for prescrito, canta-se ou recita-se em seguida o hino:')}
        ${emLinhas(GLORIA_LA, true)}`;
    return `
        <div class="divisao"><span>Ritus initiales</span></div>

        ${rubricaN(1, 'Reunido o povo, o sacerdote dirige-se com os ministros ao altar, enquanto se executa o canto de entrada.', 'abre')}
        ${antifonaEntrada ? `${notaVernacula()}${guarda(antifonaEntrada)}` : ''}
        ${rubrica('Chegando ao altar, faz com os ministros uma profunda inclinação, beija o altar em sinal de veneração e, se for oportuno, incensa a cruz e o altar. Depois se dirige com os ministros à cadeira.')}

        ${secao('Salutatio', 'Saudação', `
            ${rubrica('Terminado o canto de entrada, o sacerdote e os fiéis, todos de pé, fazem o sinal da cruz, enquanto o sacerdote, voltado para o povo, diz:')}
            ${fala('P', 'In nómine Patris, et Fílii, et Spíritus Sancti.', SINAL_CRUZ)}
            ${rubrica('O povo responde:')}
            ${fala('R', 'Amen.')}
            ${rubricaN(2, 'Em seguida, o sacerdote, abrindo os braços, saúda o povo com uma das seguintes fórmulas:')}
            ${formula('a', '', 'Grátia Dómini nostri Iesu Christi, et cáritas Dei, et communicátio Sancti Spíritus sit cum ómnibus vobis.')}
            ${rubrica('Ou:', 'ou')}
            ${formula('b', '', 'Grátia vobis et pax a Deo Patre nostro et Dómino Iesu Christo.')}
            ${rubrica('Ou:', 'ou')}
            ${formula('c', '', 'Dóminus vobíscum.')}
            ${rubrica('O povo responde:')}
            ${fala('R', 'Et cum spíritu tuo.')}
            <div class="nota-bispo">
                ${rubrica('O Bispo, em lugar de <span class="negro">Dóminus vobíscum</span>, nesta primeira saudação diz:')}
                ${fala('P', 'Pax vobis.')}
            </div>
            ${rubricaN(3, 'O sacerdote, o diácono ou outro ministro poderá, com brevíssimas palavras, introduzir os fiéis na Missa do dia.')}`)}

        ${secao('Actus pænitentialis', 'Ato Penitencial', `
            ${domingo ? rubrica('* Aos domingos, especialmente no tempo pascal, no lugar do Ato Penitencial habitual pode-se fazer a bênção e a aspersão da água em memória do Batismo.', 'nota-rodape') : ''}
            ${rubricaN(4, 'Segue-se o ato penitencial, para o qual o sacerdote convida os fiéis, dizendo:')}
            ${fala('P', CONVITE_LA)}
            ${rubrica('Faz-se breve silêncio. Depois, todos juntos fazem a confissão:')}
            <div class="texto confissao">
                <p>Confíteor Deo omnipoténti et vobis, fratres, quia peccávi nimis cogitatióne, verbo, ópere et omissióne:</p>
                ${rubrica('e, batendo no peito, dizem:', 'interna')}
                <p>mea culpa, mea culpa, mea máxima culpa.</p>
                ${rubrica('E prosseguem:', 'interna')}
                <p>Ideo precor beátam Maríam semper Vírginem, omnes Angelos et Sanctos, et vos, fratres, oráre pro me ad Dóminum Deum nostrum.</p>
            </div>
            ${rubrica('Segue-se a absolvição sacerdotal:')}
            ${fala('P', ABSOLVICAO_LA)}
            ${rubrica('O povo responde:')}
            ${fala('R', 'Amen.')}

            <details class="anexo outras-formulas">
                <summary>Outras fórmulas</summary>
                <div class="anexo-corpo">
                    ${rubricaN(5, 'O sacerdote convida os fiéis ao ato penitencial:')}
                    ${fala('P', CONVITE_LA)}
                    ${rubrica('Após um momento de silêncio, o sacerdote diz:')}
                    ${fala('P', 'Miserére nostri, Dómine.')}
                    ${fala('R', 'Quia peccávimus tibi.')}
                    ${fala('P', 'Osténde nobis, Dómine, misericórdiam tuam.')}
                    ${fala('R', 'Et salutáre tuum da nobis.')}
                    ${fala('P', ABSOLVICAO_LA)}
                    ${fala('R', 'Amen.')}

                    ${rubricaN(6, 'O sacerdote convida os fiéis ao ato penitencial:')}
                    ${fala('P', CONVITE_LA)}
                    ${rubrica('Após um momento de silêncio, o sacerdote, o diácono ou outro ministro propõe as seguintes invocações ou outras semelhantes com <span class="negro">Kýrie, eléison</span>:')}
                    ${fala('P', 'Qui missus es sanáre contrítos corde: Kýrie, eléison.')}
                    ${fala('R', 'Kýrie, eléison.')}
                    ${fala('P', 'Qui peccatóres vocáre venísti: Christe, eléison.')}
                    ${fala('R', 'Christe, eléison.')}
                    ${fala('P', 'Qui ad déxteram Patris sedes, ad interpellándum pro nobis: Kýrie, eléison.')}
                    ${fala('R', 'Kýrie, eléison.')}
                    ${fala('P', ABSOLVICAO_LA)}
                    ${fala('R', 'Amen.')}
                </div>
            </details>`)}

        ${secao('Kyrie', 'Kýrie', `
            ${rubricaN(7, 'Seguem-se as invocações <span class="negro">Kýrie, eléison</span>, caso já não tenham ocorrido no ato penitencial.')}
            ${fala('P', 'Kýrie, eléison.')}${fala('R', 'Kýrie, eléison.')}
            ${fala('P', 'Christe, eléison.')}${fala('R', 'Christe, eléison.')}
            ${fala('P', 'Kýrie, eléison.')}${fala('R', 'Kýrie, eléison.')}`)}

        ${secao('Gloria in excelsis', 'Glória', regra.diz
        ? `${guardaNota(regra.motivo && escapar(regra.motivo))}${gloriaLa}`
        : `${guardaNota(regra.motivo && escapar(regra.motivo))}
            <details class="anexo outras-formulas">
                <summary>Hino Glória in excélsis</summary>
                <div class="anexo-corpo">${gloriaLa}</div>
            </details>`)}

        ${rubricaN(9, 'Terminado o hino, de mãos unidas, o sacerdote diz:')}
        ${fala('P', 'Orémus.')}
        ${rubrica('E todos oram com o sacerdote, por algum tempo, em silêncio. Então o sacerdote, de braços abertos, profere a oração Coleta;')}
        ${l.dia ? `${notaVernacula()}${guarda(oracao('Collecta', 'Oração do Dia', l.dia, { amem: false }))}` : ''}
        ${rubrica('ao terminar, o povo aclama:')}
        ${fala('R', 'Amen.')}`;
}

const fimDaLeituraLa = () => `
        ${rubrica('Para indicar o fim da leitura, o leitor aclama:')}
        ${fala('L', 'Verbum Dómini.')}
        ${rubrica('Todos respondem:')}
        ${fala('R', 'Deo grátias.')}`;

function liturgiaDaPalavraLa(l, ordinario = false) {
    const temSegunda = ordinario || (l.segundaLeitura && typeof l.segundaLeitura === 'object' && l.segundaLeitura.texto);
    const ev = l.evangelho;
    const temLeituras = !ordinario && (l.primeiraLeitura || ev);
    return `
        <div class="divisao"><span>Liturgia verbi</span></div>
        ${temLeituras ? rubrica('Leituras do dia somente em português.', 'nota-vernacula') : ''}

        ${rubricaN(10, 'O leitor dirige-se ao ambão e proclama a primeira leitura, que todos ouvem sentados.', 'abre')}
        ${guarda(leitura('Lectio prima', 'Primeira Leitura', l.primeiraLeitura, { conclusao: false }))}
        ${fimDaLeituraLa()}

        ${rubricaN(11, 'O salmista ou o cantor canta ou recita o salmo, e o povo, o refrão.', 'abre')}
        ${guarda(salmo(l.salmo))}

        ${temSegunda ? `
        ${rubricaN(12, 'Se houver uma segunda leitura, o leitor a proclama do ambão, como descrito acima.', 'abre')}
        ${guarda(leitura('Lectio altera', 'Segunda Leitura', l.segundaLeitura, { conclusao: false }))}
        ${fimDaLeituraLa()}` : ''}

        ${secao('Acclamatio ante Evangelium', 'Aclamação ao Evangelho', `
            ${ordinario ? '' : guardaNota(escapar(notaAclamacao(l.liturgia)))}
            ${rubricaN(13, 'Segue-se o Aleluia ou outro canto estabelecido pelas rubricas, conforme o tempo litúrgico exige.')}`)}

        ${rubricaN(14, 'Enquanto isso, o sacerdote, quando se usa incenso, coloca-o no turíbulo. O diácono, que vai proclamar o Evangelho, inclinando-se profundamente diante do sacerdote, pede a bênção em voz baixa:', 'abre')}
        ${emSilencio('D', 'Iube, domne, benedícere.')}
        ${rubrica('O sacerdote diz em voz baixa:')}
        ${emSilencio('P', 'Dóminus sit in corde tuo et in lábiis tuis: ut digne et competénter annúnties Evangélium suum: in nómine Patris, et Fílii, <span class="r">✠</span> et Spíritus Sancti.')}
        ${rubrica('O diácono faz o sinal da cruz e responde:')}
        ${fala('D', 'Amen.')}
        ${rubrica('Se não houver diácono, o sacerdote, inclinado diante do altar, reza em silêncio:')}
        ${emSilencio('P', 'Munda cor meum ac lábia mea, omnípotens Deus, ut sanctum Evangélium tuum digne váleam nuntiáre.')}

        ${rubricaN(15, 'O diácono ou o sacerdote dirige-se ao ambão, acompanhado, se for oportuno, pelos ministros com o incenso e velas, e diz:', 'abre')}
        ${fala('P', 'Dóminus vobíscum.')}
        ${rubrica('O povo responde:')}
        ${fala('R', 'Et cum spíritu tuo.')}
        ${rubrica('O diácono ou o sacerdote diz:')}
        ${fala('P', `Léctio sancti Evangélii secúndum ${escapar(evangelistaLatim(segundoQuem(ev))).replace(/\.$/, '')}.`, SINAL_CRUZ)}
        ${rubrica('E, enquanto isso, faz o sinal da cruz sobre o livro e, depois, sobre si mesmo, na fronte, na boca e no peito.')}
        ${rubrica('O povo aclama:')}
        ${fala('R', 'Glória tibi, Dómine.')}
        ${rubrica('Então o diácono ou o sacerdote, se for o caso, incensa o livro, e proclama o Evangelho.')}
        ${guarda(leitura('Evangelium', 'Evangelho', ev, { evangelho: true, conclusao: false, titulo: false }))}

        ${rubricaN(16, 'Terminado o Evangelho, o diácono ou o sacerdote aclama:')}
        ${fala('P', 'Verbum Dómini.')}
        ${rubrica('Todos respondem:')}
        ${fala('R', 'Laus tibi, Christe.')}
        ${rubrica('Depois beija o livro, dizendo em silêncio:')}
        ${emSilencio('P', 'Per evangélica dicta deleántur nostra delícta.')}`;
}

/** «segundo João» → «Ioánnem» (acusativo, como no Missal). */
function evangelistaLatim(nome) {
    const n = String(nome || '').toLowerCase();
    if (n.startsWith('mat')) return 'Matthǽum';
    if (n.startsWith('mar')) return 'Marcum';
    if (n.startsWith('luc')) return 'Lucam';
    if (n.startsWith('jo')) return 'Ioánnem';
    return 'N.';
}

function homiliaAteOracaoUniversalLa(l, data, ordinario = false) {
    const regra = ordinario ? { diz: true } : regraDoCredo(l.liturgia, data);
    const corpo = `
        ${rubricaN(18, 'Terminada a homilia, quando prescrito, canta-se ou recita-se o símbolo ou profissão de fé:')}
        ${emLinhas(CREDO_NICENO_LA, true)}
        <details class="anexo outras-formulas">
            <summary>Símbolo dos Apóstolos</summary>
            <div class="anexo-corpo">
                ${rubricaN(19, 'No lugar do símbolo niceno-constantinopolitano, pode-se usar, sobretudo nos tempos da Quaresma e da Páscoa, a profissão de fé batismal da Igreja Romana, o assim chamado símbolo dos Apóstolos:')}
                ${emLinhas(CREDO_APOSTOLOS_LA, true)}
            </div>
        </details>`;
    return `
        ${secao('Homilia', 'Homilia', `
            ${rubricaN(17, 'Em seguida, faz-se a homilia, que compete ao sacerdote ou diácono; ela é obrigatória em todos domingos e festas de preceito e recomendada também nos outros dias.')}`)}
        ${secao('Credo', 'Profissão de Fé', regra.diz
        ? `${guardaNota(regra.motivo && escapar(regra.motivo))}${corpo}`
        : `${guardaNota(regra.motivo && escapar(regra.motivo))}
            <details class="anexo outras-formulas">
                <summary>Profissão de fé</summary>
                <div class="anexo-corpo">${corpo}</div>
            </details>`)}
        ${secao('Oratio universalis', 'Oração Universal', `
            ${rubricaN(20, 'Em seguida, faz-se a oração universal ou dos fiéis.')}`)}`;
}

function preparacaoDasOferendasLa(l) {
    const linhas = (ls) => ls.join('<br>');
    const aclamacao = `
            ${rubrica('Se o canto da preparação das oferendas não continuar, o sacerdote poderá recitar em voz alta as palavras acima, e o povo acrescentar a aclamação:')}
            ${fala('R', 'Benedíctus Deus in sǽcula.')}`;
    return `
        <div class="divisao"><span>Liturgia eucharistica</span></div>

        ${secao('Præparatio donorum', 'Preparação das Oferendas', `
            ${rubricaN(21, 'Inicia-se o canto da preparação das oferendas, enquanto os ministros colocam no altar o corporal, o sanguinho, o cálice, a pala e o Missal.')}
            ${rubricaN(22, 'Convém que os fiéis expressem sua participação trazendo uma oferenda, seja pão e vinho para a celebração da Eucaristia, seja outro donativo para auxílio da comunidade e dos pobres.')}

            ${rubricaN(23, 'O sacerdote, de pé junto ao altar, recebe a patena com o pão em suas mãos e, levantando-a um pouco sobre o altar, diz em silêncio:')}
            ${emSilencio('P', linhas(['Benedíctus es, Dómine, Deus univérsi,', 'quia de tua largitáte accépimus panem,', 'quem tibi offérimus,', 'fructum terræ et óperis mánuum hóminum:', 'ex quo nobis fiet panis vitæ.']))}
            ${rubrica('Em seguida, coloca a patena com o pão sobre o corporal.')}
            ${aclamacao}

            ${rubricaN(24, 'O diácono ou o sacerdote coloca o vinho e um pouco d’água no cálice, rezando em silêncio:')}
            ${emSilencio('P', linhas(['Per huius aquæ et vini mystérium', 'eius efficiámur divinitátis consórtes,', 'qui humanitátis nostræ fíeri dignátus est párticeps.']))}

            ${rubricaN(25, 'Em seguida, o sacerdote recebe o cálice em suas mãos e, elevando-o um pouco sobre o altar, diz em silêncio:')}
            ${emSilencio('P', linhas(['Benedíctus es, Dómine, Deus univérsi,', 'quia de tua largitáte accépimus vinum,', 'quod tibi offérimus,', 'fructum vitis et óperis mánuum hóminum,', 'ex quo nobis fiet potus spiritális.']))}
            ${rubrica('Coloca o cálice sobre o corporal.')}
            ${aclamacao}

            ${rubricaN(26, 'Em seguida o sacerdote, profundamente inclinado, reza em silêncio:')}
            ${emSilencio('P', linhas(['In spíritu humilitátis et in ánimo contríto', 'suscipiámur a te, Dómine;', 'et sic fiat sacrifícium nostrum in conspéctu tuo hódie,', 'ut pláceat tibi, Dómine Deus.']))}

            ${rubricaN(27, 'E, se for oportuno, incensa as oferendas, a cruz e o altar. Depois, o diácono ou outro ministro incensa o sacerdote e o povo.')}

            ${rubricaN(28, 'Em seguida, o sacerdote, de pé ao lado do altar, lava as mãos, dizendo em silêncio:')}
            ${emSilencio('P', linhas(['Lava me, Dómine, ab iniquitáte mea,', 'et a peccáto meo munda me.']))}`)}

        ${secao('Orate, fratres', 'Convite à Oração', `
            ${rubricaN(29, 'Estando, depois, no meio do altar e voltado para o povo, o sacerdote estende e une as mãos e diz:')}
            ${fala('P', linhas(['Oráte, fratres:', 'ut meum ac vestrum sacrifícium', 'acceptábile fiat apud Deum Patrem omnipoténtem.']))}
            ${rubrica('O povo se levanta e responde:')}
            ${fala('R', linhas(['Suscípiat Dóminus sacrifícium de mánibus tuis', 'ad laudem et glóriam nóminis sui,', 'ad utilitátem quoque nostram', 'totiúsque Ecclésiæ suæ sanctæ.']))}`)}

        ${rubricaN(30, 'Em seguida, abrindo os braços, o sacerdote profere a oração sobre as oferendas;', 'abre')}
        ${l.oferendas ? `${notaVernacula()}${guarda(oracao('Super oblata', 'Sobre as Oferendas', l.oferendas, { amem: false }))}` : ''}
        ${rubrica('ao terminar, o povo aclama:')}
        ${fala('R', 'Amen.')}`;
}

const CONVITE_LA = 'Fratres, agnoscámus peccáta nostra, ut apti simus ad sacra mystéria celebránda.';
const ABSOLVICAO_LA = 'Misereátur nostri omnípotens Deus et, dimíssis peccátis nostris, perdúcat nos ad vitam ætérnam.';

const GLORIA_LA = [
    'Glória in excélsis Deo', 'et in terra pax homínibus bonæ voluntátis.', 'Laudámus te,', 'benedícimus te,', 'adorámus te,',
    'glorificámus te,', 'grátias ágimus tibi propter magnam glóriam tuam,', 'Dómine Deus, Rex cæléstis,', 'Deus Pater omnípotens.',
    'Dómine Fili Unigénite, Iesu Christe,', 'Dómine Deus, Agnus Dei, Fílius Patris,', 'qui tollis peccáta mundi, miserére nobis;',
    'qui tollis peccáta mundi, súscipe deprecatiónem nostram.', 'Qui sedes ad déxteram Patris, miserére nobis.',
    'Quóniam tu solus Sanctus, tu solus Dóminus,', 'tu solus Altíssimus,', 'Iesu Christe, cum Sancto Spíritu: in glória Dei Patris.', 'Amen.'
];

const CREDO_NICENO_LA = [
    'Credo in unum Deum,', 'Patrem omnipoténtem,', 'factórem cæli et terræ,', 'visibílium ómnium et invisibílium.',
    'Et in unum Dóminum Iesum Christum,', 'Fílium Dei Unigénitum,', 'et ex Patre natum ante ómnia sǽcula.',
    'Deum de Deo, lumen de lúmine, Deum verum de Deo vero,', 'génitum, non factum, consubstantiálem Patri:', 'per quem ómnia facta sunt.',
    'Qui propter nos hómines et propter nostram salútem', 'descéndit de cælis.',
    { rubrica: 'Ad verba quæ sequuntur, usque ad <span class="negro">factus est</span>, omnes se inclinant.' },
    'Et incarnátus est de Spíritu Sancto', 'ex María Vírgine, et homo factus est.',
    { rubrica: '' },
    'Crucifíxus étiam pro nobis sub Póntio Piláto;', 'passus et sepúltus est,', 'et resurréxit tértia die, secúndum Scriptúras,',
    'et ascéndit in cælum, sedet ad déxteram Patris.', 'Et íterum ventúrus est cum glória,', 'iudicáre vivos et mórtuos,',
    'cuius regni non erit finis.', 'Et in Spíritum Sanctum, Dóminum et vivificántem:', 'qui ex Patre Filióque procédit.',
    'Qui cum Patre et Fílio simul adorátur et conglorificátur:', 'qui locútus est per prophétas.',
    'Et unam, sanctam, cathólicam et apostólicam Ecclésiam.', 'Confíteor unum baptísma in remissiónem peccatórum.',
    'Et exspécto resurrectiónem mortuórum,', 'et vitam ventúri sǽculi. Amen.'
];

const CREDO_APOSTOLOS_LA = [
    'Credo in Deum', 'Patrem omnipoténtem, Creatórem cæli et terræ,', 'et in Iesum Christum, Fílium eius únicum,', 'Dóminum nostrum,',
    { rubrica: 'Ad verba quæ sequuntur, usque ad <span class="negro">María Vírgine</span>, omnes se inclinant.' },
    'qui concéptus est de Spíritu Sancto,', 'natus ex María Vírgine,',
    { rubrica: '' },
    'passus sub Póntio Piláto,', 'crucifíxus, mórtuus, et sepúltus,', 'descéndit ad ínferos,', 'tértia die resurréxit a mórtuis,',
    'ascéndit ad cælos,', 'sedet ad déxteram Dei Patris omnipoténtis,', 'inde ventúrus est iudicáre vivos et mórtuos.',
    'Credo in Spíritum Sanctum,', 'sanctam Ecclésiam cathólicam,', 'sanctórum communiónem,', 'remissiónem peccatórum,',
    'carnis resurrectiónem,', 'vitam ætérnam. Amen.'
];

/**
 * Botões do alto da página e a janela «Baixar PDF»: com ou sem as leituras do
 * dia, a Oração Eucarística e a língua. O PDF sai da impressão do navegador.
 */
function acoesLivreto({ dataQ, ordinario, dia }) {
    const opcao = (nome, valor, titulo, detalhe, marcada) => `
                <label class="ml-opcao"><input type="radio" name="${nome}" value="${valor}"${marcada ? ' checked' : ''}>
                    <span class="ml-opcao-corpo"><span class="ml-opcao-titulo">${titulo}</span>${detalhe ? `<span class="ml-opcao-detalhe">${detalhe}</span>` : ''}</span></label>`;
    const chip = (nome, valor, rotulo, marcada) => `<label class="ml-chip"><input type="radio" name="${nome}" value="${valor}"${marcada ? ' checked' : ''}><span>${rotulo}</span></label>`;
    return `
            <div class="acoes-missa">
                ${ordinario
        ? `<a class="botao" href="/missa?data=${dataQ}">Missa do dia</a>`
        : `<a class="botao" href="/?data=${dataQ}">Só as leituras</a>`}
                <button class="botao" type="button" data-abrir-livreto aria-haspopup="dialog">Baixar PDF</button>
            </div>
            <dialog class="modal-livreto" id="modal-livreto" aria-labelledby="ml-titulo"
                data-modo="${ordinario ? 'ordinario' : 'dia'}"
                data-url-dia="/missa?data=${dataQ}&amp;imprimir=1"
                data-url-ordinario="/missa?data=${dataQ}&amp;ordinario=1&amp;imprimir=1">
                <form method="dialog" class="ml-form">
                    <button class="ml-fechar" value="cancelar" aria-label="Fechar">×</button>
                    <p class="rotulo-latim">Libellus Missæ</p>
                    <h2 class="ml-titulo" id="ml-titulo">Baixar livreto em PDF</h2>
                    <fieldset class="ml-grupo">
                        <legend>Conteúdo</legend>
                        ${opcao('ml-conteudo', 'dia', 'Com as leituras do dia', dia ? `${dia}: leituras, salmo, antífonas e orações próprias.` : 'Leituras, salmo, antífonas e orações próprias da data escolhida.', !ordinario)}
                        ${opcao('ml-conteudo', 'ordinario', 'Só o Ordinário', 'Sem as leituras e orações do dia; serve para qualquer Missa.', ordinario)}
                    </fieldset>
                    <p class="ml-todas">O Ordinário traz as Orações Eucarísticas I, II e III, uma depois da outra.</p>
                    <fieldset class="ml-grupo ml-grupo-prece">
                        <legend>Oração Eucarística</legend>
                        <div class="ml-chips">${chip('ml-prece', '1', 'I · Cânon Romano', true)}${chip('ml-prece', '2', 'II')}${chip('ml-prece', '3', 'III')}</div>
                    </fieldset>
                    <fieldset class="ml-grupo">
                        <legend>Língua</legend>
                        <div class="ml-chips">${chip('ml-lingua', 'pt', 'Português', true)}${chip('ml-lingua', 'la', 'Latim')}</div>
                    </fieldset>
                    <p class="ml-nota">Sai em A5, uma página por folha. Na janela de impressão, escolha <b>Salvar como PDF</b>.</p>
                    <div class="ml-acoes">
                        <button class="ml-cancelar" value="cancelar">Cancelar</button>
                        <button class="botao ml-gerar" type="button" data-gerar-livreto>Gerar PDF</button>
                    </div>
                </form>
            </dialog>`;
}

/**
 * Página da Missa. Com `ordinario`, sai só o Ordinário — sem leituras, salmo,
 * antífonas e orações do dia; Glória e Creio por extenso; Cânon com as formas
 * comuns —, próprio para um livreto que serve a qualquer Missa.
 */
function paginaMissa({ data, liturgia, ordinario = false }) {
    const l = ordinario ? {} : liturgia;
    const antifonas = l.antifonas || {};
    const [a, m, d] = data.split('-').map(Number);
    const domingo = ordinario || new Date(Date.UTC(a, m - 1, d)).getUTCDay() === 0;
    const regra = ordinario ? { diz: true } : regraDoGloria(l.liturgia, data);
    const dataQ = escapar(data);

    const abertura = ordinario ? `
        <header class="abertura">
            <p class="rotulo-latim">Ordo Missæ</p>
            <h1 class="titulo-pagina">${tituloRubroNegro('Ordinário da Missa')}</h1>
            <p class="cor-liturgica">Sem as leituras e as orações próprias do dia</p>
            ${fleurao()}
            ${acoesLivreto({ dataQ, ordinario, dia: '' })}
        </header>` : `
        <header class="abertura">
            <p class="rotulo-latim">Ordo Missæ</p>
            <h1 class="titulo-pagina">${tituloRubroNegro(escapar(l.liturgia || 'Liturgia do dia'))}</h1>
            ${l.cor ? `<p class="cor-liturgica"><span class="amostra" aria-hidden="true"></span>Cor litúrgica: ${escapar(l.cor)}</p>` : ''}
            ${fleurao()}
            <p class="so-impressao capa-livreto">${escapar(dataPorExtenso(data))}</p>
            ${acoesLivreto({ dataQ, ordinario, dia: escapar(l.liturgia || '') })}
        </header>`;

    return `
        ${cabecalhoCorrente(ordinario ? 'Ordo Missæ' : tempoLatim(l.liturgia), '', data)}
        ${ordinario ? '' : navegacaoDatas('/missa', data)}
        ${cabeceira('calice', { anjos: true })}
        ${abertura}

        <div class="corpo-missal ordo${ordinario ? ' ordo-ordinario' : ''}">
            <input type="radio" name="lingua-canon" id="lingua-pt" class="lingua-opcao" value="pt" checked>
            <input type="radio" name="lingua-canon" id="lingua-la" class="lingua-opcao" value="la">
            <div class="lingua-topo">
                <div class="lingua-alterna" role="group" aria-label="Língua da Missa">
                    <label for="lingua-pt"><span class="lingua-marca" aria-hidden="true">✠</span>Português</label>
                    <label for="lingua-la" lang="la"><span class="lingua-marca" aria-hidden="true">✠</span>Latine</label>
                </div>
                <p class="lingua-nota so-la">Textos em latim (Missale Romanum, 2002); rubricas, leituras e orações do dia em português.</p>
            </div>

            <div class="ordo-lingua so-pt" lang="pt-BR">
            <div class="divisao"><span>Ritos Iniciais</span></div>

            ${rubricaN(1, 'Reunido o povo, o sacerdote dirige-se com os ministros ao altar, enquanto se executa o canto de entrada.', 'abre')}
            ${antifona('Introitus', 'Antífona da Entrada', antifonas.entrada)}
            ${rubrica('Chegando ao altar, faz com os ministros uma profunda inclinação, beija o altar em sinal de veneração e, se for oportuno, incensa a cruz e o altar. Depois se dirige com os ministros à cadeira.')}

            ${saudacao()}
            ${atoPenitencial(domingo)}
            ${kyrie()}
            ${gloria(regra)}
            ${coleta(l.dia)}
            ${liturgiaDaPalavra(l, ordinario)}
            ${homiliaAteOracaoUniversal(l, data, ordinario)}
            ${preparacaoDasOferendas(l)}
            </div>
            <div class="ordo-lingua so-la" lang="la">
            ${latino(() => `
            ${ritosIniciaisLa(l, { domingo, regra, antifonaEntrada: antifona('Introitus', 'Antífona da Entrada', antifonas.entrada) })}
            ${liturgiaDaPalavraLa(l, ordinario)}
            ${homiliaAteOracaoUniversalLa(l, data, ordinario)}
            ${preparacaoDasOferendasLa(l)}`)}
            </div>
            ${prefacioESanto()}
            ${oracoesEucaristicas({ data, liturgia: l, domingo, ordinario })}
        </div>
        ${vinhetaFinal()}`;
}

module.exports = { paginaMissa, regraDoGloria };
