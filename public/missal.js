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
    function imprimir() {
        var pronto = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        return Promise.all([carregarImagens(), pronto]).then(function () { window.print(); });
    }
    function guardar(chave, valor) {
        try { localStorage.setItem(chave, valor); } catch (e) { /* ignora */ }
    }
    function marcar(id) {
        var campo = document.getElementById(id);
        if (campo) campo.checked = true;
    }
    function escolhido(formulario, nome) {
        var campo = formulario.querySelector('input[name="' + nome + '"]:checked');
        return campo ? campo.value : '';
    }

    /* Janela «Baixar PDF»: com ou sem as leituras, Oração Eucarística e língua */
    var modal = document.getElementById('modal-livreto');
    if (modal && typeof modal.showModal === 'function') {
        document.addEventListener('click', function (evento) {
            if (!evento.target.closest || !evento.target.closest('[data-abrir-livreto]')) return;
            /* a janela começa com o que já está escolhido na página */
            var prece = document.querySelector('input[name="prece"]:checked');
            var lingua = document.querySelector('input[name="lingua-canon"]:checked');
            if (prece) modal.querySelector('input[name="ml-prece"][value="' + prece.value + '"]').checked = true;
            if (lingua) modal.querySelector('input[name="ml-lingua"][value="' + lingua.value + '"]').checked = true;
            modal.showModal();
        });
        /* clique fora do cartão fecha a janela */
        modal.addEventListener('click', function (evento) {
            if (evento.target === modal) modal.close('cancelar');
        });
        modal.querySelector('[data-gerar-livreto]').addEventListener('click', function () {
            var form = modal.querySelector('form');
            var conteudo = escolhido(form, 'ml-conteudo');
            var prece = escolhido(form, 'ml-prece');
            var lingua = escolhido(form, 'ml-lingua');
            guardar(CHAVE_LINGUA, lingua);
            guardar('breviario:prece', prece);
            if (conteudo !== modal.dataset.modo) {
                location.href = conteudo === 'ordinario' ? modal.dataset.urlOrdinario : modal.dataset.urlDia;
                return;
            }
            marcar('lingua-' + lingua);
            marcar('prece-' + prece);
            modal.close();
            setTimeout(imprimir, 120);
        });
    } else if (modal) {
        /* navegador sem <dialog>: imprime direto o que está na página */
        document.addEventListener('click', function (evento) {
            if (evento.target.closest && evento.target.closest('[data-abrir-livreto]')) imprimir();
        });
    }

    /* /missa?…&imprimir=1 abre a impressão assim que a página carrega. */
    if (/[?&]imprimir=1\b/.test(location.search)) {
        window.addEventListener('load', function () { setTimeout(imprimir, 300); });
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
