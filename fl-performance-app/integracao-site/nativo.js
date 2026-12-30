/* FL Performance: ponte entre o site e o app das lojas.
 *
 * Vai no sistema web (public/nativo.js, carregado no layout). No navegador comum não faz nada.
 * Dentro do app, o WebView não baixa arquivos e, no Android, não tem navigator.share;
 * sem isto o PDF da avaliação e o vídeo com a marca não saem do aparelho.
 */
(function () {
  var cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  var P = cap.Plugins || {};
  document.documentElement.classList.add('app-nativo');

  function base64(blob) {
    return new Promise(function (ok, erro) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1] || ''); };
      r.onerror = function () { erro(r.error); };
      r.readAsDataURL(blob);
    });
  }

  // Grava em partes: um vídeo inteiro em base64 estoura a memória do celular.
  // O tamanho é múltiplo de 3 para cada parte virar um base64 completo.
  var PARTE = 3 * 256 * 1024;
  async function gravar(blob, nome) {
    var caminho = 'compartilhar/' + (nome || 'arquivo').replace(/[^\p{L}\p{N}._ -]/gu, '_');
    var res = await P.Filesystem.writeFile({ path: caminho, directory: 'CACHE', recursive: true, data: await base64(blob.slice(0, PARTE)) });
    for (var i = PARTE; i < blob.size; i += PARTE) {
      await P.Filesystem.appendFile({ path: caminho, directory: 'CACHE', data: await base64(blob.slice(i, i + PARTE)) });
    }
    return res.uri;
  }

  async function compartilhar(dados) {
    dados = dados || {};
    var arquivos = [];
    var lista = Array.from(dados.files || []);
    for (var i = 0; i < lista.length; i++) arquivos.push(await gravar(lista[i], lista[i].name));
    var opcoes = { title: dados.title, text: dados.text, url: dados.url };
    if (arquivos.length) opcoes.files = arquivos;
    try {
      await P.Share.share(opcoes);
    } catch (e) {
      // Fechar a janela de compartilhar não é falha: o site já espera AbortError nesse caso.
      if (/cancel/i.test((e && e.message) || '')) throw new DOMException('Compartilhamento cancelado', 'AbortError');
      throw e;
    }
  }

  function definir(nome, valor) {
    Object.defineProperty(navigator, nome, { configurable: true, writable: true, value: valor });
  }

  if (P.Share && P.Filesystem) {
    definir('share', compartilhar);
    definir('canShare', function (d) { return !!d && !!((d.files && d.files.length) || d.url || d.text || d.title); });

    // <a download> vira "salvar ou enviar". Vale também para link criado por script (a.click()).
    var baixar = async function (a) {
      try {
        var resposta = await fetch(a.href);
        if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
        var blob = await resposta.blob();
        var nome = a.getAttribute('download') || decodeURIComponent(a.pathname.split('/').pop()) || 'arquivo';
        await compartilhar({ files: [new File([blob], nome, { type: blob.type })] });
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        console.error('Falha ao baixar', e);
        alert('Não foi possível baixar o arquivo. Tente de novo.');
      }
    };
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[download]');
      if (!a || !a.href) return;
      ev.preventDefault();
      baixar(a);
    }, true);
    var clique = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (!this.isConnected && this.hasAttribute('download') && this.href) { baixar(this); return; }
      clique.call(this);
    };
  }

  // O iPhone não tem navigator.vibrate: o timer do treino usa a vibração do aparelho.
  if (P.Haptics && cap.getPlatform() === 'ios') {
    definir('vibrate', function (padrao) {
      var tempo = 0;
      (Array.isArray(padrao) ? padrao : [padrao]).forEach(function (ms, i) {
        if (i % 2 === 0 && ms > 0) setTimeout(function () { P.Haptics.vibrate({ duration: ms }); }, tempo);
        tempo += Number(ms) || 0;
      });
      return true;
    });
  }
})();
