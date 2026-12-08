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

  // Formulário de contato: monta a mensagem com TODOS os campos e abre o WhatsApp.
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
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const v = k => String(d.get(k) || '').trim();
      const linhas = ['Olá! Vim pelo site da Brilhante Service.', 'Nome: ' + v('nome')];
      if (v('empresa')) linhas.push('Empresa: ' + v('empresa'));
      linhas.push('Telefone/WhatsApp: ' + v('telefone'));
      if (v('servico')) linhas.push('Serviço de interesse: ' + v('servico'));
      linhas.push('Mensagem: ' + v('mensagem'));
      const url = 'https://wa.me/5511995166130?text=' + encodeURIComponent(linhas.join('\n'));
      const w = window.open(url, '_blank', 'noopener');
      // Não dá para saber se o WhatsApp abriu: mostra sempre o telefone como alternativa
      const fb = document.getElementById('fallback');
      if (fb) fb.hidden = false;
      if (!w) window.location.href = url;
    });
  }
});
