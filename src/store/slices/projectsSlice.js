import { createSlice } from '@reduxjs/toolkit';

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    list: [],
    currentProjectId: null,
  },
  reducers: {
    setProjects: (state, action) => {
      state.list = action.payload;
    },
    selectProject: (state, action) => {
      state.currentProjectId = action.payload;
    },
    addProject: (state, action) => {
      state.list.push(action.payload);
    },
    updateProject: (state, action) => {
      const index = state.list.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.list[index] = action.payload;
      }
    },
    deleteProject: (state, action) => {
      state.list = state.list.filter(p => p.id !== action.payload);
      if (state.currentProjectId === action.payload) {
        state.currentProjectId = null;
      }
    },
  },
});

export const { setProjects, selectProject, addProject, updateProject, deleteProject } = projectsSlice.actions;
export default projectsSlice.reducer;
