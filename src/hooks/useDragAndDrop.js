import { useCallback } from 'react';

export const useDragAndDrop = (onItemDropped) => {
  const handleDragStart = useCallback((e, itemId) => {
    // Force ID to a string representation for dataTransfer
    e.dataTransfer.setData('text/plain', String(itemId));
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault(); // Crucial: Allows elements to be dropped
  }, []);

  const handleDrop = useCallback((e, targetId) => {
    e.preventDefault();
    const rawItemId = e.dataTransfer.getData('text/plain');
    
    if (rawItemId) {
      // Auto-detect if IDs should be numbers or strings to prevent Redux update mismatches
      const processedItemId = !isNaN(rawItemId) ? Number(rawItemId) : rawItemId;
      const processedTargetId = !isNaN(targetId) ? Number(targetId) : targetId;
      
      onItemDropped(processedItemId, processedTargetId);
    }
  }, [onItemDropped]);

  return {
    handleDragStart,
    handleDragOver,
    handleDrop,
  };
};

export default useDragAndDrop;