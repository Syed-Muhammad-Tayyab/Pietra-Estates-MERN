import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastCtx = createContext(() => {});

export function ToastProvider({ children }) {
  const [t, setT] = useState({ msg: '', on: false, err: false });
  const timer = useRef();
  const toast = useCallback((msg, opts = {}) => {
    setT({ msg, on: true, err: !!opts.error });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setT((s) => ({ ...s, on: false })), opts.ms || 2400);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className={`toast${t.on ? ' on' : ''}${t.err ? ' err' : ''}`} role="status" aria-live="polite">{t.msg}</div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
