import { useState, useEffect } from 'react';

let toastInstance = null;

export const toast = {
  success: (message) => {
    if (toastInstance) {
      toastInstance.addToast('success', message);
    }
  },
  error: (message) => {
    if (toastInstance) {
      toastInstance.addToast('error', message);
    }
  },
  info: (message) => {
    if (toastInstance) {
      toastInstance.addToast('info', message);
    }
  }
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastInstance = {
      addToast: (type, message) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, type, message }]);
        
        setTimeout(() => {
          setToasts(prev => prev.filter(toast => toast.id !== id));
        }, 3000);
      }
    };

    return () => {
      toastInstance = null;
    };
  }, []);

  const getToastStyles = (type) => {
    const baseStyles = 'fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white font-medium transition-all duration-300 transform translate-x-0';
    
    switch (type) {
      case 'success':
        return `${baseStyles} bg-green-500`;
      case 'error':
        return `${baseStyles} bg-red-500`;
      case 'info':
        return `${baseStyles} bg-blue-500`;
      default:
        return `${baseStyles} bg-gray-500`;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <div key={toast.id} className={getToastStyles(toast.type)}>
          {toast.message}
        </div>
      ))}
    </div>
  );
};
