import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { inviteUser, changeRole, removeUser } from '../store/slices/usersSlice';

export const useUsers = () => {
  const dispatch = useDispatch();
  
  // Clean fallback array to prevent errors if the state structure hasn't loaded yet
  const users = useSelector((state) => state.users.list || state.users || []);

  const handleInviteUser = useCallback((userData) => {
    const newUser = { 
      ...userData, 
      id: Date.now().toString() 
    };
    dispatch(inviteUser(newUser));
  }, [dispatch]);

  const handleChangeRole = useCallback((id, role) => {
    dispatch(changeRole({ id, role }));
  }, [dispatch]);

  const handleRemoveUser = useCallback((id) => {
    dispatch(removeUser(id));
  }, [dispatch]);

  return {
    users,
    inviteUser: handleInviteUser,
    changeRole: handleChangeRole,
    removeUser: handleRemoveUser,
  };
};

export default useUsers;