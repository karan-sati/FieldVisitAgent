import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {getLocalDateKey} from '../constants';
import {loadVisits, saveVisits} from '../services/visitStorage';
import {syncVisit} from '../services/syncService';

const VisitsContext = createContext(null);

export function VisitsProvider({children}) {
  const [visits, setVisits] = useState([]);
  const [isReady, setIsReady] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [connectionVersion, setConnectionVersion] = useState(0);
  const visitsRef = useRef([]);
  const onlineRef = useRef(false);
  const inFlightRef = useRef(new Set());
  const writesRef = useRef(Promise.resolve());
  const hydrationResolveRef = useRef(null);
  const hydrationPromiseRef = useRef(null);
  if (!hydrationPromiseRef.current) {
    hydrationPromiseRef.current = new Promise(resolve => {
      hydrationResolveRef.current = resolve;
    });
  }

  const commit = useCallback(nextVisits => {
    visitsRef.current = nextVisits;
    setVisits(nextVisits);
    // Serialize writes to keep older async writes from overwriting newer state.
    writesRef.current = writesRef.current
      .catch(() => {})
      .then(() => saveVisits(nextVisits));
    return writesRef.current;
  }, []);

  const syncOne = useCallback(async id => {
    if (!onlineRef.current || inFlightRef.current.has(id)) return;
    const current = visitsRef.current.find(visit => visit.id === id);
    if (!current || current.status === 'synced') return;

    inFlightRef.current.add(id);
    try {
      // Persist the queued state before making the network request.
      await commit(
        visitsRef.current.map(visit =>
          visit.id === id ? {...visit, status: 'pending', error: undefined} : visit,
        ),
      );
      await syncVisit(current);
      await commit(
        visitsRef.current.map(visit =>
          visit.id === id
            ? {...visit, status: 'synced', syncedAt: new Date().toISOString(), error: undefined}
            : visit,
        ),
      );
    } catch (error) {
      try {
        await commit(
          visitsRef.current.map(visit =>
            visit.id === id
              ? {...visit, status: 'failed', error: error?.message || 'Sync failed'}
              : visit,
          ),
        );
      } catch {
        // The next successful storage write will persist the current in-memory state.
      }
    } finally {
      inFlightRef.current.delete(id);
    }
  }, [commit]);

  useEffect(() => {
    let mounted = true;
    loadVisits()
      .then(saved => {
        if (!mounted) return;
        visitsRef.current = saved;
        setVisits(saved);
        setIsReady(true);
        hydrationResolveRef.current(saved);
      })
      .catch(() => {
        if (mounted) {
          setIsReady(true);
          hydrationResolveRef.current(visitsRef.current);
        }
      });

    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );
      const cameOnline = connected && !onlineRef.current;
      onlineRef.current = connected;
      setIsOnline(connected);
      if (cameOnline) setConnectionVersion(version => version + 1);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isReady || !isOnline || connectionVersion === 0) return;
    const queuedIds = visitsRef.current
      .filter(visit => visit.status === 'pending' || visit.status === 'failed')
      .map(visit => visit.id);
    queuedIds.forEach(id => syncOne(id));
  }, [connectionVersion, isOnline, isReady, syncOne]);

  const addVisit = useCallback(async ({shopName, outcome, notes}) => {
    await hydrationPromiseRef.current;
    const visit = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      shopName: shopName.trim(),
      outcome,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      visitDate: getLocalDateKey(),
      status: 'pending',
    };
    // The local record is committed and persisted before any sync is attempted.
    await commit([visit, ...visitsRef.current]);
    if (onlineRef.current) await syncOne(visit.id);
    return visit;
  }, [commit, syncOne]);

  const retryVisit = useCallback(id => syncOne(id), [syncOne]);

  const retryAll = useCallback(() => {
    if (!onlineRef.current) return;
    visitsRef.current
      .filter(visit => visit.status === 'pending' || visit.status === 'failed')
      .forEach(visit => syncOne(visit.id));
  }, [syncOne]);

  const value = useMemo(
    () => ({visits, isReady, isOnline, addVisit, retryVisit, retryAll}),
    [visits, isReady, isOnline, addVisit, retryVisit, retryAll],
  );

  return <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>;
}

export function useVisits() {
  const context = useContext(VisitsContext);
  if (!context) throw new Error('useVisits must be used inside VisitsProvider');
  return context;
}
