"use client";
import { useEffect, useRef, useCallback, useState } from "react";

type EventHandler = (data: any) => void;

export function useRealtimeEvents(handlers: Record<string, EventHandler>) {
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const es = new EventSource("/api/events/stream");
    eventSourceRef.current = es;

    es.onopen = () => setConnected(true);
    es.onerror = () => {
      setConnected(false);
      // Auto-reconnect is handled by EventSource natively
    };

    // Default message handler
    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type && handlersRef.current[data.type]) {
          handlersRef.current[data.type](data);
        }
      } catch {}
    };

    // Named event handlers
    const eventNames = [
      "sos:new", "sos:update",
      "task:new", "task:update",
      "officer:status", "department:update",
      "notification:new", "alert:new", "alert:update",
      "complaint:update",
    ];

    const listeners: Array<[string, (e: MessageEvent) => void]> = [];
    for (const name of eventNames) {
      const listener = (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (handlersRef.current[name]) {
            handlersRef.current[name](data);
          }
        } catch {}
      };
      es.addEventListener(name, listener);
      listeners.push([name, listener]);
    }

    return () => {
      for (const [name, listener] of listeners) {
        es.removeEventListener(name, listener);
      }
      es.close();
      eventSourceRef.current = null;
    };
  }, []);

  return { connected };
}
