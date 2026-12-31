/* ==========================================================================
   Informática Chaucha — Aplicación Principal (Estado, Editor, Catálogo,
   Historial, Configuración y Vista Previa en Tiempo Real)
   ========================================================================== */

(function (global) {
  'use strict';

  var Data = global.ChauchaData;
  var PDF = global.ChauchaPDF;

  var STORAGE_KEYS = {
    BUSINESS: 'chaucha_business_v1',
    CATALOG: 'chaucha_catalog_v1',
    HISTORY: 'chaucha_history_v1',
    DRAFT: 'chaucha_draft_v1'
  };

  var state = {
    business: null,
    catalog: [],
    history: [],
    quote: null,
    pickerCategory: 'all',
    pickerSearch: '',
    managerCategory: 'all',
    managerSearch: '',
    historySearch: ''
  };

  // ==================== HELPERS ====================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatQuoteNumber(prefix, num) {
    var p = (prefix || 'PRES-');
    var n = Math.max(1, parseInt(num, 10) || 1);
    return p + String(n).padStart(4, '0');
  }

  function showToast(message, type) {
    var container = $('toast-container');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' ' + type : '');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, 2800);
  }

  function money(val, quoteObj) {
    var q = quoteObj || state.quote;
    return Data.formatMoney(val, q.currency, q.customCurrencySymbol, state.business.numberLocale);
  }

  // ==================== STORAGE ====================
  function loadFromStorage(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return clone(fallback);
      return JSON.parse(raw);
    } catch (e) {
      return clone(fallback);
    }
  }

  function saveToStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      showToast('No se pudo guardar en el navegador (espacio lleno).', 'error');
    }
  }

  function createFreshQuote() {
    var b = state.business;
    return {
      id: null, // null until saved to history
      status: 'borrador',
      number: formatQuoteNumber(b.quotePrefix, b.nextQuoteNumber),
      date: Data.todayISO(),
      validityDays: b.defaultValidityDays || 15,
      currency: b.defaultCurrency || 'ARS',
      customCurrencySymbol: b.customCurrencySymbol || '$',
      reference: '',
      client: {
        name: '',
        phone: '',
        email: '',
        address: '',
        taxId: ''
      },
      items: [],
      groupByCategory: true,
      discountType: 'percent',
      discountValue: 0,
      taxMode: b.defaultTaxMode || 'none',
      taxRate: b.defaultTaxRate || 21,
      taxLabel: b.defaultTaxLabel || 'IVA',
      paymentMethod: b.defaultPaymentMethod || '',
      deliveryTime: b.defaultDeliveryTime || '',
      warranty: b.defaultWarranty || '',
      notes: b.defaultNotes || '',
      includePaymentInfo: true
    };
  }

  function persistDraft() {
    saveToStorage(STORAGE_KEYS.DRAFT, state.quote);
  }

  function initState() {
    var savedBiz = loadFromStorage(STORAGE_KEYS.BUSINESS, null);
    state.business = Object.assign({}, Data.DEFAULT_BUSINESS, savedBiz || {});

    var savedCatalog = loadFromStorage(STORAGE_KEYS.CATALOG, null);
    if (Array.isArray(savedCatalog) && savedCatalog.length > 0) {
      state.catalog = savedCatalog;
    } else {
      state.catalog = clone(Data.DEFAULT_CATALOG);
      saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
    }

    var savedHistory = loadFromStorage(STORAGE_KEYS.HISTORY, []);
    state.history = Array.isArray(savedHistory) ? savedHistory : [];

    var savedDraft = loadFromStorage(STORAGE_KEYS.DRAFT, null);
    if (savedDraft && typeof savedDraft === 'object') {
      state.quote = Object.assign(createFreshQuote(), savedDraft);
      state.quote.client = Object.assign({ name: '', phone: '', email: '', address: '', taxId: '' }, savedDraft.client || {});
      state.quote.items = Array.isArray(savedDraft.items) ? savedDraft.items : [];
    } else {
      state.quote = createFreshQuote();
    }
  }

  // ==================== TABS NAVIGATION ====================
  function switchTab(tabName) {
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.view-section').forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + tabName);
    });
    if (tabName === 'catalog') renderCatalogManager();
    if (tabName === 'history') renderHistory();
    if (tabName === 'settings') populateSettingsForm();
  }

  // ==================== RENDER: PRESETS ====================
  function renderPresets() {
    var container = $('presets-container');
    if (!container) return;
    container.innerHTML = Data.QUICK_PRESETS.map(function (p) {
      return (
        '<button type="button" class="preset-btn" data-preset="' + escapeHtml(p.id) + '">' +
          '<strong>' + escapeHtml(p.title) + '</strong>' +
          '<span>' + escapeHtml(p.subtitle) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function applyPreset(presetId) {
    var preset = Data.QUICK_PRESETS.find(function (p) { return p.id === presetId; });
    if (!preset) return;

    if (state.quote.items.length > 0) {
      var replace = global.confirm(
        '¿Querés REEMPLAZAR los ítems actuales con la plantilla "' + preset.title + '"?\n\n' +
        'Aceptar = Reemplazar ítems actuales\nCancelar = Agregarlos al final'
      );
      if (replace) {
        state.quote.items = [];
      }
    }

    if (!state.quote.reference) {
      state.quote.reference = preset.reference;
      $('q-reference').value = preset.reference;
    }

    preset.items.forEach(function (entry) {
      var catItem = state.catalog.find(function (c) { return c.id === entry.catalogId; }) ||
                    Data.DEFAULT_CATALOG.find(function (c) { return c.id === entry.catalogId; });
      if (!catItem) return;
      state.quote.items.push({
        uid: Data.generateId('it'),
        catalogId: catItem.id,
        category: catItem.category,
        name: catItem.name,
        description: catItem.description,
        qty: entry.qty || 1,
        unit: catItem.unit || 'u.',
        unitPrice: Number(catItem.price) || 0,
        discountPct: 0
      });
    });

    persistDraft();
    renderQuoteItems();
    renderPickerList();
    renderPreview();
    showToast('Plantilla cargada: ' + preset.title, 'success');
  }

  // ==================== RENDER: CATEGORY PILLS ====================
  function renderCategoryPills(containerId, activeCat) {
    var el = $(containerId);
    if (!el) return;
    var html = '<button type="button" class="cat-pill' + (activeCat === 'all' ? ' active' : '') + '" data-cat="all">Todos (' + state.catalog.length + ')</button>';
    Data.CATEGORIES.forEach(function (cat) {
      var count = state.catalog.filter(function (it) { return it.category === cat.id; }).length;
      html += (
        '<button type="button" class="cat-pill' + (activeCat === cat.id ? ' active' : '') + '" data-cat="' + cat.id + '">' +
          cat.icon + ' ' + escapeHtml(cat.shortLabel) + ' (' + count + ')' +
        '</button>'
      );
    });
    el.innerHTML = html;
  }

  // ==================== RENDER: QUICK PICKER ====================
  function renderPickerList() {
    var container = $('picker-list');
    if (!container) return;

    var q = state.pickerSearch.trim().toLowerCase();
    var filtered = state.catalog.filter(function (item) {
      if (state.pickerCategory !== 'all' && item.category !== state.pickerCategory) return false;
      if (!q) return true;
      var hay = (item.name + ' ' + item.description + ' ' + item.unit).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><strong>Sin coincidencias</strong>Probá otra palabra o agregá un ítem libre.</div>';
      return;
    }

    // Count how many times each catalogId is in current quote
    var counts = {};
    state.quote.items.forEach(function (it) {
      if (it.catalogId) counts[it.catalogId] = (counts[it.catalogId] || 0) + 1;
    });

    container.innerHTML = filtered.map(function (item) {
      var cat = Data.getCategoryInfo(item.category);
      var addedCount = counts[item.id] || 0;
      return (
        '<div class="picker-item">' +
          '<div>' +
            '<div class="picker-item-top">' +
              '<span class="picker-item-name">' + escapeHtml(item.name) + '</span>' +
              '<span class="cat-badge" style="background:' + cat.bg + ';color:' + cat.color + ';">' + escapeHtml(cat.shortLabel) + '</span>' +
            '</div>' +
            '<div class="picker-item-desc">' + escapeHtml(item.description) + '</div>' +
          '</div>' +
          '<div class="picker-item-bottom">' +
            '<span class="picker-price mono">' + escapeHtml(money(item.price)) + ' <span class="picker-unit">/ ' + escapeHtml(item.unit || 'u.') + '</span></span>' +
            '<button type="button" class="btn ' + (addedCount > 0 ? 'btn-emerald' : 'btn-outline') + ' btn-xs" data-add-catalog="' + escapeHtml(item.id) + '">' +
              (addedCount > 0 ? '+ Agregar (' + addedCount + ')' : '+ Agregar') +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function addCatalogItemToQuote(catalogId) {
    var catItem = state.catalog.find(function (c) { return c.id === catalogId; });
    if (!catItem) return;
    state.quote.items.push({
      uid: Data.generateId('it'),
      catalogId: catItem.id,
      category: catItem.category,
      name: catItem.name,
      description: catItem.description || '',
      qty: 1,
      unit: catItem.unit || 'u.',
      unitPrice: Number(catItem.price) || 0,
      discountPct: 0
    });
    persistDraft();
    renderQuoteItems();
    renderPickerList();
    renderPreview();
    showToast('Agregado: ' + catItem.name, 'success');
  }

  function addCustomItemToQuote() {
    state.quote.items.push({
      uid: Data.generateId('it'),
      catalogId: null,
      category: state.pickerCategory !== 'all' ? state.pickerCategory : 'soporte',
      name: '',
      description: '',
      qty: 1,
      unit: 'u.',
      unitPrice: 0,
      discountPct: 0
    });
    persistDraft();
    renderQuoteItems();
    renderPreview();

    // Focus newly created item's title input
    var container = $('quote-items-container');
    var lastNameInput = container && container.querySelector('.item-card:last-child input[data-field="name"]');
    if (lastNameInput) lastNameInput.focus();
  }

  // ==================== RENDER: EDITABLE QUOTE ITEMS ====================
  function renderQuoteItems() {
    var container = $('quote-items-container');
    if (!container) return;
    $('items-count-chip').textContent = String(state.quote.items.length);

    if (state.quote.items.length === 0) {
      container.innerHTML = (
        '<div class="empty-state">' +
          '<strong>Todavía no agregaste servicios ni componentes</strong>' +
          'Elegí una plantilla rápida arriba, buscá en el catálogo de Windows / Armado PC / Redes o hacé clic en "+ Ítem libre".' +
        '</div>'
      );
      return;
    }

    var catOptionsHtml = function (selectedId) {
      return Data.CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === selectedId ? ' selected' : '') + '>' + c.icon + ' ' + escapeHtml(c.shortLabel) + '</option>';
      }).join('');
    };

    container.innerHTML = state.quote.items.map(function (it, idx) {
      var cat = Data.getCategoryInfo(it.category);
      var qty = Math.max(0, Number(it.qty) || 0);
      var price = Math.max(0, Number(it.unitPrice) || 0);
      var disc = Math.min(100, Math.max(0, Number(it.discountPct) || 0));
      var lineTotal = qty * price * (1 - disc / 100);

      return (
        '<div class="item-card" data-uid="' + escapeHtml(it.uid) + '" style="border-left-color:' + cat.color + ';">' +
          '<div class="item-card-row1">' +
            '<select class="inline-input" data-field="category" aria-label="Categoría">' + catOptionsHtml(it.category) + '</select>' +
            '<input type="text" class="inline-input" data-field="name" value="' + escapeHtml(it.name) + '" placeholder="Nombre del servicio o componente…" style="font-weight:700;" />' +
            '<div class="item-card-actions">' +
              '<button type="button" class="icon-btn" data-action="up" title="Subir"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
              '<button type="button" class="icon-btn" data-action="down" title="Bajar"' + (idx === state.quote.items.length - 1 ? ' disabled' : '') + '>↓</button>' +
              '<button type="button" class="icon-btn" data-action="dup" title="Duplicar ítem">⧉</button>' +
              '<button type="button" class="icon-btn danger" data-action="del" title="Eliminar ítem">✕</button>' +
            '</div>' +
          '</div>' +
          '<div class="item-card-row2">' +
            '<input type="text" class="inline-input" data-field="description" value="' + escapeHtml(it.description) + '" placeholder="Detalle técnico, marca/modelo, metros de cable, versión de Windows (opcional)…" style="font-size:12.5px;color:#475569;" />' +
          '</div>' +
          '<div class="item-card-row3">' +
            '<div class="mini-field">' +
              '<label>Cant.</label>' +
              '<input type="number" class="inline-input mono" data-field="qty" min="0" step="any" value="' + escapeHtml(it.qty) + '" />' +
            '</div>' +
            '<div class="mini-field">' +
              '<label>Unidad</label>' +
              '<input type="text" class="inline-input" data-field="unit" value="' + escapeHtml(it.unit) + '" placeholder="u." />' +
            '</div>' +
            '<div class="mini-field">' +
              '<label>Precio Unit.</label>' +
              '<input type="number" class="inline-input mono" data-field="unitPrice" min="0" step="any" value="' + escapeHtml(it.unitPrice) + '" />' +
            '</div>' +
            '<div class="mini-field">' +
              '<label>Desc. %</label>' +
              '<input type="number" class="inline-input mono" data-field="discountPct" min="0" max="100" step="any" value="' + escapeHtml(it.discountPct || 0) + '" />' +
            '</div>' +
            '<div class="mini-field">' +
              '<label style="text-align:right;">Subtotal</label>' +
              '<div class="item-subtotal-box mono" data-subtotal-box>' + escapeHtml(money(lineTotal)) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  // ==================== SYNC FORM <-> STATE ====================
  function populateBuilderForm() {
    var q = state.quote;
    $('q-number').value = q.number || '';
    $('q-date').value = q.date || Data.todayISO();
    $('q-validity').value = q.validityDays || 15;
    $('q-currency').value = q.currency || 'ARS';
    $('q-custom-symbol').value = q.customCurrencySymbol || '$';
    $('custom-currency-row').style.display = q.currency === 'CUSTOM' ? '' : 'none';
    $('q-reference').value = q.reference || '';

    $('c-name').value = (q.client && q.client.name) || '';
    $('c-phone').value = (q.client && q.client.phone) || '';
    $('c-email').value = (q.client && q.client.email) || '';
    $('c-address').value = (q.client && q.client.address) || '';
    $('c-taxid').value = (q.client && q.client.taxId) || '';

    $('q-group-cat').checked = !!q.groupByCategory;
    $('q-discount-type').value = q.discountType || 'percent';
    $('q-discount-value').value = q.discountValue || 0;
    $('q-tax-mode').value = q.taxMode || 'none';
    $('q-tax-rate').value = q.taxRate || 21;
    $('q-tax-label').value = q.taxLabel || 'IVA';

    $('q-tax-rate').style.display = q.taxMode === 'custom' ? '' : 'none';
    $('tax-label-group').style.display = q.taxMode !== 'none' ? '' : 'none';

    $('q-payment').value = q.paymentMethod || '';
    $('q-delivery').value = q.deliveryTime || '';
    $('q-warranty').value = q.warranty || '';
    $('q-notes').value = q.notes || '';
    $('q-include-payment-info').checked = q.includePaymentInfo !== false;

    var statusPill = $('quote-editing-status');
    if (q.id) {
      statusPill.textContent = 'Editando guardado';
      statusPill.classList.add('saved');
    } else {
      statusPill.textContent = 'Nuevo borrador';
      statusPill.classList.remove('saved');
    }

    renderQuoteItems();
    renderPickerList();
    renderPreview();
  }

  // ==================== RENDER: LIVE A4 PREVIEW ====================
  function renderPreview() {
    var sheet = $('quote-preview-sheet');
    if (!sheet) return;
    var q = state.quote;
    var b = state.business;
    var totals = Data.computeQuoteTotals(q);

    $('sticky-total-display').textContent = money(totals.total);
    $('nav-business-name').textContent = b.name || 'Informática Chaucha';

    var validUntil = Data.addDaysToISO(q.date, q.validityDays);

    var logoHtml = b.logoDataUrl
      ? '<img src="' + b.logoDataUrl + '" alt="Logo" />'
      : (
        '<svg viewBox="0 0 36 36" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="36" height="36" rx="8" fill="#2563EB"/>' +
          '<rect x="7" y="8" width="22" height="14" rx="2.5" stroke="#FFFFFF" stroke-width="2.2"/>' +
          '<circle cx="12.5" cy="15" r="1.8" fill="#93C5FD"/>' +
          '<path d="M16.5 15H24.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M18 22V27M13 27H23" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
        '</svg>'
      );

    var bizMetaParts = [];
    if (b.phone) bizMetaParts.push('Tel/WA: ' + escapeHtml(b.phone));
    if (b.email) bizMetaParts.push(escapeHtml(b.email));
    if (b.address) bizMetaParts.push(escapeHtml(b.address));
    if (b.taxId) bizMetaParts.push('CUIT/CUIL: ' + escapeHtml(b.taxId));
    if (b.technician) bizMetaParts.push('Técnico: ' + escapeHtml(b.technician));

    // Client rows
    var c = q.client || {};
    var clientFields = [];
    if (c.name) clientFields.push('<div><strong>Cliente:</strong> ' + escapeHtml(c.name) + '</div>');
    if (c.phone) clientFields.push('<div><strong>Teléfono:</strong> ' + escapeHtml(c.phone) + '</div>');
    if (c.email) clientFields.push('<div><strong>Email:</strong> ' + escapeHtml(c.email) + '</div>');
    if (c.taxId) clientFields.push('<div><strong>CUIT / DNI:</strong> ' + escapeHtml(c.taxId) + '</div>');
    if (c.address) clientFields.push('<div style="grid-column:1/-1;"><strong>Dirección:</strong> ' + escapeHtml(c.address) + '</div>');
    if (clientFields.length === 0) {
      clientFields.push('<div><strong>Cliente:</strong> Consumidor Final</div>');
    }

    // Items table rows
    var showDisc = totals.hasLineDiscount;
    var colSpan = showDisc ? 6 : 5;
    var rowsHtml = '';

    function buildRowHtml(it, num) {
      var qty = Math.max(0, Number(it.qty) || 0);
      var price = Math.max(0, Number(it.unitPrice) || 0);
      var disc = Math.min(100, Math.max(0, Number(it.discountPct) || 0));
      var sub = qty * price * (1 - disc / 100);
      var qtyLabel = (Number.isInteger(qty) ? qty : qty.toFixed(2)) + (it.unit ? ' ' + it.unit : '');
      return (
        '<tr>' +
          '<td class="a4-center mono" style="color:#64748b;">' + num + '</td>' +
          '<td>' +
            '<div class="a4-item-title">' + escapeHtml(it.name || 'Servicio sin título') + '</div>' +
            (it.description ? '<div class="a4-item-desc">' + escapeHtml(it.description) + '</div>' : '') +
          '</td>' +
          '<td class="a4-center mono">' + escapeHtml(qtyLabel) + '</td>' +
          '<td class="a4-num mono">' + escapeHtml(money(price)) + '</td>' +
          (showDisc ? '<td class="a4-center mono">' + (disc > 0 ? disc + '%' : '—') + '</td>' : '') +
          '<td class="a4-num mono" style="font-weight:700;color:#0f172a;">' + escapeHtml(money(sub)) + '</td>' +
        '</tr>'
      );
    }

    if (q.items.length === 0) {
      rowsHtml = '<tr><td colspan="' + colSpan + '" style="text-align:center;color:#94a3b8;padding:16px;">Agregá servicios o componentes para ver el detalle acá</td></tr>';
    } else if (q.groupByCategory) {
      var grouped = {};
      q.items.forEach(function (it) {
        var cid = it.category || 'soporte';
        if (!grouped[cid]) grouped[cid] = [];
        grouped[cid].push(it);
      });
      var idx = 1;
      Data.CATEGORIES.forEach(function (cat) {
        var list = grouped[cat.id];
        if (!list || list.length === 0) return;
        rowsHtml += '<tr class="a4-group-row"><td colspan="' + colSpan + '">' + escapeHtml(cat.label) + '</td></tr>';
        list.forEach(function (it) {
          rowsHtml += buildRowHtml(it, idx++);
        });
      });
    } else {
      q.items.forEach(function (it, i) {
        rowsHtml += buildRowHtml(it, i + 1);
      });
    }

    // Payment left column
    var paymentBlocks = [];
    if (q.paymentMethod) {
      paymentBlocks.push('<div><strong>Forma de pago:</strong>' + escapeHtml(q.paymentMethod) + '</div>');
    }
    if (q.deliveryTime) {
      paymentBlocks.push('<div><strong>Plazo estimado:</strong>' + escapeHtml(q.deliveryTime) + '</div>');
    }
    if (q.includePaymentInfo && (b.paymentAlias || b.paymentBank)) {
      var bankStr = [b.paymentBank, b.paymentAlias ? ('Alias/CBU: ' + b.paymentAlias) : ''].filter(Boolean).join(' — ');
      paymentBlocks.push('<div><strong>Datos de pago:</strong>' + escapeHtml(bankStr) + '</div>');
    }

    // Totals lines
    var totalsHtml = '<div class="a4-total-line"><span>Subtotal</span><strong class="mono">' + escapeHtml(money(totals.subtotal)) + '</strong></div>';
    if (totals.globalDiscount > 0) {
      var dLbl = q.discountType === 'percent' ? ('Descuento (' + q.discountValue + '%)') : 'Descuento';
      totalsHtml += '<div class="a4-total-line disc"><span>' + escapeHtml(dLbl) + '</span><strong class="mono">- ' + escapeHtml(money(totals.globalDiscount)) + '</strong></div>';
    }
    if (totals.taxRate > 0) {
      totalsHtml += '<div class="a4-total-line"><span>' + escapeHtml(q.taxLabel || 'IVA') + ' (' + totals.taxRate + '%)</span><strong class="mono">' + escapeHtml(money(totals.taxAmount)) + '</strong></div>';
    }

    sheet.innerHTML = (
      '<div class="a4-top-bar"></div>' +
      '<div class="a4-body">' +
        '<div class="a4-header">' +
          '<div class="a4-brand">' +
            '<div class="a4-logo-box">' + logoHtml + '</div>' +
            '<div>' +
              '<div class="a4-biz-name">' + escapeHtml(b.name || 'Informática Chaucha') + '</div>' +
              (b.tagline ? '<div class="a4-biz-tag">' + escapeHtml(b.tagline) + '</div>' : '') +
              (bizMetaParts.length ? '<div class="a4-biz-meta">' + bizMetaParts.join(' &bull; ') + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="a4-quote-box">' +
            '<div class="a4-quote-box-head">PRESUPUESTO</div>' +
            '<div class="a4-quote-box-body">' +
              '<div class="a4-quote-num mono">' + escapeHtml(q.number || 'PRES-0001') + '</div>' +
              '<div class="a4-quote-dates">' +
                '<div>Fecha: <strong>' + escapeHtml(Data.formatDateAR(q.date)) + '</strong></div>' +
                '<div>Válido hasta: <strong>' + escapeHtml(Data.formatDateAR(validUntil)) + '</strong></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="a4-client-card">' +
          '<div class="a4-client-grid">' + clientFields.join('') + '</div>' +
          (q.reference ? '<div class="a4-ref-line"><strong>Referencia:</strong> ' + escapeHtml(q.reference) + '</div>' : '') +
        '</div>' +

        '<table class="a4-table">' +
          '<thead>' +
            '<tr>' +
              '<th class="a4-center" style="width:28px;">#</th>' +
              '<th>Servicio / Producto y Detalle</th>' +
              '<th class="a4-center" style="width:62px;">Cant.</th>' +
              '<th class="a4-num" style="width:82px;">P. Unit.</th>' +
              (showDisc ? '<th class="a4-center" style="width:46px;">Desc.</th>' : '') +
              '<th class="a4-num" style="width:88px;">Subtotal</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +

        '<div class="a4-summary-row">' +
          '<div class="a4-payment-col">' + paymentBlocks.join('') + '</div>' +
          '<div class="a4-totals-box">' +
            totalsHtml +
            '<div class="a4-total-final">' +
              '<span>TOTAL</span>' +
              '<span class="mono">' + escapeHtml(money(totals.total)) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        (q.warranty ? (
          '<div class="a4-extra-box">' +
            '<div class="a4-extra-title">Garantía</div>' +
            '<div>' + escapeHtml(q.warranty).replace(/\n/g, '<br/>') + '</div>' +
          '</div>'
        ) : '') +

        (q.notes ? (
          '<div class="a4-extra-box">' +
            '<div class="a4-extra-title">Observaciones y Condiciones</div>' +
            '<div>' + escapeHtml(q.notes).replace(/\n/g, '<br/>') + '</div>' +
          '</div>'
        ) : '') +

        '<div class="a4-footer">' +
          '<span>' + escapeHtml(b.footerLegal || 'Documento no válido como factura fiscal — Informática Chaucha') + '</span>' +
          '<span>Vista previa A4</span>' +
        '</div>' +
      '</div>'
    );
  }

  // ==================== CATALOG MANAGER ====================
  function renderCatalogManager() {
    renderCategoryPills('cat-manager-pills', state.managerCategory);
    var tbody = $('catalog-manager-tbody');
    if (!tbody) return;

    var q = state.managerSearch.trim().toLowerCase();
    var filtered = state.catalog.filter(function (item) {
      if (state.managerCategory !== 'all' && item.category !== state.managerCategory) return false;
      if (!q) return true;
      return (item.name + ' ' + item.description + ' ' + item.unit).toLowerCase().indexOf(q) !== -1;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748b;padding:24px;">No hay servicios que coincidan con el filtro.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (item) {
      var cat = Data.getCategoryInfo(item.category);
      return (
        '<tr data-cat-id="' + escapeHtml(item.id) + '">' +
          '<td><span class="cat-badge" style="background:' + cat.bg + ';color:' + cat.color + ';">' + cat.icon + ' ' + escapeHtml(cat.shortLabel) + '</span></td>' +
          '<td>' +
            '<div style="font-weight:700;color:#0f172a;">' + escapeHtml(item.name) + '</div>' +
            '<div style="font-size:12px;color:#64748b;">' + escapeHtml(item.description) + '</div>' +
          '</td>' +
          '<td><input type="text" class="inline-input" data-inline-cat="unit" value="' + escapeHtml(item.unit || 'u.') + '" style="padding:5px 7px;font-size:12.5px;" /></td>' +
          '<td><input type="number" class="inline-input mono cat-table-price-input" data-inline-cat="price" min="0" step="any" value="' + escapeHtml(item.price) + '" /></td>' +
          '<td style="text-align:right;white-space:nowrap;">' +
            '<button type="button" class="btn btn-outline btn-xs" data-cat-action="use" title="Agregar al presupuesto actual">+ Presup.</button> ' +
            '<button type="button" class="icon-btn" data-cat-action="edit" title="Editar detalles">✎</button> ' +
            '<button type="button" class="icon-btn danger" data-cat-action="delete" title="Eliminar del catálogo">✕</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function openCatalogItemModal(item) {
    var catSelect = $('cat-edit-category');
    catSelect.innerHTML = Data.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + c.icon + ' ' + escapeHtml(c.label) + '</option>';
    }).join('');

    if (item) {
      $('modal-cat-title').textContent = 'Editar servicio del catálogo';
      $('cat-edit-id').value = item.id;
      catSelect.value = item.category;
      $('cat-edit-unit').value = item.unit || 'u.';
      $('cat-edit-name').value = item.name || '';
      $('cat-edit-desc').value = item.description || '';
      $('cat-edit-price').value = item.price || 0;
    } else {
      $('modal-cat-title').textContent = 'Nuevo servicio en catálogo';
      $('cat-edit-id').value = '';
      catSelect.value = state.managerCategory !== 'all' ? state.managerCategory : 'windows';
      $('cat-edit-unit').value = 'u.';
      $('cat-edit-name').value = '';
      $('cat-edit-desc').value = '';
      $('cat-edit-price').value = 0;
    }
    $('modal-catalog-item').hidden = false;
    $('cat-edit-name').focus();
  }

  function saveCatalogItemFromModal() {
    var id = $('cat-edit-id').value;
    var name = $('cat-edit-name').value.trim();
    if (!name) {
      showToast('Ingresá un nombre para el servicio.', 'error');
      return;
    }
    var payload = {
      id: id || Data.generateId('srv'),
      category: $('cat-edit-category').value,
      unit: $('cat-edit-unit').value.trim() || 'u.',
      name: name,
      description: $('cat-edit-desc').value.trim(),
      price: Math.max(0, Number($('cat-edit-price').value) || 0)
    };

    if (id) {
      var idx = state.catalog.findIndex(function (c) { return c.id === id; });
      if (idx !== -1) state.catalog[idx] = payload;
    } else {
      state.catalog.unshift(payload);
    }

    saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
    $('modal-catalog-item').hidden = true;
    renderCategoryPills('picker-category-pills', state.pickerCategory);
    renderPickerList();
    renderCatalogManager();
    showToast(id ? 'Servicio actualizado.' : 'Servicio agregado al catálogo.', 'success');
  }

  function openBulkModal() {
    var sel = $('bulk-category');
    sel.innerHTML = '<option value="all">Todas las categorías</option>' +
      Data.CATEGORIES.map(function (c) {
        return '<option value="' + c.id + '">' + c.icon + ' ' + escapeHtml(c.label) + '</option>';
      }).join('');
    $('modal-bulk').hidden = false;
  }

  function applyBulkAdjustment() {
    var cat = $('bulk-category').value;
    var pct = Number($('bulk-percent').value);
    var roundTo = Number($('bulk-round').value) || 1;
    if (!isFinite(pct) || pct === 0) {
      showToast('Ingresá un porcentaje distinto de 0.', 'error');
      return;
    }
    var factor = 1 + (pct / 100);
    var updated = 0;
    state.catalog.forEach(function (item) {
      if (cat !== 'all' && item.category !== cat) return;
      var next = Math.max(0, (Number(item.price) || 0) * factor);
      item.price = Math.round(next / roundTo) * roundTo;
      updated++;
    });
    saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
    $('modal-bulk').hidden = true;
    renderCatalogManager();
    renderPickerList();
    showToast('Precios actualizados (' + (pct > 0 ? '+' : '') + pct + '%) en ' + updated + ' servicios.', 'success');
  }

  // ==================== HISTORY ====================
  function updateHistoryBadge() {
    var badge = $('history-count-badge');
    if (badge) badge.textContent = String(state.history.length);
  }

  function saveCurrentQuoteToHistory(silent) {
    var q = clone(state.quote);
    var nowIso = new Date().toISOString();
    var isNew = !q.id;
    if (isNew) {
      q.id = Data.generateId('q');
      q.createdAt = nowIso;
      q.updatedAt = nowIso;
      state.quote.id = q.id;
      state.history.unshift(q);

      // Increment nextQuoteNumber if matches current auto number
      var expected = formatQuoteNumber(state.business.quotePrefix, state.business.nextQuoteNumber);
      if (q.number === expected) {
        state.business.nextQuoteNumber = (parseInt(state.business.nextQuoteNumber, 10) || 1) + 1;
        saveToStorage(STORAGE_KEYS.BUSINESS, state.business);
      }
    } else {
      q.updatedAt = nowIso;
      var idx = state.history.findIndex(function (h) { return h.id === q.id; });
      if (idx !== -1) {
        q.createdAt = state.history[idx].createdAt || nowIso;
        state.history[idx] = q;
      } else {
        state.history.unshift(q);
      }
    }

    saveToStorage(STORAGE_KEYS.HISTORY, state.history);
    persistDraft();
    updateHistoryBadge();
    populateBuilderForm();
    if (!silent) {
      showToast('Presupuesto ' + q.number + ' guardado en Historial.', 'success');
    }
  }

  function renderHistory() {
    var container = $('history-list');
    if (!container) return;
    updateHistoryBadge();

    var search = state.historySearch.trim().toLowerCase();
    var list = state.history.filter(function (h) {
      if (!search) return true;
      var hay = [h.number, h.reference, h.client && h.client.name, h.client && h.client.phone].join(' ').toLowerCase();
      return hay.indexOf(search) !== -1;
    });

    if (list.length === 0) {
      container.innerHTML = (
        '<div class="empty-state" style="grid-column:1/-1;">' +
          '<strong>No hay presupuestos guardados todavía</strong>' +
          'Armá un presupuesto y hacé clic en "💾 Guardar" o "⬇ Descargar PDF" para tenerlo siempre a mano.' +
        '</div>'
      );
      return;
    }

    container.innerHTML = list.map(function (h) {
      var totals = Data.computeQuoteTotals(h);
      var status = h.status || 'borrador';
      var itemCount = (h.items || []).length;
      return (
        '<div class="history-card" data-history-id="' + escapeHtml(h.id) + '">' +
          '<div class="history-top">' +
            '<div>' +
              '<div class="history-num mono">' + escapeHtml(h.number || 'Sin N°') + '</div>' +
              '<div class="history-date">' + escapeHtml(Data.formatDateAR(h.date)) + ' &bull; ' + itemCount + ' ítem' + (itemCount === 1 ? '' : 's') + '</div>' +
            '</div>' +
            '<select class="history-status-select st-' + escapeHtml(status) + '" data-history-status="' + escapeHtml(h.id) + '" aria-label="Estado">' +
              '<option value="borrador"' + (status === 'borrador' ? ' selected' : '') + '>Borrador</option>' +
              '<option value="enviado"' + (status === 'enviado' ? ' selected' : '') + '>Enviado</option>' +
              '<option value="aprobado"' + (status === 'aprobado' ? ' selected' : '') + '>Aprobado</option>' +
              '<option value="rechazado"' + (status === 'rechazado' ? ' selected' : '') + '>Rechazado</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<div class="history-client">' + escapeHtml((h.client && h.client.name) || 'Consumidor Final') + '</div>' +
            '<div class="history-ref">' + escapeHtml(h.reference || 'Sin referencia especificada') + '</div>' +
          '</div>' +
          '<div class="history-meta-row">' +
            '<span class="history-total mono">' + escapeHtml(money(totals.total, h)) + '</span>' +
          '</div>' +
          '<div class="history-actions">' +
            '<button type="button" class="btn btn-primary btn-xs" data-hist-action="pdf">⬇ PDF</button>' +
            '<button type="button" class="btn btn-outline btn-xs" data-hist-action="open">✏️ Editar</button>' +
            '<button type="button" class="btn btn-outline btn-xs" data-hist-action="dup">⧉ Duplicar</button>' +
            '<button type="button" class="btn btn-outline btn-xs" data-hist-action="wa">💬 WA</button>' +
            '<button type="button" class="btn btn-danger-ghost btn-xs" data-hist-action="del">Eliminar</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  // ==================== SETTINGS ====================
  function populateSettingsForm() {
    var b = state.business;
    $('set-name').value = b.name || '';
    $('set-technician').value = b.technician || '';
    $('set-tagline').value = b.tagline || '';
    $('set-phone').value = b.phone || '';
    $('set-email').value = b.email || '';
    $('set-address').value = b.address || '';
    $('set-taxid').value = b.taxId || '';
    $('set-bank').value = b.paymentBank || '';
    $('set-alias').value = b.paymentAlias || '';
    $('set-prefix').value = b.quotePrefix || 'PRES-';
    $('set-next-num').value = b.nextQuoteNumber || 1;
    $('set-validity').value = b.defaultValidityDays || 15;
    $('set-currency').value = b.defaultCurrency || 'ARS';
    $('set-locale').value = b.numberLocale || 'es-AR';
    $('set-default-payment').value = b.defaultPaymentMethod || '';
    $('set-default-delivery').value = b.defaultDeliveryTime || '';
    $('set-default-warranty').value = b.defaultWarranty || '';
    $('set-default-notes').value = b.defaultNotes || '';
    $('set-footer-legal').value = b.footerLegal || '';

    renderSettingsLogoPreview();
  }

  function renderSettingsLogoPreview() {
    var frame = $('settings-logo-preview');
    if (!frame) return;
    if (state.business.logoDataUrl) {
      frame.innerHTML = '<img src="' + state.business.logoDataUrl + '" alt="Logo del negocio" />';
    } else {
      frame.innerHTML = '<span class="logo-placeholder">Sin logo<br/>(usa ícono técnico)</span>';
    }
  }

  function saveSettingsFromForm() {
    var b = state.business;
    b.name = $('set-name').value.trim() || 'Informática Chaucha';
    b.technician = $('set-technician').value.trim();
    b.tagline = $('set-tagline').value.trim();
    b.phone = $('set-phone').value.trim();
    b.email = $('set-email').value.trim();
    b.address = $('set-address').value.trim();
    b.taxId = $('set-taxid').value.trim();
    b.paymentBank = $('set-bank').value.trim();
    b.paymentAlias = $('set-alias').value.trim();
    b.quotePrefix = $('set-prefix').value.trim() || 'PRES-';
    b.nextQuoteNumber = Math.max(1, parseInt($('set-next-num').value, 10) || 1);
    b.defaultValidityDays = Math.max(1, parseInt($('set-validity').value, 10) || 15);
    b.defaultCurrency = $('set-currency').value || 'ARS';
    b.numberLocale = $('set-locale').value || 'es-AR';
    b.defaultPaymentMethod = $('set-default-payment').value.trim();
    b.defaultDeliveryTime = $('set-default-delivery').value.trim();
    b.defaultWarranty = $('set-default-warranty').value.trim();
    b.defaultNotes = $('set-default-notes').value.trim();
    b.footerLegal = $('set-footer-legal').value.trim();

    saveToStorage(STORAGE_KEYS.BUSINESS, b);
    renderPreview();
    renderPickerList();
    showToast('Configuración de negocio guardada.', 'success');
  }

  function handleLogoUpload(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxDim = 260;
        var w = img.width;
        var h = img.height;
        if (w > maxDim || h > maxDim) {
          var scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        state.business.logoDataUrl = canvas.toDataURL('image/png');
        saveToStorage(STORAGE_KEYS.BUSINESS, state.business);
        renderSettingsLogoPreview();
        renderPreview();
        showToast('Logo cargado correctamente.', 'success');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==================== ACTIONS: PDF & WHATSAPP ====================
  function isIOSStandalone() {
    var ua = global.navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1);
    var standalone = global.navigator.standalone === true || (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches);
    return isIOS && standalone;
  }

  function triggerSharePDF(targetQuote) {
    var q = targetQuote || state.quote;
    if (!q.items || q.items.length === 0) {
      showToast('Agregá al menos un servicio o componente antes de generar el PDF.', 'error');
      return;
    }
    PDF.shareQuotePDF(q, state.business).then(function (res) {
      if (!targetQuote) saveCurrentQuoteToHistory(true);
      showToast(res.shared ? 'PDF listo para compartir: ' + res.fileName : 'PDF generado: ' + res.fileName, 'success');
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return; // user closed iOS share sheet
      showToast('Error al compartir PDF: ' + (err.message || err), 'error');
    });
  }

  function triggerDownloadPDF(targetQuote) {
    var q = targetQuote || state.quote;
    if (!q.items || q.items.length === 0) {
      showToast('Agregá al menos un servicio o componente antes de generar el PDF.', 'error');
      return;
    }
    // On iPhone standalone PWA, WebKit restricts silent blob downloads; use native Share Sheet (WhatsApp / Archivos / Mail)
    if (isIOSStandalone() && PDF.canShareFiles && PDF.canShareFiles()) {
      triggerSharePDF(targetQuote);
      return;
    }
    try {
      var res = PDF.generateQuotePDF(q, state.business);
      // Auto-save current quote to history when exporting PDF
      if (!targetQuote) {
        saveCurrentQuoteToHistory(true);
      }
      showToast('PDF generado: ' + res.fileName, 'success');
    } catch (err) {
      showToast('Error al generar PDF: ' + (err.message || err), 'error');
    }
  }

  function copyWhatsAppSummary(targetQuote) {
    var q = targetQuote || state.quote;
    var text = PDF.buildWhatsAppText(q, state.business);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Resumen copiado al portapapeles para pegar en WhatsApp.', 'success');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Resumen copiado al portapapeles para pegar en WhatsApp.', 'success');
    } catch (e) {
      showToast('No se pudo copiar automáticamente.', 'error');
    }
    document.body.removeChild(ta);
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Top tabs
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    // Topbar actions
    $('btn-new-quote').addEventListener('click', function () {
      if (state.quote.items.length > 0 && !state.quote.id) {
        if (!global.confirm('¿Iniciar un presupuesto nuevo en blanco? Los cambios no guardados en Historial se limpiarán.')) {
          return;
        }
      }
      state.quote = createFreshQuote();
      persistDraft();
      populateBuilderForm();
      switchTab('builder');
      showToast('Nuevo presupuesto listo (' + state.quote.number + ').', 'success');
    });

    $('btn-top-pdf').addEventListener('click', function () { triggerDownloadPDF(); });
    $('btn-download-pdf').addEventListener('click', function () { triggerDownloadPDF(); });
    if ($('btn-share-pdf')) {
      $('btn-share-pdf').addEventListener('click', function () { triggerSharePDF(); });
    }
    $('btn-save-quote').addEventListener('click', function () { saveCurrentQuoteToHistory(false); });
    $('btn-copy-whatsapp').addEventListener('click', function () { copyWhatsAppSummary(); });
    $('btn-print-quote').addEventListener('click', function () { global.print(); });

    // Presets
    $('presets-container').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-preset]');
      if (btn) applyPreset(btn.getAttribute('data-preset'));
    });

    // Quote header & client live bindings
    var bindInput = function (id, handler) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    };

    bindInput('q-number', function (e) { state.quote.number = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-date', function (e) { state.quote.date = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-validity', function (e) { state.quote.validityDays = Math.max(1, Number(e.target.value) || 15); persistDraft(); renderPreview(); });
    bindInput('q-currency', function (e) {
      state.quote.currency = e.target.value;
      $('custom-currency-row').style.display = e.target.value === 'CUSTOM' ? '' : 'none';
      persistDraft();
      renderQuoteItems();
      renderPickerList();
      renderPreview();
    });
    bindInput('q-custom-symbol', function (e) {
      state.quote.customCurrencySymbol = e.target.value;
      persistDraft();
      renderQuoteItems();
      renderPickerList();
      renderPreview();
    });
    bindInput('q-reference', function (e) { state.quote.reference = e.target.value; persistDraft(); renderPreview(); });

    bindInput('c-name', function (e) { state.quote.client.name = e.target.value; persistDraft(); renderPreview(); });
    bindInput('c-phone', function (e) { state.quote.client.phone = e.target.value; persistDraft(); renderPreview(); });
    bindInput('c-email', function (e) { state.quote.client.email = e.target.value; persistDraft(); renderPreview(); });
    bindInput('c-address', function (e) { state.quote.client.address = e.target.value; persistDraft(); renderPreview(); });
    bindInput('c-taxid', function (e) { state.quote.client.taxId = e.target.value; persistDraft(); renderPreview(); });

    bindInput('q-group-cat', function (e) { state.quote.groupByCategory = e.target.checked; persistDraft(); renderPreview(); });
    bindInput('q-discount-type', function (e) { state.quote.discountType = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-discount-value', function (e) { state.quote.discountValue = Math.max(0, Number(e.target.value) || 0); persistDraft(); renderPreview(); });
    bindInput('q-tax-mode', function (e) {
      state.quote.taxMode = e.target.value;
      $('q-tax-rate').style.display = e.target.value === 'custom' ? '' : 'none';
      $('tax-label-group').style.display = e.target.value !== 'none' ? '' : 'none';
      persistDraft();
      renderPreview();
    });
    bindInput('q-tax-rate', function (e) { state.quote.taxRate = Math.max(0, Number(e.target.value) || 0); persistDraft(); renderPreview(); });
    bindInput('q-tax-label', function (e) { state.quote.taxLabel = e.target.value; persistDraft(); renderPreview(); });

    bindInput('q-payment', function (e) { state.quote.paymentMethod = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-delivery', function (e) { state.quote.deliveryTime = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-warranty', function (e) { state.quote.warranty = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-notes', function (e) { state.quote.notes = e.target.value; persistDraft(); renderPreview(); });
    bindInput('q-include-payment-info', function (e) { state.quote.includePaymentInfo = e.target.checked; persistDraft(); renderPreview(); });

    // Payment quick chips
    $('payment-chips').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-pay]');
      if (!chip) return;
      var val = chip.getAttribute('data-pay');
      state.quote.paymentMethod = val;
      $('q-payment').value = val;
      persistDraft();
      renderPreview();
    });

    // Quick catalog picker
    $('picker-search').addEventListener('input', function (e) {
      state.pickerSearch = e.target.value;
      renderPickerList();
    });

    $('picker-category-pills').addEventListener('click', function (e) {
      var pill = e.target.closest('[data-cat]');
      if (!pill) return;
      state.pickerCategory = pill.getAttribute('data-cat');
      renderCategoryPills('picker-category-pills', state.pickerCategory);
      renderPickerList();
    });

    $('picker-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add-catalog]');
      if (btn) addCatalogItemToQuote(btn.getAttribute('data-add-catalog'));
    });

    $('btn-add-custom-item').addEventListener('click', addCustomItemToQuote);
    $('btn-add-custom-item-2').addEventListener('click', addCustomItemToQuote);

    $('btn-clear-items').addEventListener('click', function () {
      if (state.quote.items.length === 0) return;
      if (!global.confirm('¿Vaciar todos los ítems de este presupuesto?')) return;
      state.quote.items = [];
      persistDraft();
      renderQuoteItems();
      renderPickerList();
      renderPreview();
    });

    // Inline editing of quote items (without losing focus!)
    var itemsContainer = $('quote-items-container');
    itemsContainer.addEventListener('input', function (e) {
      var card = e.target.closest('.item-card');
      if (!card) return;
      var field = e.target.getAttribute('data-field');
      if (!field) return;
      var uid = card.getAttribute('data-uid');
      var item = state.quote.items.find(function (it) { return it.uid === uid; });
      if (!item) return;

      if (field === 'qty' || field === 'unitPrice' || field === 'discountPct') {
        item[field] = Number(e.target.value) || 0;
      } else {
        item[field] = e.target.value;
      }

      if (field === 'category') {
        var cat = Data.getCategoryInfo(item.category);
        card.style.borderLeftColor = cat.color;
      }

      var qty = Math.max(0, Number(item.qty) || 0);
      var price = Math.max(0, Number(item.unitPrice) || 0);
      var disc = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
      var subBox = card.querySelector('[data-subtotal-box]');
      if (subBox) subBox.textContent = money(qty * price * (1 - disc / 100));

      persistDraft();
      renderPreview();
    });

    itemsContainer.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-field') === 'category') {
        var card = e.target.closest('.item-card');
        if (!card) return;
        var uid = card.getAttribute('data-uid');
        var item = state.quote.items.find(function (it) { return it.uid === uid; });
        if (!item) return;
        item.category = e.target.value;
        card.style.borderLeftColor = Data.getCategoryInfo(item.category).color;
        persistDraft();
        renderPreview();
      }
    });

    itemsContainer.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var card = btn.closest('.item-card');
      if (!card) return;
      var uid = card.getAttribute('data-uid');
      var idx = state.quote.items.findIndex(function (it) { return it.uid === uid; });
      if (idx === -1) return;

      var action = btn.getAttribute('data-action');
      if (action === 'del') {
        state.quote.items.splice(idx, 1);
      } else if (action === 'up' && idx > 0) {
        var tmpUp = state.quote.items[idx - 1];
        state.quote.items[idx - 1] = state.quote.items[idx];
        state.quote.items[idx] = tmpUp;
      } else if (action === 'down' && idx < state.quote.items.length - 1) {
        var tmpDn = state.quote.items[idx + 1];
        state.quote.items[idx + 1] = state.quote.items[idx];
        state.quote.items[idx] = tmpDn;
      } else if (action === 'dup') {
        var copy = clone(state.quote.items[idx]);
        copy.uid = Data.generateId('it');
        state.quote.items.splice(idx + 1, 0, copy);
      }

      persistDraft();
      renderQuoteItems();
      renderPickerList();
      renderPreview();
    });

    // ==================== CATALOG MANAGER EVENTS ====================
    $('cat-manager-search').addEventListener('input', function (e) {
      state.managerSearch = e.target.value;
      renderCatalogManager();
    });

    $('cat-manager-pills').addEventListener('click', function (e) {
      var pill = e.target.closest('[data-cat]');
      if (!pill) return;
      state.managerCategory = pill.getAttribute('data-cat');
      renderCatalogManager();
    });

    $('btn-cat-add').addEventListener('click', function () { openCatalogItemModal(null); });
    $('btn-save-cat-item').addEventListener('click', saveCatalogItemFromModal);
    $('btn-cat-bulk').addEventListener('click', openBulkModal);
    $('btn-apply-bulk').addEventListener('click', applyBulkAdjustment);

    $('btn-cat-reset').addEventListener('click', function () {
      if (!global.confirm('¿Restaurar el catálogo de servicios y precios por defecto? Se perderán las ediciones personalizadas del catálogo.')) return;
      state.catalog = clone(Data.DEFAULT_CATALOG);
      saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
      renderCategoryPills('picker-category-pills', state.pickerCategory);
      renderPickerList();
      renderCatalogManager();
      showToast('Catálogo restaurado a los valores iniciales.', 'success');
    });

    $('btn-cat-export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify({
        app: 'Informatica Chaucha',
        exportedAt: new Date().toISOString(),
        catalog: state.catalog
      }, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'Catalogo_Informatica_Chaucha_' + Data.todayISO() + '.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Catálogo exportado en JSON.', 'success');
    });

    $('input-cat-import').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          var items = Array.isArray(parsed) ? parsed : parsed.catalog;
          if (!Array.isArray(items) || items.length === 0) throw new Error('Formato inválido');
          state.catalog = items.map(function (it) {
            return {
              id: it.id || Data.generateId('srv'),
              category: it.category || 'soporte',
              name: String(it.name || 'Servicio'),
              description: String(it.description || ''),
              unit: String(it.unit || 'u.'),
              price: Math.max(0, Number(it.price) || 0)
            };
          });
          saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
          renderCategoryPills('picker-category-pills', state.pickerCategory);
          renderPickerList();
          renderCatalogManager();
          showToast('Catálogo importado (' + state.catalog.length + ' servicios).', 'success');
        } catch (err) {
          showToast('Archivo JSON inválido.', 'error');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });

    var catTbody = $('catalog-manager-tbody');
    catTbody.addEventListener('change', function (e) {
      var field = e.target.getAttribute('data-inline-cat');
      if (!field) return;
      var tr = e.target.closest('tr');
      var id = tr && tr.getAttribute('data-cat-id');
      var item = state.catalog.find(function (c) { return c.id === id; });
      if (!item) return;
      if (field === 'price') item.price = Math.max(0, Number(e.target.value) || 0);
      else item[field] = e.target.value.trim();
      saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
      renderPickerList();
      showToast('Catálogo actualizado.', 'success');
    });

    catTbody.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cat-action]');
      if (!btn) return;
      var tr = btn.closest('tr');
      var id = tr && tr.getAttribute('data-cat-id');
      var item = state.catalog.find(function (c) { return c.id === id; });
      if (!item) return;
      var action = btn.getAttribute('data-cat-action');
      if (action === 'use') {
        addCatalogItemToQuote(item.id);
      } else if (action === 'edit') {
        openCatalogItemModal(item);
      } else if (action === 'delete') {
        if (!global.confirm('¿Eliminar "' + item.name + '" del catálogo?')) return;
        state.catalog = state.catalog.filter(function (c) { return c.id !== id; });
        saveToStorage(STORAGE_KEYS.CATALOG, state.catalog);
        renderCategoryPills('picker-category-pills', state.pickerCategory);
        renderPickerList();
        renderCatalogManager();
        showToast('Servicio eliminado del catálogo.');
      }
    });

    // ==================== HISTORY EVENTS ====================
    $('history-search').addEventListener('input', function (e) {
      state.historySearch = e.target.value;
      renderHistory();
    });

    $('history-list').addEventListener('change', function (e) {
      var sel = e.target.closest('[data-history-status]');
      if (!sel) return;
      var id = sel.getAttribute('data-history-status');
      var q = state.history.find(function (h) { return h.id === id; });
      if (!q) return;
      q.status = sel.value;
      saveToStorage(STORAGE_KEYS.HISTORY, state.history);
      sel.className = 'history-status-select st-' + sel.value;
      showToast('Estado actualizado a: ' + sel.value, 'success');
    });

    $('history-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-hist-action]');
      if (!btn) return;
      var card = btn.closest('[data-history-id]');
      var id = card && card.getAttribute('data-history-id');
      var q = state.history.find(function (h) { return h.id === id; });
      if (!q) return;
      var action = btn.getAttribute('data-hist-action');

      if (action === 'pdf') {
        triggerDownloadPDF(q);
      } else if (action === 'wa') {
        copyWhatsAppSummary(q);
      } else if (action === 'open') {
        state.quote = clone(q);
        persistDraft();
        populateBuilderForm();
        switchTab('builder');
        showToast('Presupuesto ' + q.number + ' cargado para editar.');
      } else if (action === 'dup') {
        var copy = clone(q);
        copy.id = null;
        copy.status = 'borrador';
        copy.date = Data.todayISO();
        copy.number = formatQuoteNumber(state.business.quotePrefix, state.business.nextQuoteNumber);
        state.quote = copy;
        persistDraft();
        populateBuilderForm();
        switchTab('builder');
        showToast('Presupuesto duplicado como ' + copy.number, 'success');
      } else if (action === 'del') {
        if (!global.confirm('¿Eliminar el presupuesto ' + q.number + ' del historial?')) return;
        state.history = state.history.filter(function (h) { return h.id !== id; });
        if (state.quote.id === id) state.quote.id = null;
        saveToStorage(STORAGE_KEYS.HISTORY, state.history);
        renderHistory();
        populateBuilderForm();
        showToast('Presupuesto eliminado del historial.');
      }
    });

    // ==================== SETTINGS EVENTS ====================
    $('btn-save-settings').addEventListener('click', saveSettingsFromForm);

    $('btn-apply-settings-to-current').addEventListener('click', function () {
      saveSettingsFromForm();
      var b = state.business;
      state.quote.validityDays = b.defaultValidityDays;
      state.quote.currency = b.defaultCurrency;
      state.quote.paymentMethod = b.defaultPaymentMethod;
      state.quote.deliveryTime = b.defaultDeliveryTime;
      state.quote.warranty = b.defaultWarranty;
      state.quote.notes = b.defaultNotes;
      persistDraft();
      populateBuilderForm();
      showToast('Valores predeterminados aplicados al presupuesto actual.', 'success');
    });

    $('set-logo-input').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) handleLogoUpload(f);
      e.target.value = '';
    });

    $('btn-remove-logo').addEventListener('click', function () {
      state.business.logoDataUrl = '';
      saveToStorage(STORAGE_KEYS.BUSINESS, state.business);
      renderSettingsLogoPreview();
      renderPreview();
      showToast('Logo quitado. Se usará el emblema técnico.');
    });

    // ==================== MODAL CLOSE ====================
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var modal = $(btn.getAttribute('data-close-modal'));
        if (modal) modal.hidden = true;
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });
  }

  // ==================== PWA & iOS SETUP ====================
  function setupPWA() {
    // Show native "Enviar PDF" button on mobile devices that support file sharing (iPhone / Android)
    if (PDF.canShareFiles && PDF.canShareFiles() && $('btn-share-pdf')) {
      $('btn-share-pdf').style.display = '';
    }

    // Show subtle install tip on iPhone/iPad Safari if not yet added to Home Screen
    var ua = global.navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1);
    var isStandalone = global.navigator.standalone === true || (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches);
    var dismissed = false;
    try { dismissed = global.localStorage.getItem('chaucha_ios_banner_dismissed') === '1'; } catch (e) {}

    var banner = $('ios-install-banner');
    if (banner && isIOS && !isStandalone && !dismissed) {
      banner.hidden = false;
    }
    if ($('btn-dismiss-ios-banner')) {
      $('btn-dismiss-ios-banner').addEventListener('click', function () {
        if (banner) banner.hidden = true;
        try { global.localStorage.setItem('chaucha_ios_banner_dismissed', '1'); } catch (e) {}
      });
    }

    // Register offline Service Worker on HTTPS or localhost
    if ('serviceWorker' in global.navigator && (global.location.protocol === 'https:' || global.location.hostname === 'localhost')) {
      global.navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  // ==================== BOOT ====================
  document.addEventListener('DOMContentLoaded', function () {
    initState();
    renderPresets();
    renderCategoryPills('picker-category-pills', state.pickerCategory);
    populateBuilderForm();
    updateHistoryBadge();
    bindEvents();
    setupPWA();
  });
})(window);
