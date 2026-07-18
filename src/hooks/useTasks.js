import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  addTask as addTaskAction, 
  updateTask as updateTaskAction, 
  deleteTask as deleteTaskAction,
  moveTask as moveTaskAction // ✅ Fixed: Imported the correct action from your slice
} from '../store/slices/tasksSlice';

export const useTasks = (boardId) => {
  const dispatch = useDispatch();
  
  // Clean selector fallback to avoid mapping crashes if slice structural definition changes
  const allTasks = useSelector((state) => state.tasks.list || state.tasks || []);

  // Return all tasks globally so that the BoardColumn loops can map them cleanly
  const tasks = allTasks;

  const addTask = useCallback((taskData) => {
    const newTask = {
      id: Date.now().toString(), // Generates a String ID
      title: taskData.title,
      description: taskData.description || '',
      priority: taskData.priority || 'Medium',
      assigneeId: taskData.assigneeId, 
      dueDate: taskData.dueDate || '',
      boardId: taskData.boardId,       
      createdAt: new Date().toISOString()
    };
    
    dispatch(addTaskAction(newTask));
  }, [dispatch]);

  const updateTask = useCallback((updatedData) => {
    dispatch(updateTaskAction(updatedData));
  }, [dispatch]);

  const deleteTask = useCallback((taskId) => {
    dispatch(deleteTaskAction(taskId));
  }, [dispatch]);

  // ✅ Fixed: Destructured as an object to match App.jsx, and cast taskId to String 
  // to ensure strict evaluation (===) succeeds inside the Redux reducer lookup loop.
  const moveTask = useCallback(({ taskId, targetBoardId }) => {
    dispatch(moveTaskAction({ 
      taskId: String(taskId), 
      targetBoardId 
    }));
  }, [dispatch]);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    moveTask
  };
};

export default useTasks;