import { createSlice } from '@reduxjs/toolkit';

const boardsSlice = createSlice({
  name: 'boards',
  initialState: {
    list: [],
  },
  reducers: {
    addBoard: (state, action) => {
      state.list.push(action.payload);
    },
    deleteBoard: (state, action) => {
      state.list = state.list.filter(b => b.id !== action.payload);
    },
  },
});

export const { addBoard, deleteBoard } = boardsSlice.actions;
export default boardsSlice.reducer;
