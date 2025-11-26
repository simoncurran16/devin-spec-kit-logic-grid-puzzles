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

export function showPuzzleList(puzzles, onSelect) {
  const content = document.createElement('div');
  
  const title = document.createElement('h2');
  title.textContent = 'Select a Puzzle';
  title.style.marginBottom = '1rem';
  content.appendChild(title);
  
  if (puzzles.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No puzzles available. Create or import a puzzle first.';
    content.appendChild(empty);
  } else {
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
