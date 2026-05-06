import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { StyleSheet, Text, View } from "react-native";

type ToastType = "success" | "error" | "info";

type ToastMessage = {
  text: string;
  type: ToastType;
};

type ToastContextValue = {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
};

const TOAST_DURATION_MS = 2500;

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: PropsWithChildren) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const show = useCallback(
    (text: string, type: ToastType) => {
      clearTimer();
      setToast({ text, type });
      timeoutRef.current = setTimeout(() => {
        setToast(null);
      }, TOAST_DURATION_MS);
    },
    [clearTimer],
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const value: ToastContextValue = {
    showSuccess: (message) => show(message, "success"),
    showError: (message) => show(message, "error"),
    showInfo: (message) => show(message, "info"),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="none"
          style={[styles.toast, toast.type === "error" ? styles.error : styles.success]}>
          <Text style={styles.toastText}>{toast.text}</Text>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider.");
  }

  return context;
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    top: 64,
    left: 16,
    right: 16,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  success: {
    backgroundColor: "#f1fff4",
    borderColor: "#2c9a41",
  },
  error: {
    backgroundColor: "#fff1f1",
    borderColor: "#cc3d3d",
  },
  toastText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
