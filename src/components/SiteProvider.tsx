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
import type { SiteState } from "@/lib/types";

export type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "offline";

interface SiteContextValue {
  state: SiteState;
  connectionStatus: ConnectionStatus;
  lastSyncedAt: string | null;
  refreshState: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function isValidSiteState(incoming: unknown): incoming is SiteState {
  if (!incoming || typeof incoming !== "object") return false;
  const candidate = incoming as Partial<SiteState>;
  return (
    Array.isArray(candidate.rooms) &&
    Array.isArray(candidate.gallery) &&
    Array.isArray(candidate.offers) &&
    Array.isArray(candidate.facilities) &&
    Boolean(candidate.content && typeof candidate.content === "object")
  );
}

export function SiteProvider({
  initialState,
  children,
}: {
  initialState: SiteState;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<SiteState>(initialState);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const applySeqRef = useRef(0);

  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  const applyIncomingState = useCallback((incoming: unknown) => {
    if (!isValidSiteState(incoming)) return;
    applySeqRef.current += 1;
    setState(incoming);
    setLastSyncedAt(new Date().toISOString());
  }, []);

  const refreshState = useCallback(async () => {
    const seqAtStart = applySeqRef.current;
    try {
      const res = await fetch(`${getPublicBackendUrl()}/api/state`, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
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
      timeout: 10000,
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
    if (initialState.version === 0) {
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
  }, [applyIncomingState, initialState.version, refreshState]);

  return (
    <SiteContext.Provider
      value={{
        state,
        connectionStatus,
        lastSyncedAt,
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
