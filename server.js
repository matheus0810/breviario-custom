const path = require('path');
const express = require('express');

const { normalizarData, corLiturgica } = require('./src/util');
const { liturgiaDiaria, horaDoOficio, urlLirio } = require('./src/fontes');
const { layout, paginaErro, navegacaoDatas } = require('./src/views/layout');
const { paginaDiaria } = require('./src/views/diaria');
const { paginaMissa } = require('./src/views/missa');
const { paginaHoras, HORAS } = require('./src/views/horas');

const app = express();
app.disable('x-powered-by');

app.use('/static', express.static(path.join(__dirname, 'public'), { maxAge: '1d' }));

/** Hora sugerida conforme o relógio de Brasília. */
function horaDoMomento() {
    const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
    if (h >= 4 && h < 6) return 'invitatorio';
    if (h >= 6 && h < 15) return 'laudes';
    if (h >= 15 && h < 20) return 'vesperas';
    return 'completas';
}

app.get('/', async (req, res) => {
    const data = normalizarData(req.query.data);
    try {
        const liturgia = await liturgiaDiaria(data);
        res.set('Cache-Control', 'public, max-age=0, s-maxage=3600');
        res.send(layout({
            titulo: liturgia.liturgia || 'Liturgia Diária',
            secao: 'diaria',
            cor: corLiturgica(liturgia.cor),
            descricao: `Leituras e orações da Missa — ${liturgia.liturgia || ''}`,
            conteudo: paginaDiaria({ data, liturgia })
        }));
    } catch (erro) {
        console.error('Liturgia diária:', erro);
        res.status(502).send(paginaErro({
            titulo: 'Liturgia Diária',
            secao: 'diaria',
            navegacao: navegacaoDatas('/', data),
            mensagem: 'Não foi possível carregar as leituras deste dia agora. Tente novamente em instantes.'
        }));
    }
});

app.get('/missa', async (req, res) => {
    const data = normalizarData(req.query.data);
    if (req.query.ordinario === '1') {
        res.set('Cache-Control', 'public, max-age=0, s-maxage=86400');
        return res.send(layout({
            titulo: 'Ordinário da Missa',
            secao: 'diaria',
            descricao: 'Ordinário da Missa, sem as leituras do dia, em português ou latim — pronto para imprimir como livreto.',
            conteudo: paginaMissa({ data, liturgia: {}, ordinario: true })
        }));
    }
    try {
        const liturgia = await liturgiaDiaria(data);
        res.set('Cache-Control', 'public, max-age=0, s-maxage=3600');
        res.send(layout({
            titulo: `Ordinário da Missa — ${liturgia.liturgia || data}`,
            secao: 'diaria',
            cor: corLiturgica(liturgia.cor),
            descricao: `Ordinário da Missa com o próprio do dia — ${liturgia.liturgia || ''}`,
            conteudo: paginaMissa({ data, liturgia })
        }));
    } catch (erro) {
        console.error('Ordinário da Missa:', erro);
        res.status(502).send(paginaErro({
            titulo: 'Ordinário da Missa',
            secao: 'diaria',
            navegacao: navegacaoDatas('/missa', data),
            mensagem: 'Não foi possível carregar a liturgia deste dia agora. Tente novamente em instantes.'
        }));
    }
});

app.get('/liturgia', async (req, res) => {
    const data = normalizarData(req.query.data);
    const pedida = String(req.query.hora || '').toLowerCase();
    const hora = HORAS.some((h) => h.slug === pedida) ? pedida : horaDoMomento();
    try {
        const oficio = await horaDoOficio(data, hora, String(req.query.salmo || ''));
        res.set('Cache-Control', 'public, max-age=0, s-maxage=3600');
        res.send(layout({
            titulo: `${HORAS.find((h) => h.slug === hora).nome} — ${oficio.dia.titulo || data}`,
            secao: 'horas',
            cor: corLiturgica(oficio.dia.cor),
            descricao: `Liturgia das Horas — ${oficio.dia.titulo || ''}`,
            conteudo: paginaHoras({ data, hora, oficio })
        }));
    } catch (erro) {
        console.error('Liturgia das Horas:', erro);
        res.status(502).send(paginaErro({
            titulo: 'Liturgia das Horas',
            secao: 'horas',
            navegacao: navegacaoDatas('/liturgia', data, { hora }),
            mensagem: 'Não foi possível carregar esta hora agora. Você pode abri-la diretamente no Lírio Católico.',
            linkExterno: urlLirio(data, hora),
            rotuloLink: 'Abrir no Lírio Católico'
        }));
    }
});

// Endereços antigos
app.get(['/leituras', '/horas'], (req, res) => {
    const destino = req.path === '/horas' ? '/liturgia' : '/';
    const consulta = new URLSearchParams(req.query).toString();
    res.redirect(301, consulta ? `${destino}?${consulta}` : destino);
});

app.use((req, res) => {
    res.status(404).send(paginaErro({
        titulo: 'Página não encontrada',
        secao: '',
        mensagem: 'Esta página não existe. Use o menu acima para abrir a Liturgia Diária ou a Liturgia das Horas.'
    }));
});

if (require.main === module) {
    const porta = process.env.PORT || 3000;
    app.listen(porta, () => console.log(`Breviário em http://localhost:${porta}`));
}

module.exports = app;
