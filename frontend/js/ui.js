let modalOverlay = null;
let modalBody = null;
let modalClose = null;

export function initUI() {
  modalOverlay = document.getElementById('modal-overlay');
  modalBody = document.getElementById('modal-body');
  modalClose = document.getElementById('modal-close');
  
  if (modalClose) {
    modalClose.addEventListener('click', hideModal);
  }
  
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        hideModal();
      }
    });
  }
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && !modalOverlay.classList.contains('hidden')) {
      hideModal();
    }
  });
}

export function showModal(content) {
  if (!modalOverlay || !modalBody) return;
  
  if (typeof content === 'string') {
    modalBody.innerHTML = content;
  } else {
    modalBody.innerHTML = '';
    modalBody.appendChild(content);
  }
  
  modalOverlay.classList.remove('hidden');
}

export function hideModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.add('hidden');
}

export function renderClues(clues, container) {
  if (!container) return;
  
  container.innerHTML = '';
  
  if (!clues || clues.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No clues available';
    li.style.fontStyle = 'italic';
    container.appendChild(li);
    return;
  }
  
  for (const clue of clues) {
    const li = document.createElement('li');
    li.textContent = clue.text;
    li.dataset.clueId = clue.id;
    container.appendChild(li);
  }
}

export function showPuzzleList(puzzles, onSelect, onCreate, onImport) {
  const content = document.createElement('div');
  
  const title = document.createElement('h2');
  title.textContent = 'Select a Puzzle';
  title.style.marginBottom = '1rem';
  content.appendChild(title);
  
  const actions = document.createElement('div');
  actions.className = 'puzzle-actions';
  
  const createBtn = document.createElement('button');
  createBtn.className = 'btn btn-primary';
  createBtn.textContent = 'Create New Puzzle';
  createBtn.addEventListener('click', () => {
    hideModal();
    if (onCreate) onCreate();
  });
  actions.appendChild(createBtn);
  
  const importBtn = document.createElement('button');
  importBtn.className = 'btn btn-secondary';
  importBtn.textContent = 'Import from File';
  importBtn.addEventListener('click', () => {
    hideModal();
    if (onImport) onImport();
  });
  actions.appendChild(importBtn);
  
  content.appendChild(actions);
  
  if (puzzles.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No puzzles available. Create or import a puzzle to get started.';
    empty.style.marginTop = '1rem';
    content.appendChild(empty);
  } else {
    const listTitle = document.createElement('h3');
    listTitle.textContent = 'Existing Puzzles';
    listTitle.style.marginTop = '1.5rem';
    listTitle.style.marginBottom = '0.5rem';
    content.appendChild(listTitle);
    
    const list = document.createElement('ul');
    list.className = 'puzzle-list';
    
    for (const puzzle of puzzles) {
      const item = document.createElement('li');
      item.className = 'puzzle-list-item';
      item.dataset.puzzleId = puzzle.id;
      
      const info = document.createElement('div');
      
      const name = document.createElement('div');
      name.className = 'puzzle-name';
      name.textContent = puzzle.title;
      info.appendChild(name);
      
      const meta = document.createElement('div');
      meta.className = 'puzzle-meta';
      meta.textContent = `${puzzle.categoryCount} categories, ${puzzle.itemCount} items each`;
      info.appendChild(meta);
      
      item.appendChild(info);
      
      item.addEventListener('click', () => {
        onSelect(puzzle.id);
        hideModal();
      });
      
      list.appendChild(item);
    }
    
    content.appendChild(list);
  }
  
  showModal(content);
}

export function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  
  const container = document.querySelector('main');
  if (container) {
    container.insertBefore(alert, container.firstChild);
    
    setTimeout(() => {
      alert.remove();
    }, 5000);
  }
}

