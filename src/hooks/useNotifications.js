import { useState, useCallback } from 'react';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);

    // Auto-remove notification after 3 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  }, []);

  const success = useCallback((msg) => addNotification(msg, 'success'), [addNotification]);
  const error = useCallback((msg) => addNotification(msg, 'error'), [addNotification]);
  const info = useCallback((msg) => addNotification(msg, 'info'), [addNotification]);

  return {
    notifications,
    success,
    error,
    info,
    removeNotification: useCallback((id) => setNotifications((prev) => prev.filter((n) => n.id !== id)), []),
  };
};
export default useNotifications;
