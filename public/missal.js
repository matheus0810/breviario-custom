(function () {
    'use strict';

    /* Tamanho do texto, lembrado neste navegador */
    var CHAVE = 'breviario:escala';
    var raiz = document.documentElement;
    function aplicar(escala) { raiz.style.setProperty('--escala', String(escala)); }
    var escala = 1;
    try { escala = parseFloat(localStorage.getItem(CHAVE)) || 1; } catch (e) { /* armazenamento indisponível */ }
    aplicar(escala);

    document.addEventListener('click', function (evento) {
        var botao = evento.target.closest('[data-tamanho]');
        if (!botao) return;
        escala = Math.min(1.5, Math.max(0.85, Math.round((escala + Number(botao.dataset.tamanho) * 0.08) * 100) / 100));
        aplicar(escala);
        try { localStorage.setItem(CHAVE, String(escala)); } catch (e) { /* ignora */ }
    });

    /* Língua do Cânon (português ou latim), lembrada neste navegador */
    var CHAVE_LINGUA = 'breviario:lingua-canon';
    try {
        var lingua = localStorage.getItem(CHAVE_LINGUA);
        var opcao = lingua && document.getElementById('lingua-' + lingua);
        if (opcao) opcao.checked = true;
    } catch (e) { /* armazenamento indisponível */ }
    document.addEventListener('change', function (evento) {
        if (evento.target.name !== 'lingua-canon') return;
        try { localStorage.setItem(CHAVE_LINGUA, evento.target.value); } catch (e) { /* ignora */ }
    });

    /* Livreto: carrega as imagens adiadas antes de abrir a impressão. */
    function carregarImagens() {
        var imagens = Array.prototype.slice.call(document.images);
        imagens.forEach(function (i) { i.loading = 'eager'; });
        return Promise.all(imagens.map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; }));
    }
    window.addEventListener('beforeprint', carregarImagens);
    document.addEventListener('click', function (evento) {
        var botao = evento.target.closest && evento.target.closest('[data-imprimir]');
        if (!botao) return;
        botao.disabled = true;
        var pronto = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        Promise.all([carregarImagens(), pronto]).then(function () {
            botao.disabled = false;
            window.print();
        });
    });

    /* /missa?…&imprimir=1 abre a impressão assim que a página carrega. */
    if (/[?&]imprimir=1\b/.test(location.search)) {
        window.addEventListener('load', function () {
            var botao = document.querySelector('[data-imprimir]');
            if (botao) setTimeout(function () { botao.click(); }, 300);
        });
    }

    var CHAVE_PRECE = 'breviario:prece';
    try {
        var prece = localStorage.getItem(CHAVE_PRECE);
        var opcaoPrece = prece && document.getElementById('prece-' + prece);
        if (opcaoPrece) opcaoPrece.checked = true;
    } catch (e) { /* armazenamento indisponível */ }
    document.addEventListener('change', function (evento) {
        if (evento.target.name !== 'prece') return;
        try { localStorage.setItem(CHAVE_PRECE, evento.target.value); } catch (e) { /* ignora */ }
    });

    /* Campos que enviam o formulário ao mudar (data, salmo invitatório) */
    document.querySelectorAll('[data-auto-envio]').forEach(function (campo) {
        campo.addEventListener('change', function () {
            if (campo.value) campo.form.submit();
        });
    });

    /* Setas do teclado mudam o dia */
    document.addEventListener('keydown', function (evento) {
        if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
        var alvo = evento.target;
        if (alvo.closest('input, select, textarea, dialog[open]')) return;
        var link = document.querySelector('[data-tecla="' + evento.key + '"]');
        if (link) window.location.href = link.href;
    });

    /* Anexos do Ofício abrem numa janela; sem JS, os links levam ao apêndice */
    var janela = document.getElementById('janela-anexo');
    if (janela && typeof janela.showModal === 'function') {
        var titulo = document.getElementById('janela-titulo');
        var corpo = document.getElementById('janela-corpo');

        document.addEventListener('click', function (evento) {
            var link = evento.target.closest('a[data-anexo]');
            if (!link) return;
            var anexo = document.getElementById('anexo-' + link.dataset.anexo);
            if (!anexo) return;
            evento.preventDefault();
            titulo.textContent = anexo.querySelector('summary').textContent;
            corpo.innerHTML = anexo.querySelector('.anexo-corpo').innerHTML;
            janela.showModal();
            corpo.scrollTop = 0;
        });

        janela.addEventListener('click', function (evento) {
            if (evento.target === janela || evento.target.closest('[data-fechar]')) janela.close();
        });
    }
}());
