import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import './Toast.css';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newToast = { id, message, type };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur || 5000),
    warning: (msg, dur) => addToast(msg, 'warning', dur),
    info: (msg, dur) => addToast(msg, 'info', dur)
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <aside className="toast-portal-container" aria-live="assertive">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`toast-banner toast-${item.type} animate-modal-pop`}
            role="alert"
          >
            <div className="toast-icon">
              {item.type === 'success' && <CheckCircle2 size={20} />}
              {item.type === 'error' && <AlertCircle size={20} />}
              {item.type === 'warning' && <AlertTriangle size={20} />}
              {item.type === 'info' && <Info size={20} />}
            </div>
            <p className="toast-message">{item.message}</p>
            <button
              onClick={() => removeToast(item.id)}
              className="toast-close"
              aria-label="Dismiss Notification"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </aside>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastProvider;
