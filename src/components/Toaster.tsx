import { useEffect, useState } from "react";
import { CheckCircleIcon } from "@phosphor-icons/react";
import { TOAST_EVENT, type ToastDetail } from "../lib/toast";

interface Toast {
  id: number;
  message: string;
  leaving: boolean;
}

const VISIBLE_MS = 3200;
const LEAVE_MS = 180;
const MAX_TOASTS = 3;

/** Stacks short confirmations at the bottom of the window and clears them. */
export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let nextId = 1;
    const timers: number[] = [];

    const onToast = (event: Event) => {
      const { message } = (event as CustomEvent<ToastDetail>).detail;
      const id = nextId++;
      setToasts((current) => [...current, { id, message, leaving: false }].slice(-MAX_TOASTS));
      timers.push(
        window.setTimeout(() => {
          setToasts((current) => current.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
        }, VISIBLE_MS),
        window.setTimeout(() => {
          setToasts((current) => current.filter((t) => t.id !== id));
        }, VISIBLE_MS + LEAVE_MS),
      );
    };

    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast${toast.leaving ? " toast--leaving" : ""}`}>
          <CheckCircleIcon size={18} weight="fill" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
