const STATES = ['unknown', 'confirmed', 'eliminated'];

export class Grid {
  constructor(categories) {
    this.categories = categories;
    this.cells = new Map();
    this.subGrids = this.buildSubGrids();
  }

  buildSubGrids() {
    const subGrids = [];
    for (let i = 0; i < this.categories.length; i++) {
      for (let j = i + 1; j < this.categories.length; j++) {
        subGrids.push({
          category1: this.categories[i],
          category2: this.categories[j],
        });
      }
    }
    return subGrids;
  }

  getSubGrids() {
    return this.subGrids;
  }

  makeCellKey(category1, item1, category2, item2) {
    const sorted = [[category1, item1], [category2, item2]].sort((a, b) => {
      if (a[0] < b[0]) return -1;
      if (a[0] > b[0]) return 1;
      if (a[1] < b[1]) return -1;
      if (a[1] > b[1]) return 1;
      return 0;
    });
    return `${sorted[0][0]}:${sorted[0][1]}|${sorted[1][0]}:${sorted[1][1]}`;
  }

  getCell(category1, item1, category2, item2) {
    const key = this.makeCellKey(category1, item1, category2, item2);
    return this.cells.get(key) || 'unknown';
  }

  setCell(category1, item1, category2, item2, state) {
    const key = this.makeCellKey(category1, item1, category2, item2);
    if (state === 'unknown') {
      this.cells.delete(key);
    } else {
      this.cells.set(key, state);
    }
    return state;
  }

  cycleCell(category1, item1, category2, item2) {
    const currentState = this.getCell(category1, item1, category2, item2);
    const currentIndex = STATES.indexOf(currentState);
    const nextIndex = (currentIndex + 1) % STATES.length;
    const newState = STATES[nextIndex];
    this.setCell(category1, item1, category2, item2, newState);
    return newState;
  }

  getRowCells(category1, item1, category2) {
    const cat2 = this.categories.find(c => c.id === category2);
    if (!cat2) return [];
    
    return cat2.items.map(item => ({
      category1,
      item1,
      category2,
      item2: item.id,
      state: this.getCell(category1, item1, category2, item.id),
    }));
  }

  getColumnCells(category1, category2, item2) {
    const cat1 = this.categories.find(c => c.id === category1);
    if (!cat1) return [];
    
    return cat1.items.map(item => ({
      category1,
      item1: item.id,
      category2,
      item2,
      state: this.getCell(category1, item.id, category2, item2),
    }));
  }

  export() {
    const exported = {};
    for (const [key, value] of this.cells.entries()) {
      exported[key] = value;
    }
    return exported;
  }

  import(data) {
    this.cells.clear();
    for (const [key, value] of Object.entries(data)) {
      if (value !== 'unknown') {
        this.cells.set(key, value);
      }
    }
  }

  clone() {
    const cloned = new Grid(this.categories);
    cloned.import(this.export());
    return cloned;
  }
}
