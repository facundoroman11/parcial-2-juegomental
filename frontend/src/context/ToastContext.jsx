import React from "react";
import { createContext, useCallback, useState } from "react";
import Toast from "../components/Toast/Toast.jsx";
export const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [message, setMessage] = useState("");
  const showToast = useCallback((text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3200);
  }, []);
  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <Toast message={message} />
    </ToastContext.Provider>
  );
}
