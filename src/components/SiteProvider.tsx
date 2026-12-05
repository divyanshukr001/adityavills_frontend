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

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch(`${getPublicBackendUrl()}/api/state`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const fresh = (await res.json()) as SiteState;
      setState(fresh);
      setLastSyncedAt(new Date().toISOString());
    } catch {
      // Handled gracefully by socket reconnection loop
    }
  }, []);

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

    const applyIncomingState = (incoming: SiteState) => {
      if (!incoming || typeof incoming !== "object") return;
      setState(incoming);
      setLastSyncedAt(new Date().toISOString());
    };

    socket.on("connect", () => {
      setConnectionStatus("connected");
      socket.emit("state:request");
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
      void refreshState();
    });

    // Also refresh when browser returns to tab so mobile sleep/wake stays fresh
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
  }, [refreshState]);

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
