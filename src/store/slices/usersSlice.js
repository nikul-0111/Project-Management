import { createSlice } from '@reduxjs/toolkit';

const usersSlice = createSlice({
  name: 'users',
  initialState: {
    list: [
      { id: '1', name: 'Harsh Patel', role: 'Admin', email: 'harsh@example.com' },
      { id: '2', name: 'John Doe', role: 'User', email: 'john@example.com' },
    ],
  },
  reducers: {
    inviteUser: (state, action) => {
      state.list.push(action.payload);
    },
    changeRole: (state, action) => {
      const user = state.list.find(u => u.id === action.payload.id);
      if (user) {
        user.role = action.payload.role;
      }
    },
    removeUser: (state, action) => {
      state.list = state.list.filter(u => u.id !== action.payload);
    },
  },
});

export const { inviteUser, changeRole, removeUser } = usersSlice.actions;
export default usersSlice.reducer;
