import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import {AppState} from 'react-native';
import * as Network from 'expo-network';
import {identifyFind, RangerError, RangerOfflineError} from '@/ai/ranger';
import * as localDb from '@/shared/localDb';
import {FindRecord} from '@/shared/types';
import {logger} from '@/shared/LogService';

/**
 * Self-healing identification queue. One find at a time, so a big backlog
 * can't flood the phone or trip the Worker's rate limit.
 *
 * - New finds land as `draft` and are picked up automatically, newest first.
 * - No signal / Worker hiccup: the find goes back to `draft` with an aiError
 *   note, and is retried when the app comes to the foreground, the network
 *   comes back, or every few minutes while open.
 * - A real error (bad photo, rejected request) marks `ai_analysis_failed`;
 *   `retry(id)` puts it back in line, at the front.
 */

const RETRY_EVERY_MS = 3 * 60 * 1000;
const GIVE_UP_MS = 150_000; // whole attempt, including reading the photo

type QueueApi = {retry: (findId: string) => Promise<void>};

const IdentifyQueueContext = createContext<QueueApi | undefined>(undefined);

const needsAl = (f: FindRecord) =>
  !f.card && (f.status === 'draft' || f.status === 'pending_ai_analysis');

const withTimeout = <T,>(work: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new RangerOfflineError('Ranger Al took too long. Will try again soon.')),
      GIVE_UP_MS,
    );
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
};

/** Returns false when Al could not be reached (worth pausing the backlog). */
async function identify(find: FindRecord): Promise<boolean> {
  const findId = find.id;
  try {
    await localDb.updateFind(findId, {status: 'pending_ai_analysis'});
    const {card, model} = await withTimeout(identifyFind(find));
    await localDb.updateFind(findId, {
      card,
      cardModel: model,
      label: find.label || card.name,
      category: card.kind,
      aiError: null,
      status: 'cataloged',
    });
    logger.add('ai', 'Ranger Al identified a find', {findId, name: card.name});
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const offline = error instanceof RangerOfflineError;
    // Offline is expected on the beach: log quietly (console.error would
    // pop a red error box in dev builds). Real failures stay errors.
    if (offline) {
      logger.add('ai', 'Al not reachable; will retry later', {findId, msg});
    } else {
      logger.error(`IdentifyQueue: failed ${findId}`, {msg});
    }
    const friendly = offline || error instanceof RangerError;
    await localDb
      .updateFind(findId, {
        status: offline ? 'draft' : 'ai_analysis_failed',
        aiError: friendly ? msg : 'Ranger Al could not open this photo.',
      })
      .catch(() => undefined);
    return !offline;
  }
}

export const IdentifyQueueProvider = ({children}: {children: ReactNode}) => {
  const queued = useRef(new Set<string>());
  const attempts = useRef(new Map<string, number>());
  const running = useRef(false);

  const drain = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    const tries = (f: FindRecord) => attempts.current.get(f.id) ?? 0;
    try {
      while (queued.current.size > 0) {
        const ids = [...queued.current];
        const finds = await localDb.getAllFinds(); // newest first
        // Fewest tries first, so one stubborn photo can't hold up the rest.
        const [next] = finds
          .filter(f => ids.includes(f.id) && needsAl(f))
          .sort((x, y) => tries(x) - tries(y));
        if (!next) {
          ids.forEach(id => queued.current.delete(id));
          continue;
        }
        queued.current.delete(next.id);
        attempts.current.set(next.id, Math.max(0, tries(next)) + 1);
        const reached = await identify(next);
        // Al is unreachable: leave the already-deferred ones for the next sweep.
        if (!reached) {
          finds.filter(f => f.aiError).forEach(f => queued.current.delete(f.id));
        }
      }
    } catch (error) {
      logger.error('IdentifyQueue: stopped early', {error});
    } finally {
      running.current = false;
    }
  }, []);

  const enqueue = useCallback(
    (finds: FindRecord[]) => {
      finds.forEach(f => queued.current.add(f.id));
      drain();
    },
    [drain],
  );

  // Retry everything that still needs Al: deferred drafts and anything left
  // "pending" because the app was closed mid-request.
  const sweep = useCallback(async () => {
    const finds = await localDb.getAllFinds().catch(() => []);
    enqueue(finds.filter(needsAl));
  }, [enqueue]);

  const retry = useCallback(async (findId: string) => {
    attempts.current.set(findId, -1); // he asked for this one: front of the line
    await localDb.updateFind(findId, {status: 'draft', aiError: null});
  }, []);

  useEffect(() => {
    sweep();

    // Fresh drafts (no aiError yet) start right away. Deferred ones wait for
    // a sweep, so an offline failure can't loop on its own write.
    const unsubscribe = localDb.subscribeToFinds(
      finds => enqueue(finds.filter(f => f.status === 'draft' && !f.card && !f.aiError)),
      error => logger.error('IdentifyQueue: subscription failed', {error}),
    );

    const appState = AppState.addEventListener('change', s => {
      if (s === 'active') sweep();
    });
    const network = Network.addNetworkStateListener(({isInternetReachable}) => {
      if (isInternetReachable) sweep();
    });
    const timer = setInterval(sweep, RETRY_EVERY_MS);

    return () => {
      unsubscribe();
      appState.remove();
      network.remove();
      clearInterval(timer);
    };
  }, [enqueue, sweep]);

  return (
    <IdentifyQueueContext.Provider value={{retry}}>
      {children}
    </IdentifyQueueContext.Provider>
  );
};

export const useIdentifyQueue = () => {
  const context = useContext(IdentifyQueueContext);
  if (!context) {
    throw new Error('useIdentifyQueue must be used within an IdentifyQueueProvider');
  }
  return context;
};

export default useIdentifyQueue;
