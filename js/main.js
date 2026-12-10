/* Brilhante Service — scripts. Carregado no <head> (sem defer) para marcar .js antes da primeira pintura. */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Revelar ao rolar (só com JS; sem JS o conteúdo já aparece)
  const itens = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    itens.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    itens.forEach(el => io.observe(el));
  }

  // Menu mobile
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    const set = aberto => {
      menu.classList.toggle('open', aberto);
      burger.setAttribute('aria-expanded', String(aberto));
      burger.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      const txt = burger.querySelector('.burger-txt');
      if (txt) txt.textContent = aberto ? 'Fechar' : 'Menu';
    };
    burger.addEventListener('click', () => set(!menu.classList.contains('open')));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); burger.focus(); }
    });
  }

  // Formulário de contato: envia todos os campos por e-mail (serviço FormSubmit) sem sair da página.
  // Fallback sem JS: o próprio formulário envia por e-mail (mailto) — ver contato.html.
  const form = document.getElementById('form-contato');
  if (form) {
    // Mensagens de erro em português simples
    const erros = {
      nome: 'Escreva seu nome',
      telefone: 'Escreva um telefone com DDD',
      mensagem: 'Escreva sua mensagem'
    };
    form.querySelectorAll('input, textarea, select').forEach(campo => {
      campo.addEventListener('invalid', () => {
        campo.setCustomValidity('');
        if (campo.validity.valueMissing || campo.validity.typeMismatch) campo.setCustomValidity(erros[campo.name] || 'Preencha este campo');
      });
      campo.addEventListener('input', () => campo.setCustomValidity(''));
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = new FormData(form);
      const v = k => String(d.get(k) || '').trim();
      const fb = document.getElementById('fallback');
      const btn = form.querySelector('button[type="submit"]');
      const textoBotao = btn.textContent;
      const mostrar = (html, erro) => { fb.innerHTML = html; fb.hidden = false; fb.classList.toggle('erro', !!erro); };
      // Robô preencheu o campo escondido: finge sucesso e não envia
      if (v('_honey')) { mostrar('Recebemos sua mensagem.', false); return; }
      btn.disabled = true; btn.textContent = 'Enviando...';
      const ctl = new AbortController();
      const limite = setTimeout(() => ctl.abort(), 120000);
      const aviso = setTimeout(() => mostrar('Enviando... isso pode levar até 1 minuto. Não feche esta página.', false), 5000);
      try {
        const resp = await fetch('https://formsubmit.co/ajax/caiobelmonthold@gmail.com', {
          method: 'POST',
          signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: 'Contato pelo site' + (v('servico') ? ' - ' + v('servico') : ''),
            _captcha: 'false',
            _template: 'table',
            Nome: v('nome'),
            Empresa: v('empresa'),
            Telefone: v('telefone'),
            'Serviço de interesse': v('servico'),
            Mensagem: v('mensagem')
          })
        });
        const dados = await resp.json().catch(() => ({}));
        if (!resp.ok || dados.success === 'false' || dados.success === false) throw new Error('falhou');
        form.reset();
        clearTimeout(aviso);
        mostrar('<strong>Recebemos sua mensagem!</strong> Vamos responder em breve. Se for urgente, ligue para <a href="tel:+551124649806"><strong>(11) 2464-9806</strong></a>.', false);
      } catch (err) {
        clearTimeout(aviso);
        mostrar('Não conseguimos enviar agora. Ligue para <a href="tel:+551124649806"><strong>(11) 2464-9806</strong></a> ou escreva para <a href="mailto:comercial@brilhanteservice.com.br"><strong>comercial@brilhanteservice.com.br</strong></a>.', true);
      } finally {
        clearTimeout(limite);
        clearTimeout(aviso);
        btn.disabled = false; btn.textContent = textoBotao;
      }
    });
  }
});
