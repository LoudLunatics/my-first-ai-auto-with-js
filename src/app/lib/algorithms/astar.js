export function astar(grid, startNode, finishNode) {
  const visitedNodesInOrder = []; 

  startNode.distance = 0; 
  
  const unvisitedNodes = getAllNodes(grid);

  while (!!unvisitedNodes.length) {
    sortNodesByDistanceAndHeuristic(unvisitedNodes, finishNode);

    const closestNode = unvisitedNodes.shift();

    if (closestNode.isWall) continue;

    if (closestNode.distance === Infinity) return visitedNodesInOrder;

    closestNode.isVisited = true;
    visitedNodesInOrder.push(closestNode);

    if (closestNode === finishNode) return visitedNodesInOrder;

    updateUnvisitedNeighbors(closestNode, grid);
  }
}

// --------------------------------------------------------------------------
// FUNGSI-FUNGSI PEMBANTU (HELPER FUNCTIONS)
// --------------------------------------------------------------------------

// Fungsi mengurutkan antrean berdasarkan Rumus A* (f = g + h)
function sortNodesByDistanceAndHeuristic(unvisitedNodes, finishNode) {
  unvisitedNodes.sort((nodeA, nodeB) => {
    // g-cost adalah node.distance (jarak riil dari start)
    // h-cost adalah tebakan jarak ke target (manhattan distance)
    const fA = nodeA.distance + manhattanDistance(nodeA, finishNode);
    const fB = nodeB.distance + manhattanDistance(nodeB, finishNode);
    
    return fA - fB; // Sortir dari terkecil ke terbesar
  });
}

// Mengapa Manhattan Distance? 
// Karena mobil kita bergeraknya membelok siku (atas/bawah/kiri/kanan), bukan terbang melintang/diagonal.
// Rumusnya: mutlak(selisih X) + mutlak(selisih Y)
function manhattanDistance(nodeA, nodeB) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

// Mengecek tetangga dan memberikan informasi jarak kepada mereka
function updateUnvisitedNeighbors(node, grid) {
  const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of unvisitedNeighbors) {
    // Tambah 1 jarak karena pindah satu kotak
    if (node.distance + 1 < neighbor.distance) {
      neighbor.distance = node.distance + 1;
      // PENTING: Tinggalkan jejak! Agar nanti kita tahu mobil harus lewat mana.
      neighbor.previousNode = node; 
    }
  }
}

// Mengambil tetangga Atas, Bawah, Kiri, Kanan
function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);                     // Atas
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);       // Bawah
  if (col > 0) neighbors.push(grid[row][col - 1]);                     // Kiri
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);    // Kanan
  return neighbors.filter(neighbor => !neighbor.isVisited);
}

// Mengubah grid 2D menjadi array 1D
function getAllNodes(grid) {
  const nodes = [];
  for (const row of grid) {
    for (const node of row) {
      nodes.push(node);
    }
  }
  return nodes;
}

/**
 * FUNGSI MENGAMBIL RUTE TERBAIK
 * Setelah A* selesai (sampai target), kita tarik mundur (backtrack) dari target ke start 
 * menggunakan jejak 'previousNode' yang sudah kita tinggalkan tadi.
 */
export function getNodesInShortestPathOrder(finishNode) {
  const nodesInShortestPathOrder = [];
  let currentNode = finishNode;
  while (currentNode !== null && currentNode !== undefined) {
    // unshift digunakan agar dimasukkan dari depan (karena kita melacak dari tujuan mundur ke start)
    nodesInShortestPathOrder.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return nodesInShortestPathOrder;
}