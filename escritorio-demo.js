// Escritório do Levi ao vivo no site: carrega o 3D só quando a seção chega perto da tela
// e inventa um dia de trabalho (tarefas de exemplo) para a equipe se mexer.
(() => {
  const palco = document.getElementById('escrPalco');
  if (!palco) return;
  const lista = document.getElementById('escrLista'), conta = document.getElementById('escrConta'), digita = document.getElementById('escrDigita');
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const COR = { Claude: '#ff7a59', ChatGPT: '#14b8a6', Gemini: '#3b82f6', Groq: '#f59e0b', Mistral: '#ef4444', Grok: '#475569' };
  const EQUIPE = ['Levi', 'Claude', 'ChatGPT', 'Gemini', 'Groq', 'Mistral', 'Grok'];
  const PEDIDOS = [
    { quem: 'Claude', texto: 'Lançar os pedidos do dia no sistema', passos: ['Abrindo o sistema', 'Pedido · linha 2/8', 'Pedido · linha 5/8', 'Pedido · linha 8/8'] },
    { quem: 'ChatGPT', texto: 'Montar o relatório de vendas do mês', passos: ['Lendo a planilha', 'Montando o gráfico', 'Gerando o PDF'] },
    { quem: 'Gemini', texto: 'Resumir os e-mails de hoje', passos: ['Lendo 9 e-mails', 'Separando os urgentes', 'Escrevendo o resumo'] },
    { quem: 'Mistral', texto: 'Traduzir a proposta para o inglês', passos: ['Traduzindo · parte 1/3', 'Traduzindo · parte 3/3', 'Revisando'] },
    { quem: 'Grok', texto: 'Pesquisar o melhor preço do notebook', passos: ['Pesquisando em 5 lojas', 'Comparando preços'] },
    { quem: 'Claude', texto: 'Preencher o cadastro do cliente no site', passos: ['Abrindo o site', 'Preenchendo os campos', 'Conferindo antes de salvar'] },
    { quem: 'ChatGPT', texto: 'Criar a apresentação da reunião', passos: ['Escolhendo o tema', 'Slide 3/8', 'Slide 8/8'] },
    { quem: 'Gemini', texto: 'Responder o cliente sobre o prazo', passos: ['Lendo a conversa', 'Escrevendo o rascunho'] },
    { quem: 'Grok', texto: 'Ver as notícias do setor', passos: ['Lendo as notícias', 'Separando o que importa'] },
    { quem: 'Mistral', texto: 'Revisar o texto do contrato', passos: ['Revisando · página 2/6', 'Revisando · página 6/6'] },
  ];
  const tarefas = []; // {id, quemNome, texto, estado, passo}
  let id = 0, vez = 0, chat = false, tres = null;

  function estado() {
    return {
      chat,
      equipe: EQUIPE.map((nome) => {
        const t = tarefas.find((x) => x.quemNome === nome && x.estado === 'fazendo');
        return { nome, conectada: true, fazendo: t ? { id: t.id, texto: t.texto, passo: t.passo } : null };
      }),
      tarefas: tarefas.map((t) => ({ id: t.id, quemNome: t.quemNome, texto: t.texto, estado: t.estado })),
    };
  }
  function desenha() {
    tres?.atualizar(estado());
    const ult = tarefas.slice(-6).reverse();
    lista.innerHTML = ult.map((t) => `<div class="escr-cd ${t.estado}" style="--c:${COR[t.quemNome]}">
      <div class="escr-cd-h"><span class="escr-tag">${t.quemNome}</span><span class="escr-st">${t.estado === 'feito' ? '✓ Pronta' : t.estado === 'fazendo' ? 'Fazendo…' : 'Na fila'}</span></div>
      <div class="escr-tx">${t.texto}</div>${t.estado === 'fazendo' ? `<div class="escr-info">${t.passo}</div>` : ''}</div>`).join('');
    const feitas = tarefas.filter((t) => t.estado === 'feito').length;
    conta.textContent = feitas ? `${feitas} pronta${feitas > 1 ? 's' : ''}` : '';
  }
  async function escreve(txt) {
    digita.classList.add('caret'); digita.textContent = '';
    for (const ch of txt) { digita.textContent += ch; await espera(28 + Math.random() * 30); }
    await espera(500); digita.classList.remove('caret');
  }
  async function trabalha(t, passos) {
    for (const p of passos) { t.passo = p; desenha(); await espera(3800 + Math.random() * 1800); }
    t.estado = 'feito'; desenha();
  }
  async function dia() {
    for (;;) {
      if (document.hidden || !visivel) { await espera(800); continue; }
      const ocupados = new Set(tarefas.filter((t) => t.estado === 'fazendo').map((t) => t.quemNome));
      const prox = PEDIDOS[vez % PEDIDOS.length];
      if (ocupados.size >= 3 || ocupados.has(prox.quem)) { await espera(1500); continue; }
      vez++;
      await escreve(prox.texto);
      const t = { id: 'demo' + (++id), quemNome: prox.quem, texto: prox.texto, estado: 'fila', passo: '' };
      tarefas.push(t); if (tarefas.length > 14) tarefas.shift();
      desenha(); digita.textContent = '';
      await espera(1600);
      t.estado = 'fazendo'; t.passo = 'Começando'; desenha();
      trabalha(t, prox.passos);
      if (vez % 4 === 0) { chat = true; desenha(); setTimeout(() => { chat = false; desenha(); }, 7000); }
      await espera(5200);
    }
  }
  function carrega(src) { return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); }); }
  let visivel = false, iniciado = false;
  new IntersectionObserver((es) => es.forEach((e) => { visivel = e.isIntersecting; if (visivel && !iniciado) inicia(); }), { rootMargin: '300px' }).observe(palco);
  async function inicia() {
    iniciado = true;
    try {
      await carrega('three.min.js'); await carrega('escritorio.js');
      palco.querySelector('.escr-carregando')?.remove();
      tres = window.Escritorio3D.montar(palco, null, { shirt: '#2563eb' });
    } catch (e) {
      console.warn('[escritório]', e); tres = null;
      const c = palco.querySelector('.escr-carregando'); if (c) c.textContent = 'Seu navegador não abriu o 3D, mas a equipe continua trabalhando ao lado →';
    }
    desenha(); dia();
  }
})();
