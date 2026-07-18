import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addBoard, deleteBoard } from '../store/slices/boardsSlice';

export const useBoards = (projectId) => {
  const dispatch = useDispatch();
  const allBoards = useSelector((state) => state.boards.list);

  // Filter boards belonging to the active project
  const boards = allBoards.filter((b) => b.projectId === projectId);

  const createBoard = useCallback((title) => {
    // REMOVED: Date.now().toString() which causes drift between users
    // FIXED: Generate a deterministic ID based on the project and the title text
    const cleanTitleId = title.toLowerCase().replace(/[^a-z0-9]/g, '');
    const boardId = `${projectId}-${cleanTitleId}`;

    const newBoard = { 
      id: boardId, 
      projectId, 
      title 
    };
    dispatch(addBoard(newBoard));
  }, [dispatch, projectId]);

  const removeBoard = useCallback((boardId) => {
    dispatch(deleteBoard(boardId));
  }, [dispatch]);

  return {
    boards,
    createBoard,
    deleteBoard: removeBoard,
  };
};

export default useBoards;