import { useEffect, useState } from "react";

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
  duration?: number;
}

type ToastActionType = "ADD_TOAST" | "REMOVE_TOAST";

interface ToastAction {
  type: ToastActionType;
  toast?: Omit<Toast, "id">;
  id?: string;
}

let listeners: Array<(state: Toast[]) => void> = [];
let memoryState: Toast[] = [];

function dispatch(action: ToastAction) {
  if (action.type === "ADD_TOAST") {
    const id = Math.random().toString(36).substring(2, 9);
    const toast = { ...action.toast, id } as Toast;
    memoryState = [...memoryState, toast];

    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => {
        dispatch({ type: "REMOVE_TOAST", id });
      }, duration);
    }
  } else if (action.type === "REMOVE_TOAST") {
    memoryState = memoryState.filter((t) => t.id !== action.id);
  }

  listeners.forEach((listener) => listener(memoryState));
}

export function toast(toast: Omit<Toast, "id">) {
  dispatch({ type: "ADD_TOAST", toast });
}

export function useToast() {
  const [state, setState] = useState<Toast[]>(memoryState);

  useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  return {
    toasts: state,
    toast,
    dismiss: (id: string) => dispatch({ type: "REMOVE_TOAST", id }),
  };
}
