import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import * as localDb from '@/shared/localDb';
import {createId} from '@/shared/id';
import {Session} from '@/shared/types';

type SessionContextValue = {
  sessions: Session[];
  activeSession: Session | null;
  startSession: (name?: string, locationName?: string) => Promise<Session>;
  addFindToActiveSession: (
    findId: string,
    sessionIdOverride?: string,
  ) => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | undefined>(
  undefined,
);

export function SessionProvider({children}: {children: ReactNode}) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSession] = useState<Session | null>(null);

  useEffect(() => {
    const unsubscribe = localDb.subscribeToSessions(
      newSessions => {
        setSessions(newSessions);
        const active =
          newSessions.find(session => session.status === 'active') ?? null;
        setActiveSession(active);
      },
      error => {
        console.error('Failed to subscribe to sessions', error);
      },
    );

    return () => unsubscribe();
  }, []);

  const startSession = useCallback(
    async (name?: string, locationName?: string) => {
      const now = Date.now();

      let fallbackName = `Beach Session ${new Date(now).toLocaleDateString()}`;
      if (!name) {
        const hour = new Date(now).getHours();
        const dateStr = new Date(now).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        });

        if (hour < 12) fallbackName = `Morning Walk (${dateStr})`;
        else if (hour < 17) fallbackName = `Afternoon Walk (${dateStr})`;
        else fallbackName = `Evening Walk (${dateStr})`;
      }

      const sessionName = name?.trim() || fallbackName;
      const newSession: Session = {
        id: createId('session'),
        name: sessionName,
        startTime: now,
        status: 'active',
        locationName: locationName?.trim() || undefined,
        finds: [],
      };

      await localDb.addSession(newSession);
      // No need to manually set state, the listener will do it.
      return newSession;
    },
    [],
  );

  const addFindToActiveSession = useCallback(
    async (findId: string, sessionIdOverride?: string) => {
      const sessionId = sessionIdOverride ?? activeSession?.id;
      if (!sessionId) return;
      await localDb.addFindToSession(sessionId, findId);
      // No need to manually set state, the listener will do it.
    },
    [activeSession],
  );

  const value = useMemo(
    () => ({
      sessions,
      activeSession,
      startSession,
      addFindToActiveSession,
    }),
    [
      sessions,
      activeSession,
      startSession,
      addFindToActiveSession,
    ],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('SessionContext missing');
  }
  return ctx;
}