export function showCreatePuzzleForm(onSubmit) {
  const content = document.createElement('div');
  content.className = 'create-puzzle-form';
  
  const title = document.createElement('h2');
  title.textContent = 'Create New Puzzle';
  content.appendChild(title);
  
  const form = document.createElement('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const puzzle = buildPuzzleFromForm(formData);
    if (puzzle) {
      hideModal();
      onSubmit(puzzle);
    }
  });
  
  form.innerHTML = `
    <div class="form-group">
      <label for="puzzle-id">Puzzle ID (no spaces)</label>
      <input type="text" id="puzzle-id" name="id" required pattern="[a-zA-Z0-9_-]+" placeholder="my-puzzle">
    </div>
    <div class="form-group">
      <label for="puzzle-title">Puzzle Title</label>
      <input type="text" id="puzzle-title-input" name="title" required placeholder="My Logic Puzzle">
    </div>
    <div class="form-group">
      <label for="num-categories">Number of Categories</label>
      <select id="num-categories" name="numCategories">
        <option value="2">2</option>
        <option value="3" selected>3</option>
        <option value="4">4</option>
        <option value="5">5</option>
      </select>
    </div>
    <div class="form-group">
      <label for="num-items">Items per Category</label>
      <select id="num-items" name="numItems">
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5" selected>5</option>
        <option value="6">6</option>
      </select>
    </div>
    <div id="categories-container"></div>
    <div class="form-actions">
      <button type="button" class="btn btn-secondary" id="cancel-create">Cancel</button>
      <button type="submit" class="btn btn-primary">Create Puzzle</button>
    </div>
  `;
  
  content.appendChild(form);
  
  const numCategoriesSelect = form.querySelector('#num-categories');
  const numItemsSelect = form.querySelector('#num-items');
  const categoriesContainer = form.querySelector('#categories-container');
  
  function updateCategoryFields() {
    const numCategories = parseInt(numCategoriesSelect.value);
    const numItems = parseInt(numItemsSelect.value);
    categoriesContainer.innerHTML = '';
    
    for (let i = 0; i < numCategories; i++) {
      const categoryDiv = document.createElement('div');
      categoryDiv.className = 'category-input';
      categoryDiv.innerHTML = `
        <h4>Category ${i + 1}</h4>
        <div class="form-group">
          <label>Category Name</label>
          <input type="text" name="category-${i}-name" required placeholder="e.g., Person, Color, House">
        </div>
        <div class="form-group">
          <label>Items (comma-separated)</label>
          <input type="text" name="category-${i}-items" required placeholder="e.g., Alice, Bob, Carol, David, Eve">
          <small>Enter exactly ${numItems} items separated by commas</small>
        </div>
      `;
      categoriesContainer.appendChild(categoryDiv);
    }
  }
  
  numCategoriesSelect.addEventListener('change', updateCategoryFields);
  numItemsSelect.addEventListener('change', updateCategoryFields);
  updateCategoryFields();
  
  showModal(content);
  
  form.querySelector('#cancel-create').addEventListener('click', hideModal);
}

function buildPuzzleFromForm(formData) {
  const id = formData.get('id');
  const title = formData.get('title');
  const numCategories = parseInt(formData.get('numCategories'));
  const numItems = parseInt(formData.get('numItems'));
  
  const categories = [];
  for (let i = 0; i < numCategories; i++) {
    const name = formData.get(`category-${i}-name`);
    const itemsStr = formData.get(`category-${i}-items`);
    const items = itemsStr.split(',').map(s => s.trim()).filter(s => s);
    
    if (items.length !== numItems) {
      showAlert(`Category "${name}" must have exactly ${numItems} items`, 'error');
      return null;
    }
    
    categories.push({
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      items: items.map(itemName => ({
        id: itemName.toLowerCase().replace(/\s+/g, '-'),
        name: itemName,
      })),
    });
  }
  
  return { id, title, categories, clues: [] };
}

export function showImportPuzzleForm(onImport) {
  const content = document.createElement('div');
  content.className = 'import-puzzle-form';
  
  const title = document.createElement('h2');
  title.textContent = 'Import Puzzle';
  content.appendChild(title);
  
  const instructions = document.createElement('p');
  instructions.textContent = 'Select a JSON file containing a puzzle definition, or paste the JSON directly.';
  content.appendChild(instructions);
  
  const form = document.createElement('form');
  form.innerHTML = `
    <div class="form-group">
      <label for="import-file">Select File</label>
      <input type="file" id="import-file" accept=".json">
    </div>
    <div class="form-group">
      <label for="import-json">Or Paste JSON</label>
      <textarea id="import-json" rows="10" placeholder='{"id": "my-puzzle", "title": "My Puzzle", ...}'></textarea>
    </div>
    <div class="form-actions">
      <button type="button" class="btn btn-secondary" id="cancel-import">Cancel</button>
      <button type="submit" class="btn btn-primary">Import</button>
    </div>
  `;
  
  content.appendChild(form);
  
  const fileInput = form.querySelector('#import-file');
  const jsonTextarea = form.querySelector('#import-json');
  
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const text = await file.text();
        jsonTextarea.value = text;
      } catch (err) {
        showAlert('Failed to read file', 'error');
      }
    }
  });
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const jsonStr = jsonTextarea.value.trim();
    if (!jsonStr) {
      showAlert('Please select a file or paste JSON', 'error');
      return;
    }
    
    try {
      const puzzle = JSON.parse(jsonStr);
      hideModal();
      onImport(puzzle);
    } catch (err) {
      showAlert('Invalid JSON format', 'error');
    }
  });
  
  showModal(content);
  
  form.querySelector('#cancel-import').addEventListener('click', hideModal);
}
