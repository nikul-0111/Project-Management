import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectProject, addProject, updateProject, deleteProject } from '../store/slices/projectsSlice';

export const useProjects = () => {
  const dispatch = useDispatch();
  const projects = useSelector((state) => state.projects.list);
  const currentProjectId = useSelector((state) => state.projects.currentProjectId);

  const currentProject = projects.find((p) => p.id === currentProjectId) || null;

  const handleSelectProject = useCallback((id) => dispatch(selectProject(id)), [dispatch]);

  const handleCreateProject = useCallback((projectData) => {
    const newProject = { ...projectData, id: Date.now().toString() };
    dispatch(addProject(newProject));
    return newProject;
  }, [dispatch]);

  const handleUpdateProject = useCallback((project) => dispatch(updateProject(project)), [dispatch]);
  const handleDeleteProject = useCallback((id) => dispatch(deleteProject(id)), [dispatch]);

  return {
    projects,
    currentProject,
    selectProject: handleSelectProject,
    createProject: handleCreateProject,
    updateProject: handleUpdateProject,
    deleteProject: handleDeleteProject,
  };
};
export default useProjects;
