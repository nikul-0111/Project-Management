import { useState, useEffect } from 'react';

// Pre-configured mock users for instant testing
const MOCK_USERS = [
  { id: '1', username: 'admin', password: 'admin', role: 'Admin', name: 'Admin Account' },
  { id: '2', username: 'user', password: 'user', role: 'User', name: 'Standard User' }
];

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  // Check for an existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('workspace_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem('workspace_user');
      }
    }
  }, []);

  /**
   * Log in an existing user or automatically register a new account
   * with the dynamically chosen Workspace Role if it doesn't exist yet.
   */
  const login = async ({ username, password, role }) => {
    setError(null);

    // Simulate network delay
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 1. Look for a pre-existing custom user pool in localStorage, or fall back to default mock users
        const systemUsers = JSON.parse(localStorage.getItem('registered_users')) || MOCK_USERS;

        // 2. Check if user already exists
        const existingUser = systemUsers.find(
          (u) => u.username.toLowerCase() === username.toLowerCase()
        );

        if (existingUser) {
          // If they exist, validate password
          if (existingUser.password === password) {
            const sessionData = {
              id: existingUser.id,
              username: existingUser.username,
              role: existingUser.role,
              name: existingUser.name
            };
            setUser(sessionData);
            setIsAuthenticated(true);
            localStorage.setItem('workspace_user', JSON.stringify(sessionData));
            resolve(sessionData);
          } else {
            const errMessage = 'Invalid user credentials.';
            setError(errMessage);
            reject(new Error(errMessage));
          }
        } else {
          // 3. Dynamic Registration: If user doesn't exist, create them with the selected role!
          const newUser = {
            id: String(systemUsers.length + 1),
            username: username,
            password: password,
            role: role || 'User',
            name: username.charAt(0).toUpperCase() + username.slice(1)
          };

          const updatedUsersList = [...systemUsers, newUser];
          localStorage.setItem('registered_users', JSON.stringify(updatedUsersList));

          const sessionData = {
            id: newUser.id,
            username: newUser.username,
            role: newUser.role,
            name: newUser.name
          };

          setUser(sessionData);
          setIsAuthenticated(true);
          localStorage.setItem('workspace_user', JSON.stringify(sessionData));
          resolve(sessionData);
        }
      }, 600);
    });
  };

  // Log out and clear state/storage
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
    localStorage.removeItem('workspace_user');
  };

  // Derived helper status matching your layout logic
  const isAdmin = user?.role === 'Admin';

  return {
    user,
    isAuthenticated,
    isAdmin,
    error,
    login,
    logout
  };
}