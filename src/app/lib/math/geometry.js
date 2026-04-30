export const calculateRotationAngle = (currentNode, nextNode) => {
  const dy = nextNode.row - currentNode.row;
  const dx = nextNode.col - currentNode.col;
  let theta = Math.atan2(dy, dx); 
  let angle = theta * (180 / Math.PI); 
  return angle + 90; 
};