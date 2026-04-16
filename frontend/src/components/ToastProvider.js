import React, { useState, useCallback, createContext, useContext } from 'react';
import { CheckCircle, WarningCircle, X, Info } from '@phosphor-icons/react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = ++toastIdCounter;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (message) => addToast(message, 'success'),
    error: (message) => addToast(message, 'error'),
    info: (message) => addToast(message, 'info'),
    warning: (message) => addToast(message, 'warning')
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2" data-testid="toast-container">
        {toasts.map(t => (
          <div
            key={t.id}
            data-testid={`toast-${t.type}`}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-sm border shadow-lg min-w-[300px] max-w-[420px]
              animate-slideInRight
              ${t.type === 'success' ? 'bg-[#0F0F11] border-[#32D74B] text-white' : ''}
              ${t.type === 'error' ? 'bg-[#0F0F11] border-[#FF3B30] text-white' : ''}
              ${t.type === 'info' ? 'bg-[#0F0F11] border-[#007AFF] text-white' : ''}
              ${t.type === 'warning' ? 'bg-[#0F0F11] border-[#FFD60A] text-white' : ''}
            `}
          >
            {t.type === 'success' && <CheckCircle size={20} weight="fill" className="text-[#32D74B] shrink-0" />}
            {t.type === 'error' && <WarningCircle size={20} weight="fill" className="text-[#FF3B30] shrink-0" />}
            {t.type === 'info' && <Info size={20} weight="fill" className="text-[#007AFF] shrink-0" />}
            {t.type === 'warning' && <WarningCircle size={20} weight="fill" className="text-[#FFD60A] shrink-0" />}
            <p className="text-sm flex-1">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              className="text-[#71717A] hover:text-white transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
