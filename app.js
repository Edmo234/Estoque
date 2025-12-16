// app.js — lógica do app mobile-first Controle de Produtos
(function(){
  /* -------------------------
     Dados iniciais: catálogo completo
     ------------------------- */
  const DEFAULT_CATALOG = {
    salao: [ /* ... (mesmos itens do seu original) ... (mantive reduzido aqui por brevidade) */ "ÁLCOOL","AGUA SANITARIA","CAIXA PIZZA P","CAIXA PIZZA G","DESINFETANTE","DETERGENTE"],
    cozinha: [ "AÇÚCAR","AJINOMOTO","ALFACE","ALHO FRECO","ALHO FRITO","APRESUNTADO","ARROZ" ],
    bar: [ "Água Crystal 500ml","Água tônica","Aperol","Bacardi tradicional","Cachaça Seleta" ],
    kids: []
  };

  /* -------------------------
     Chaves storage
     ------------------------- */
  const STORAGE = {
    CATALOG: 'cp_catalog_v1',
    LISTS: 'cp_lists_v1'
  };

  /* -------------------------
     Estado
     ------------------------- */
  let state = {
    activeTab: 'listas',      // home | listas | config
    selectedSector: null,   // quando o usuário entra no catálogo (salao|cozinha|bar|kids)
    catalog: loadCatalog(),
    lists: loadLists()
  };

  let editingLi = null;

  // --- DOM shortcuts
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  const productsGrid = $('#productsGrid');
  const tabs = $$('.tab');
  const topTitle = $('#topTitle');
  const topSubtitle = $('#topSubtitle');
  const searchInput = $('#search');
  const newListFab = $('#newListFab');
  const backBtn = $('#backBtn');
  const topLeft = $('.top-left');

  const listsContainer = $('#listsContainer');

  const catalogList = $('#catalogList');
  const addManualBtn = $('#addManualBtn');
  const manualName = $('#manualName');
  const manualSector = $('#manualSector');
  const manualStock = $('#manualStock');
  const newCategoryName = $('#newCategoryName');
  const addCategoryBtn = $('#addCategoryBtn');

  // editor sheet
  const editorSheet = $('#editorSheet');
  const sheetTitle = $('#sheetTitle');
  const sheetName = $('#sheetName');
  const sheetDate = $('#sheetDate');
  const sheetSector = $('#sheetSector');
  const sheetProduct = $('#sheetProduct');
  const sheetQty = $('#sheetQty');
  const sheetUnit = $('#sheetUnit');
  const sheetAddItem = $('#sheetAddItem');
  const sheetItems = $('#sheetItems');
  const sheetSave = $('#sheetSave');
  const sheetCancel = $('#sheetCancel');

  /* -------------------------
     Inicialização
     ------------------------- */
  function init(){
    renderTab(state.activeTab);
    attachEvents();
    populateSectorSelects();
    renderCatalogList();
  }

  /* -------------------------
     Storage helpers
     ------------------------- */
  function loadCatalog(){
    const raw = localStorage.getItem(STORAGE.CATALOG);
    if(!raw){ localStorage.setItem(STORAGE.CATALOG, JSON.stringify(DEFAULT_CATALOG)); return deepCopy(DEFAULT_CATALOG); }
    try{ return JSON.parse(raw); }catch(e){ return deepCopy(DEFAULT_CATALOG); }
  }
  function saveCatalog(){
    localStorage.setItem(STORAGE.CATALOG, JSON.stringify(state.catalog));
    renderCatalogList();
    if(state.selectedSector) renderProductsGrid(state.selectedSector);
  }
  function loadLists(){
    try{ return JSON.parse(localStorage.getItem(STORAGE.LISTS) || '[]'); }catch(e){ return []; }
  }
  function saveLists(){ localStorage.setItem(STORAGE.LISTS, JSON.stringify(state.lists)); renderLists(); }

  function deepCopy(obj){ return JSON.parse(JSON.stringify(obj)); }

  /* -------------------------
     Eventos & UI
     ------------------------- */
  function attachEvents(){
    // bottom tabs
    tabs.forEach(t => t.addEventListener('click', ()=> {
      const tab = t.dataset.tab;
      setActiveTab(tab);
    }));
    // search
    searchInput.addEventListener('input', ()=> {
      renderTab(state.activeTab);
    });

    newListFab.addEventListener('click', ()=> openEditor());

    addManualBtn.addEventListener('click', addManualProduct);
    addCategoryBtn.addEventListener('click', addNewCategory);

    // editor sheet events
    sheetAddItem.addEventListener('click', addItemToSheet);
    sheetSave.addEventListener('click', saveSheetList);
    sheetCancel.addEventListener('click', closeEditorSheet);

    backBtn.addEventListener('click', ()=> {
      // if in catalog, go back to listas; if editing modal open, close it
      if(!editorSheet.classList.contains('hidden')){ closeEditorSheet(); return; }
      state.selectedSector = null;
      setActiveTab('listas');
    });
  }

  function setActiveTab(tab){
    state.activeTab = tab;
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    renderTab(tab);
  }

  function renderTab(tab){
    // reset views
    $$('.view').forEach(v => v.classList.remove('active'));

    if(tab === 'listas'){
      $('#listsView').classList.add('active');
      topTitle.textContent = 'Listas';
      backBtn.classList.add('hidden');
      renderLists();
      newListFab.style.display = 'inline-flex';
      searchInput.style.display = 'none';
      topLeft.style.textAlign = '';
      document.querySelector('.topbar').style.justifyContent = 'space-between';
    } else if(tab === 'config'){
      $('#configView').classList.add('active');
      topTitle.textContent = 'Configurações';
      backBtn.classList.add('hidden');
      renderCatalogList();
      newListFab.style.display = 'none';
      searchInput.style.display = 'none';
      topLeft.style.textAlign = 'center';
      document.querySelector('.topbar').style.justifyContent = 'center';
    }

    // if user opened a catalog (selectedSector set) show it regardless of bottom tab
    if(state.selectedSector){
      $('#catalogView').classList.add('active');
      renderProductsGrid(state.selectedSector);
      topTitle.textContent = tabLabel(state.selectedSector);
      backBtn.classList.remove('hidden');
      searchInput.style.display = 'block';
    }
  }

  function tabLabel(tab){
    if(tab === 'salao') return 'Salão';
    if(tab === 'cozinha') return 'Cozinha';
    if(tab === 'bar') return 'Bar';
    if(tab === 'kids') return 'Kids';
    if(tab === 'listas') return 'Listas';
    return 'Config';
  }

  /* -------------------------
     Products grid (catalog)
     ------------------------- */
  function renderProductsGrid(sector){
    const q = searchInput.value.trim().toLowerCase();
    productsGrid.innerHTML = '';
    const list = (state.catalog[sector]||[]).filter(p => p.toLowerCase().includes(q));
    if(list.length === 0) {
      productsGrid.innerHTML = `<p class="muted">Nenhum produto encontrado.</p>`;
      return;
    }
    list.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="prod-title">${escapeHtml(prod)}</div>
        <div class="prod-meta"><span class="muted">setor: ${sector}</span><span class="muted">est: —</span></div>
        <div style="display:flex;justify-content:flex-end;margin-top:6px">
          <button class="add-btn" data-prod="${escapeHtml(prod)}" data-sector="${sector}">Adicionar à lista</button>
        </div>
      `;
      productsGrid.appendChild(card);
    });
    // attach add buttons
    Array.from(productsGrid.querySelectorAll('.add-btn')).forEach(b=>{
      b.addEventListener('click', ()=> {
        const prod = b.dataset.prod;
        openEditor({ presetProduct: prod, presetSector: b.dataset.sector });
      });
    });
  }

  /* -------------------------
     Lists (render, create, delete, pdf)
     ------------------------- */
  function renderLists(){
    listsContainer.innerHTML = '';
    const q = searchInput.value.trim().toLowerCase();
    const lists = state.lists.filter(l => {
      if(!q) return true;
      if(l.name.toLowerCase().includes(q)) return true;
      return l.items.some(it => it.product.toLowerCase().includes(q));
    }).sort((a,b) => new Date(b.created||b.date) - new Date(a.created||a.date));
    if(lists.length === 0) { listsContainer.innerHTML = '<p class="muted">Nenhuma lista.</p>'; return; }
    lists.forEach(l => {
      const el = document.createElement('div');
      el.className = 'list-card';
      el.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <strong>${escapeHtml(l.name)}</strong>
            <div class="list-meta">${l.date} • ${tabLabel(l.sector)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn icon-btn-edit" data-id="${l.id}" data-action="edit" title="Editar lista">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
              </svg>
            </button>
            <button class="btn" data-id="${l.id}" data-action="open">Abrir</button>
            <button class="btn" data-id="${l.id}" data-action="pdf">PDF</button>
            <button class="btn" data-id="${l.id}" data-action="del">Excluir</button>
          </div>
        </div>
        <ul class="mini-items">${l.items.slice(0,20).map(it=>`<li>${escapeHtml(it.product)} — ${it.qty} ${it.unit}</li>`).join('')}</ul>
      `;
      listsContainer.appendChild(el);
      el.querySelectorAll('button').forEach(btn=>{
        btn.addEventListener('click', ()=> {
          const action = btn.dataset.action;
          const id = btn.dataset.id;
          if(action === 'edit') {
            const listObj = state.lists.find(x=>x.id===id);
            if(listObj) openEditor(listObj);
          } else if(action === 'open') {
            const listObj = state.lists.find(x=>x.id===id);
            if(listObj) openEditor(listObj);
          } else if(action === 'pdf') {
            const listObj = state.lists.find(x=>x.id===id);
            if(listObj) generatePdf(listObj);
          } else if(action === 'del') {
            if(confirm('Excluir lista?')) { state.lists = state.lists.filter(x=>x.id!==id); saveLists(); }
          }
        });
      });
    });
  }

  function openEditor(existing){
    // existing can be null or a list object. Also support presetProduct/presetSector
    let presetProduct = null, presetSector = null;
    if(existing && existing.presetProduct){ presetProduct = existing.presetProduct; presetSector = existing.presetSector; existing = null; }
    editingLi = null;
    editorSheet.classList.remove('hidden');
    sheetAddItem.textContent = 'Adicionar';
    // Popular select de setor se necessário
    if(sheetSector.children.length === 0) {
      populateSectorSelects();
    }
    
    if(existing){
      sheetTitle.textContent = 'Editar Lista';
      sheetName.value = existing.name;
      sheetDate.value = existing.date;
      sheetSector.value = existing.sector || (Object.keys(state.catalog)[0] || 'salao');
      sheetItems.innerHTML = '';
      existing.items.forEach(it => {
        addSheetItemNode(it.product, it.qty, it.unit, it.stock);
      });
      editorSheet.dataset.editId = existing.id;
    } else {
      sheetTitle.textContent = 'Nova Lista';
      sheetName.value = '';
      sheetDate.value = new Date().toISOString().slice(0,10);
      sheetSector.value = presetSector || (state.selectedSector || (Object.keys(state.catalog)[0] || 'salao'));
      sheetItems.innerHTML = '';
      editorSheet.removeAttribute('data-edit-id');
    }
    populateSheetProductOptions(sheetSector.value);
    if(presetProduct) {
      sheetProduct.value = presetProduct;
      sheetQty.value = 1;
    }
    // update product options when sector changes
    sheetSector.onchange = ()=> populateSheetProductOptions(sheetSector.value);
  }

  function closeEditorSheet(){
    editorSheet.classList.add('hidden');
    sheetItems.innerHTML = '';
    editingLi = null;
  }

  function populateSheetProductOptions(sector){
    sheetProduct.innerHTML = '';
    (state.catalog[sector]||[]).forEach(p => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      sheetProduct.appendChild(opt);
    });
  }

  function addItemToSheet(){
    const prod = sheetProduct.value;
    const qty = parseQty(sheetQty.value);
    const unit = sheetUnit.value;
    if(!prod) return alert('Selecione produto');
    addSheetItemNode(prod, qty, unit, '—');
  }
  // Normaliza quantidades permitindo zero e evitando NaN/negativos
  function parseQty(val){
    const n = Number(val);
    if(!Number.isFinite(n)) return 0;
    return n < 0 ? 0 : n;
  }

  // Armazena dados originais do item para cancelar edição
  function getItemData(li) {
    // Se está em modo de edição, pegar dos campos de edição
    if (li.classList.contains('editing')) {
      const productInput = li.querySelector('.item-edit-product-input');
      const qtyInput = li.querySelector('.item-edit-qty');
      const unitInput = li.querySelector('.item-edit-unit');
      return {
        product: productInput?.value.trim() || '',
        qty: parseQty(qtyInput?.value),
        unit: unitInput?.value || 'unidade'
      };
    }
    // Caso contrário, pegar do texto exibido
    const text = li.querySelector('.item-text')?.textContent || '';
    const parts = text.split(' — ');
    if (parts.length < 2) return { product: text.trim(), qty: 1, unit: 'unidade' };
    const product = parts[0].trim();
    const rest = parts[1].trim().split(' ');
    const qty = parseQty(rest[0]);
    const unit = rest.slice(1).join(' ') || 'unidade';
    return { product, qty, unit };
  }

  function renderItemView(li, product, qty, unit) {
    li.className = 'sheet-item';
    li.innerHTML = `
      <span class="item-text">${escapeHtml(product)} — ${qty} ${unit}</span>
      <div class="item-actions">
        <button class="btn-icon-edit" data-action="edit" title="Editar item">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
          </svg>
        </button>
        <button class="btn-icon-del" data-action="del" title="Excluir item">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    `;
    attachItemEvents(li);
  }

  function renderItemEdit(li, product, qty, unit) {
    li.className = 'sheet-item editing';
    const sector = sheetSector.value;
    const catalogProducts = state.catalog[sector] || [];
    const productInCatalog = catalogProducts.includes(product);
    
    li.innerHTML = `
      <div class="item-edit-form">
        <div style="flex: 1; display: flex; flex-direction: column; gap: 4px;">
          <input type="text" class="item-edit-product-input" value="${escapeHtml(product)}" placeholder="Nome do produto" style="padding: 6px; border-radius: 8px; border: 1px solid #ffe6dc; width: 100%;">
          ${catalogProducts.length > 0 ? `
            <select class="item-edit-product-select" style="padding: 6px; border-radius: 8px; border: 1px solid #ffe6dc; width: 100%; font-size: 12px;">
              <option value="">Ou selecione do catálogo</option>
            </select>
          ` : ''}
        </div>
        <input type="number" class="item-edit-qty" value="${qty}" min="1" style="width: 70px; padding: 6px; border-radius: 8px; border: 1px solid #ffe6dc; text-align: center;">
        <select class="item-edit-unit" style="padding: 6px; border-radius: 8px; border: 1px solid #ffe6dc;">
          <option value="unidade" ${unit === 'unidade' ? 'selected' : ''}>Unidade</option>
          <option value="litro" ${unit === 'litro' ? 'selected' : ''}>Litro</option>
          <option value="kilos" ${unit === 'kilos' ? 'selected' : ''}>Kilos</option>
          <option value="caixa" ${unit === 'caixa' ? 'selected' : ''}>Caixa</option>
          <option value="pacote" ${unit === 'pacote' ? 'selected' : ''}>Pacote</option>
          <option value="fardo" ${unit === 'fardo' ? 'selected' : ''}>Fardo</option>
          <option value="gramas" ${unit === 'gramas' ? 'selected' : ''}>Gramas</option>
        </select>
        <button class="btn primary btn-save" data-action="save" title="Salvar">Salvar</button>
        <button class="btn btn-cancel" data-action="cancel" title="Cancelar">Cancelar</button>
      </div>
    `;
    
    // Preencher opções de produtos do setor atual
    if (catalogProducts.length > 0) {
      const productSelect = li.querySelector('.item-edit-product-select');
      catalogProducts.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        if (p === product) opt.selected = true;
        productSelect.appendChild(opt);
      });
      
      // Quando selecionar do catálogo, atualizar o campo de texto
      productSelect.addEventListener('change', () => {
        if (productSelect.value) {
          li.querySelector('.item-edit-product-input').value = productSelect.value;
        }
      });
    }
    
    attachItemEditEvents(li);
  }

  function attachItemEvents(li) {
    const editBtn = li.querySelector('[data-action="edit"]');
    const delBtn = li.querySelector('[data-action="del"]');
    
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        const data = getItemData(li);
        renderItemEdit(li, data.product, data.qty, data.unit);
      });
    }
    
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (confirm('Remover este item da lista?')) {
          li.remove();
        }
      });
    }
  }

  function attachItemEditEvents(li) {
    const saveBtn = li.querySelector('[data-action="save"]');
    const cancelBtn = li.querySelector('[data-action="cancel"]');
    const originalData = getItemData(li);
    
    // Salvar ao pressionar Enter no campo de produto
    const productInput = li.querySelector('.item-edit-product-input');
    if (productInput) {
      productInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          saveBtn?.click();
        }
      });
    }
    
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const productInput = li.querySelector('.item-edit-product-input');
        const qtyInput = li.querySelector('.item-edit-qty');
        const unitInput = li.querySelector('.item-edit-unit');
        
        const newProduct = productInput?.value.trim() || originalData.product;
        const newQty = parseQty(qtyInput?.value);
        const newUnit = unitInput?.value || 'unidade';
        
        if (!newProduct) {
          alert('Digite ou selecione um produto');
          return;
        }
        
        renderItemView(li, newProduct, newQty, newUnit);
      });
    }
    
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        renderItemView(li, originalData.product, originalData.qty, originalData.unit);
      });
    }
  }

  function addSheetItemNode(prod, qty, unit, stock){
    const li = document.createElement('li');
    renderItemView(li, prod, qty, unit);
    sheetItems.appendChild(li);
  }

  function saveSheetList(){
    const name = sheetName.value.trim();
    const date = sheetDate.value;
    const sector = sheetSector.value;
    if(!name) return alert('Nome é obrigatório');
    if(!date) return alert('Data é obrigatória');
    const items = Array.from(sheetItems.children).map(li=>{
      // Se está em modo de edição, pegar dos campos de edição
      if(li.classList.contains('editing')) {
        const productInput = li.querySelector('.item-edit-product-input');
        const qtyInput = li.querySelector('.item-edit-qty');
        const unitInput = li.querySelector('.item-edit-unit');
        return {
          product: productInput?.value.trim() || '',
          qty: parseQty(qtyInput?.value),
          unit: unitInput?.value || 'unidade',
          stock: '—'
        };
      }
      // Caso contrário, pegar do texto exibido
      const data = getItemData(li);
      return { product: data.product, qty: data.qty, unit: data.unit, stock: '—' };
    }).filter(it => it.product); // Remove itens vazios
    const editId = editorSheet.dataset.editId;
    if(editId){
      const idx = state.lists.findIndex(l => l.id === editId);
      if(idx >= 0){
        state.lists[idx].name = name;
        state.lists[idx].date = date;
        state.lists[idx].sector = sector;
        state.lists[idx].items = items;
        state.lists[idx].updated = new Date().toISOString();
      }
    } else {
      state.lists.push({
        id: 'L_' + Date.now(),
        name, date, sector, items, created: new Date().toISOString()
      });
    }
    saveLists();
    closeEditorSheet();
    setActiveTab('listas');
  }

  /* -------------------------
     Catalog management (Config)
     ------------------------- */
  function renderCatalogList(){
    catalogList.innerHTML = '';
    // Usar todas as categorias dinamicamente
    Object.keys(state.catalog).forEach(sec=>{
      const header = document.createElement('div');
      header.className = 'card';
      header.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <strong>${tabLabel(sec)}</strong>
        ${Object.keys(state.catalog).length > 1 ? `<button class="btn" data-sec="${sec}" data-act="del-cat" style="font-size:12px;padding:4px 8px;">Remover categoria</button>` : ''}
      </div>`;
      const list = document.createElement('div');
      list.className = 'catalog-list';
      (state.catalog[sec]||[]).forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'catalog-item';
        row.innerHTML = `<span>${escapeHtml(p)}</span>
          <div style="display:flex;gap:8px">
            <button class="btn" data-sec="${sec}" data-idx="${idx}" data-act="del">Remover</button>
          </div>`;
        list.appendChild(row);
      });
      header.appendChild(list);
      catalogList.appendChild(header);
    });
    // attach remove listeners
    catalogList.querySelectorAll('[data-act="del"]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const sec = btn.dataset.sec;
        const idx = Number(btn.dataset.idx);
        if(confirm('Remover produto do catálogo?')) {
          state.catalog[sec].splice(idx,1);
          saveCatalog();
        }
      });
    });
    // attach remove category listeners
    catalogList.querySelectorAll('[data-act="del-cat"]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const sec = btn.dataset.sec;
        if(confirm(`Remover a categoria "${tabLabel(sec)}" e todos os seus produtos?`)) {
          delete state.catalog[sec];
          saveCatalog();
          populateSectorSelects();
        }
      });
    });
  }

  function populateSectorSelects(){
    // Popular select de cadastro manual
    manualSector.innerHTML = '';
    Object.keys(state.catalog).forEach(sec => {
      const opt = document.createElement('option');
      opt.value = sec;
      opt.textContent = tabLabel(sec);
      manualSector.appendChild(opt);
    });
    
    // Popular select do editor de lista
    sheetSector.innerHTML = '';
    Object.keys(state.catalog).forEach(sec => {
      const opt = document.createElement('option');
      opt.value = sec;
      opt.textContent = tabLabel(sec);
      sheetSector.appendChild(opt);
    });
  }

  function addNewCategory(){
    const name = newCategoryName.value.trim();
    if(!name) return alert('Informe o nome da categoria');
    
    // Converter para formato de chave (minúsculas, sem espaços, sem acentos)
    const key = name.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_');
    
    if(state.catalog[key]) {
      return alert('Esta categoria já existe');
    }
    
    state.catalog[key] = [];
    saveCatalog();
    populateSectorSelects();
    newCategoryName.value = '';
    alert(`Categoria "${name}" criada com sucesso!`);
  }

  function addManualProduct(){
    const name = manualName.value.trim();
    const sec = manualSector.value;
    const stock = Number(manualStock.value) || 0;
    if(!name) return alert('Informe nome do produto');
    if(!sec) return alert('Selecione uma categoria');
    state.catalog[sec] = state.catalog[sec] || [];
    state.catalog[sec].push(name);
    saveCatalog();
    manualName.value=''; manualStock.value=''; 
    if(Object.keys(state.catalog).length > 0) {
      manualSector.value = Object.keys(state.catalog)[0];
    }
    alert('Produto adicionado ao catálogo');
  }

  /* -------------------------
     PDF generation
     ------------------------- */
  function generatePdf(listObj){
    try{
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({unit:'pt', format:'a4'});
      doc.setFontSize(14);
      doc.text(`${listObj.name} — ${tabLabel(listObj.sector)}`, 40, 60);
      doc.setFontSize(11);
      doc.text(`Data: ${listObj.date}`, 40, 80);
      doc.text('Itens:', 40, 100);
      let y = 120;
      listObj.items.forEach((it, i)=>{
        const line = `${i+1}. ${it.product} — ${it.qty} ${it.unit}`;
        doc.text(line, 40, y);
        y += 18;
        if(y > 740){ doc.addPage(); y = 40; }
      });
      doc.save(`${listObj.name}.pdf`);
    }catch(e){
      alert('Erro ao gerar PDF: ' + e.message);
    }
  }

  /* -------------------------
     Utilities
     ------------------------- */
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]); }

  // initialize
  init();

})();
