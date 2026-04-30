export const GRID_ROWS = 15;
export const GRID_COLS = 30;

export const createInitialGrid = () => {
  const grid = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < GRID_COLS; col++) {
      currentRow.push({
        row,
        col,
        isStart: row === 7 && col === 3,
        isFinish: row === 7 && col === 26,
        isWall: false,
        distance: Infinity,
        isVisited: false,
        previousNode: null,
      });
    }
    grid.push(currentRow);
  }
  return grid;
};

export const generateCircuit = (currentGrid) => {
  const newGrid = currentGrid.map(row => 
    row.map(node => ({ 
      ...node, 
      isWall: true, 
      distance: Infinity,
      isVisited: false,
      previousNode: null 
    }))
  );

  const stack = [];
  const startRow = 1;
  const startCol = 1;
  
  newGrid[startRow][startCol].isWall = false;
  stack.push({ r: startRow, c: startCol });

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = [];

    if (current.r - 2 > 0 && newGrid[current.r - 2][current.c].isWall) 
      neighbors.push({ r: current.r - 2, c: current.c, wallR: current.r - 1, wallC: current.c }); 
    if (current.r + 2 < GRID_ROWS - 1 && newGrid[current.r + 2][current.c].isWall) 
      neighbors.push({ r: current.r + 2, c: current.c, wallR: current.r + 1, wallC: current.c }); 
    if (current.c - 2 > 0 && newGrid[current.r][current.c - 2].isWall) 
      neighbors.push({ r: current.r, c: current.c - 2, wallR: current.r, wallC: current.c - 1 }); 
    if (current.c + 2 < GRID_COLS - 1 && newGrid[current.r][current.c + 2].isWall) 
      neighbors.push({ r: current.r, c: current.c + 2, wallR: current.r, wallC: current.c + 1 }); 

    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      newGrid[next.wallR][next.wallC].isWall = false; 
      newGrid[next.r][next.c].isWall = false; 
      stack.push(next);
    } else {
      stack.pop();
    }
  }

  for (let i = 0; i < 40; i++) {
    const r = Math.floor(Math.random() * (GRID_ROWS - 2)) + 1;
    const c = Math.floor(Math.random() * (GRID_COLS - 2)) + 1;
    newGrid[r][c].isWall = false;
  }

  const clearArea = (targetRow, targetCol) => {
    newGrid[targetRow][targetCol].isWall = false;
    newGrid[targetRow - 1][targetCol].isWall = false;
    newGrid[targetRow + 1][targetCol].isWall = false;
    newGrid[targetRow][targetCol - 1].isWall = false;
    newGrid[targetRow][targetCol + 1].isWall = false;
  };

  clearArea(7, 3);  
  clearArea(7, 26); 

  return newGrid;
};