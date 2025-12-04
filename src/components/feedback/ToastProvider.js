import React, { createContext, useContext } from 'react';

const ToastContext = createContext({ showToast: (msg, type) => {} });

export const ToastProvider = ({ children }) => {
  const showToast = (msg, type = 'info') => {
    // minimal fallback toast: log to console; native UI may be added later
    // eslint-disable-next-line no-console
    console.log(`[Toast ${type}]`, msg);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  return useContext(ToastContext);
};
