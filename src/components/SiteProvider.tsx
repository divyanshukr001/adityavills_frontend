"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, type Socket } from "socket.io-client";
import { getPublicBackendUrl } from "@/lib/api";
import { isValidSiteState, reconcileSiteState, shouldApplySiteState } from "@/lib/siteSync";
import type { SiteState } from "@/lib/types";

export type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "offline";

interface SiteContextValue {
  state: SiteState;
  connectionStatus: ConnectionStatus;
  lastSyncedAt: string | null;
  refreshState: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({
  initialState,
  children,
}: {
  initialState: SiteState;
  children: React.ReactNode;
}) {
  const [syncState, setSyncState] = useState<{
    state: SiteState;
    lastSyncedAt: string | null;
  }>({
    state: initialState,
    lastSyncedAt: null,
  });
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const socketRef = useRef<Socket | null>(null);
  const applySeqRef = useRef(0);
  const initialVersionRef = useRef(initialState.version);

  useEffect(() => {
    setSyncState((prev) => {
      if (!shouldApplySiteState(prev.state, initialState)) {
        return prev;
      }
      return {
        state: reconcileSiteState(prev.state, initialState),
        lastSyncedAt: new Date().toISOString(),
      };
    });
  }, [initialState]);

  const applyIncomingState = useCallback((incoming: unknown) => {
    if (!isValidSiteState(incoming)) return;
    setSyncState((prev) => {
      if (!shouldApplySiteState(prev.state, incoming)) {
        return prev;
      }
      applySeqRef.current += 1;
      return {
        state: reconcileSiteState(prev.state, incoming),
        lastSyncedAt: new Date().toISOString(),
      };
    });
  }, []);

  const refreshState = useCallback(async () => {
    const seqAtStart = applySeqRef.current;
    try {
      const res = await fetch(`${getPublicBackendUrl()}/api/state`, {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return;
      const fresh = (await res.json()) as unknown;
      // Ignore stale REST responses if a newer Socket.IO event arrived while fetching
      if (seqAtStart !== applySeqRef.current) return;
      applyIncomingState(fresh);
    } catch {
      // Handled gracefully by socket reconnection loop
    }
  }, [applyIncomingState]);

  useEffect(() => {
    const backendUrl = getPublicBackendUrl();
    const socket = io(backendUrl, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnectionStatus("connected");
    });

    socket.on("state:snapshot", applyIncomingState);
    socket.on("state:updated", applyIncomingState);

    socket.on("disconnect", () => {
      setConnectionStatus("reconnecting");
    });

    socket.on("connect_error", () => {
      setConnectionStatus((prev) => (prev === "connected" ? "reconnecting" : "offline"));
    });

    socket.io.on("reconnect_attempt", () => {
      setConnectionStatus("reconnecting");
    });

    socket.io.on("reconnect", () => {
      setConnectionStatus("connected");
      socket.emit("state:request");
    });

    // If SSR failed to reach backend (version === 0), also kick off a REST fallback
    if (initialVersionRef.current === 0) {
      void refreshState();
    }

    // Refresh when browser returns to tab so mobile sleep/wake stays fresh
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (socket.connected) {
          socket.emit("state:request");
        } else {
          socket.connect();
          void refreshState();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [applyIncomingState, refreshState]);

  return (
    <SiteContext.Provider
      value={{
        state: syncState.state,
        connectionStatus,
        lastSyncedAt: syncState.lastSyncedAt,
        refreshState,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSite must be used inside SiteProvider");
  }
  return ctx;
}
