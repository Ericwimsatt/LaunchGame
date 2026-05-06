import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Doc } from "@/convex/_generated/dataModel";

type SessionUser = Pick<Doc<"users">, "_id" | "username" | "balanceCents">;

const SESSION_STORAGE_KEY = "session_user_v1";

function parseSessionUser(raw: string | null): SessionUser | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof parsed._id === "string" &&
      typeof parsed.username === "string" &&
      typeof parsed.balanceCents === "number"
    ) {
      return parsed as SessionUser;
    }
  } catch {
    return null;
  }

  return null;
}

type SessionContextValue = {
  isHydrated: boolean;
  user: SessionUser | null;
  setUser: (nextUser: SessionUser | null) => void;
};

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (isMounted) {
          setUser(parseSessionUser(storedValue));
        }
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    };

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (user) {
      void AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      return;
    }

    void AsyncStorage.removeItem(SESSION_STORAGE_KEY);
  }, [isHydrated, user]);

  const value = useMemo(
    () => ({
      isHydrated,
      user,
      setUser,
    }),
    [isHydrated, user],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside SessionProvider.");
  }

  return context;
}
