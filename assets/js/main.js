// Tia Maria — interações de UI (menu mobile, submenus, busca, tabs, modais)
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');

  function closeAllSubmenus() {
    document.querySelectorAll('.has-sub.open').forEach((li) => {
      li.classList.remove('open');
      const chevronBtn = li.querySelector('.nav-chevron-btn');
      if (chevronBtn) chevronBtn.setAttribute('aria-expanded', 'false');
    });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const willOpen = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', willOpen);
      toggle.classList.toggle('is-active', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      document.body.classList.toggle('nav-open-lock', willOpen);
      if (!willOpen) closeAllSubmenus();
    });
  }

  // Submenu (Kits Festa) abre/fecha ao clicar na seta — funciona igual em desktop e mobile
  document.querySelectorAll('.has-sub').forEach((li) => {
    const chevronBtn = li.querySelector('.nav-chevron-btn');
    if (!chevronBtn) return;
    chevronBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = li.classList.toggle('open');
      chevronBtn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  document.addEventListener('click', (e) => {
    document.querySelectorAll('.has-sub.open').forEach((li) => {
      if (!li.contains(e.target)) closeAllSubmenus();
    });
  });

  // Header ganha sombra ao rolar
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  // Tabs genéricas (usadas no seletor de bolos: tipo / massa)
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const buttons = group.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll(`[data-tab-panel="${group.dataset.tabs}"]`);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        panels.forEach((p) => {
          p.hidden = p.dataset.tabValue !== btn.dataset.tabValue;
        });
      });
    });
  });

  // ---------- Busca ----------
  const searchToggle = document.querySelector('.search-toggle');
  const searchPanel = document.querySelector('.search-panel');
  const searchInput = document.querySelector('.search-panel input');
  const searchResults = document.querySelector('.search-results');

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', () => {
      searchPanel.classList.toggle('is-open');
      if (searchPanel.classList.contains('is-open')) searchInput.focus();
    });
    document.addEventListener('click', (e) => {
      if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) {
        searchPanel.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') searchPanel.classList.remove('is-open');
    });
  }

  function renderSearchResults(query) {
    if (!searchResults) return;
    const data = window.TIAMARIA_SEARCH || [];
    const q = query.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = ''; return; }
    const matches = data.filter((item) => item.nome.toLowerCase().includes(q)).slice(0, 12);
    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-empty">Nada encontrado para "${query}". Tente outro termo ou fale no WhatsApp.</div>`;
      return;
    }
    searchResults.innerHTML = matches.map((m) => `
      <a href="${m.url}"><span>${m.nome}</span><span class="cat">${m.cat}</span></a>
    `).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
  }

  // ---------- Modais genéricos (fecha ao clicar fora ou Esc) ----------
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
    const closeBtn = backdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => { backdrop.hidden = true; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((b) => { b.hidden = true; });
    document.querySelectorAll('.lightbox:not([hidden])').forEach((b) => { b.hidden = true; });
    document.querySelectorAll('.novidades-lightbox:not([hidden])').forEach((b) => { b.hidden = true; });
    closeAllSubmenus();
  });

  // ---------- Lightbox: setas do teclado, arrastar (touch) e dica de navegação ----------
  function wireLightboxNav(selector, prevSel, nextSel) {
    document.querySelectorAll(selector).forEach((lb) => {
      const prevBtn = lb.querySelector(prevSel);
      const nextBtn = lb.querySelector(nextSel);
      if (!prevBtn || !nextBtn) return;

      if (!lb.querySelector('.lightbox-hint')) {
        const hint = document.createElement('div');
        hint.className = 'lightbox-hint';
        hint.textContent = 'Use as setas ← → ou arraste para ver mais fotos';
        lb.appendChild(hint);
      }

      let touchStartX = null;
      lb.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) (dx > 0 ? prevBtn : nextBtn).click();
        touchStartX = null;
      }, { passive: true });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const open = document.querySelector(`${selector}:not([hidden])`);
      if (!open) return;
      const btn = open.querySelector(e.key === 'ArrowLeft' ? prevSel : nextSel);
      if (btn) btn.click();
    });
  }
  wireLightboxNav('.lightbox', '.lightbox-prev', '.lightbox-next');
  wireLightboxNav('.novidades-lightbox', '.novidades-lb-prev', '.novidades-lb-next');

  // ---------- Highlight ao chegar via âncora (ex: busca ou link direto) ----------
  if (window.location.hash) {
    try {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('highlight-pulse');
          setTimeout(() => target.classList.remove('highlight-pulse'), 3200);
        }, 300);
      }
    } catch (err) { /* hash inválido como seletor - ignora */ }
  }
});

// ---------- Popup de horários de fim de ano (24/12 a 03/01/2027) ----------
// Remove-se sozinho a partir de 04/01/2027: não precisa de ação manual depois disso.
document.addEventListener('DOMContentLoaded', () => {
  const FIM_POPUP = new Date('2027-01-04T00:00:00');
  if (Date.now() >= FIM_POPUP.getTime()) return;
  try {
    if (sessionStorage.getItem('tm_holiday_popup_fechado') === '1') return;
  } catch (err) { /* sessionStorage indisponível - mostra o popup mesmo assim */ }

  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop holiday-popup-backdrop';
  wrap.id = 'holiday-popup-backdrop';
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="modal holiday-popup">
      <div class="modal-head">
        <div>
          <span class="eyebrow">Fim de ano</span>
          <h3 class="mt-0">Horários de Funcionamento de Fim de Ano</h3>
        </div>
        <button class="modal-close" id="holiday-popup-close" aria-label="Fechar">&times;</button>
      </div>
      <div class="holiday-popup-block">
        <h4>Natal</h4>
        <div class="holiday-popup-row"><span>24/12</span><span>8h às 13h</span></div>
        <div class="holiday-popup-row"><span>25/12</span><span class="tag-closed">Fechado</span></div>
        <div class="holiday-popup-row"><span>26/12</span><span>8h30 às 13h</span></div>
      </div>
      <div class="holiday-popup-block">
        <h4>Ano Novo</h4>
        <p class="holiday-popup-note">Fechado de <strong>30/12 a 03/01</strong>.</p>
      </div>
      <div class="holiday-popup-return">Retorno das atividades: <strong>04/01/2027</strong></div>
      <a href="https://wa.me/5511947207019?text=Ol%C3%A1%2C%20vi%20os%20hor%C3%A1rios%20de%20fim%20de%20ano%20no%20site%20e%20tenho%20uma%20d%C3%BAvida.%20Meu%20nome%20%C3%A9%20" class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener">Falar no WhatsApp</a>
    </div>
  `;
  document.body.appendChild(wrap);

  function fecharHolidayPopup() {
    wrap.hidden = true;
    try { sessionStorage.setItem('tm_holiday_popup_fechado', '1'); } catch (err) { /* ignora */ }
  }
  wrap.addEventListener('click', (e) => { if (e.target === wrap) fecharHolidayPopup(); });
  wrap.querySelector('#holiday-popup-close').addEventListener('click', fecharHolidayPopup);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wrap.hidden) fecharHolidayPopup();
  });

  requestAnimationFrame(() => { wrap.hidden = false; });
});
