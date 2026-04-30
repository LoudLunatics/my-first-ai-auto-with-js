'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { createInitialGrid, generateCircuit } from './lib/utils';
import { astar, getNodesInShortestPathOrder } from './lib/algorithms/astar';
import { calculateRotationAngle } from './lib/math/geometry';

const CELL_SIZE = 26; 
const COLS = 30;
const ROWS = 15;

export default function Home() {
  const [grid, setGrid] = useState(() => createInitialGrid());
  const [isAnimating, setIsAnimating] = useState(false);
  const [carState, setCarState] = useState({ row: 7, col: 3, rotation: 90 });
  
  const canvasRef = useRef(null);

  const drawCanvas = (currentGrid) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#166534';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = CELL_SIZE; 
    ctx.lineCap = 'round';  
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3a3a3a'; 
    ctx.fillStyle = '#3a3a3a';

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const node = currentGrid[r][c];
        if (!node.isWall) {
          const centerX = c * CELL_SIZE + CELL_SIZE / 2;
          const centerY = r * CELL_SIZE + CELL_SIZE / 2;

          ctx.beginPath();
          ctx.arc(centerX, centerY, CELL_SIZE / 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          
          if (c < COLS - 1 && !currentGrid[r][c + 1].isWall) {
            ctx.lineTo((c + 1) * CELL_SIZE + CELL_SIZE / 2, centerY);
          }
          if (r < ROWS - 1 && !currentGrid[r + 1][c].isWall) {
            ctx.lineTo(centerX, (r + 1) * CELL_SIZE + CELL_SIZE / 2);
          }
          ctx.stroke();
        }
      }
    }

    const drawPoint = (row, col, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(col * CELL_SIZE + CELL_SIZE / 2, row * CELL_SIZE + CELL_SIZE / 2, 10, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPoint(7, 3, '#f9d71c'); 
    drawPoint(7, 26, '#ffffff'); 
  };

  useEffect(() => {
    drawCanvas(grid);
  }, [grid]);

  const handleGenerateCircuit = () => {
    const newGrid = generateCircuit(createInitialGrid());
    setGrid(newGrid);
    setCarState({ row: 7, col: 3, rotation: 90 });
  };

  const animateNode = (node, color, size) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(node.col * CELL_SIZE + CELL_SIZE / 2, node.row * CELL_SIZE + CELL_SIZE / 2, size, 0, Math.PI * 2);
    ctx.fill();
  };

  const startNavigation = async () => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    drawCanvas(grid); 
    setCarState({ row: 7, col: 3, rotation: 90 });

    const currentGrid = [...grid];
    const startNode = currentGrid[7][3];
    const finishNode = currentGrid[7][26];

    const visitedNodesInOrder = astar(currentGrid, startNode, finishNode);
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);

    for (let i = 0; i < visitedNodesInOrder.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 5));
      const node = visitedNodesInOrder[i];
      if (!node.isStart && !node.isFinish && !node.isWall) {
        animateNode(node, 'rgba(56, 189, 248, 0.4)', 6);
      }
    }

    if (nodesInShortestPathOrder.length > 1) {
      for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 20));
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isFinish) {
          animateNode(node, '#fde047', 4);
        }
      }

      await new Promise(resolve => setTimeout(resolve, 500));

      let currentRotation = 90;
      
      for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
        const node = nodesInShortestPathOrder[i];
        const nextNode = nodesInShortestPathOrder[i + 1];

        await new Promise(resolve => setTimeout(resolve, 150));

        if (nextNode) {
          currentRotation = calculateRotationAngle(node, nextNode);
        }

        setCarState({ row: node.row, col: node.col, rotation: currentRotation });
      }
    }

    setIsAnimating(false);
  };

  return (
    <main className="main-container">
      
      {/* Wrapper kanvas */}
      <div className="canvas-wrapper" style={{ width: COLS * CELL_SIZE, height: ROWS * CELL_SIZE }}>
        
        {/* Lapis 1: Kanvas tempat aspal digambar */}
        <canvas 
          ref={canvasRef} 
          width={COLS * CELL_SIZE} 
          height={ROWS * CELL_SIZE} 
          className="absolute top-0 left-0"
        />

        {/* Lapis 2: Mobil (Framer Motion) Tanpa Gambar Eksternal */}
        <motion.div
          className="absolute z-10 flex items-center justify-center pointer-events-none"
          initial={false}
          animate={{
            x: carState.col * CELL_SIZE, 
            y: carState.row * CELL_SIZE,
            rotate: carState.rotation
          }}
          transition={{ type: "tween", ease: "linear", duration: 0.15 }}
          style={{ width: CELL_SIZE, height: CELL_SIZE }}
        >
          {/* Bentuk Mobil CSS Murni */}
          <div style={{
            width: '60%',
            height: '80%',
            backgroundColor: '#ef4444', 
            borderRadius: '4px',
            borderTop: '6px solid #fde047', 
            boxShadow: '0 4px 8px rgba(0,0,0,0.5)'
          }}></div>
        </motion.div>
      </div>

      <div className="btn-group">
        <button onClick={handleGenerateCircuit} disabled={isAnimating} className="btn-secondary">
          Generate Sirkuit
        </button>
        <button onClick={startNavigation} disabled={isAnimating} className="btn-primary">
          Mulai Auto Pilot AI
        </button>
      </div>
    </main>
  );
}