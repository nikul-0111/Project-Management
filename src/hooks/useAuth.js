import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginStart, loginSuccess, loginFailure, logout } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isAdmin, loading, error } = useSelector((state) => state.auth);

  const login = useCallback(async (credentials) => {
    dispatch(loginStart());
    try {
      // Mock login for frontend presentation
      if (credentials.username === 'admin' && credentials.password === 'admin') {
        const mockUser = { id: '1', username: 'admin', role: 'Admin', email: 'admin@example.com' };
        dispatch(loginSuccess(mockUser));
        return mockUser;
      } else if (credentials.username === 'user' && credentials.password === 'user') {
        const mockUser = { id: '2', username: 'user', role: 'User', email: 'user@example.com' };
        dispatch(loginSuccess(mockUser));
        return mockUser;
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (err) {
      dispatch(loginFailure(err.message || 'Authentication failed'));
      throw err;
    }
  }, [dispatch]);

  const performLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    isAdmin,
    loading,
    error,
    login,
    logout: performLogout,
  };
};
export default useAuth;
