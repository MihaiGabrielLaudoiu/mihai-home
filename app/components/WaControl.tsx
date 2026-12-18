"use client";

import { useState, useEffect, useCallback } from "react";

interface WaStatus {
  success: boolean;
  response?: string;
  autoReconnect?: boolean;
  error?: string;
}

export default function WaControl() {
  const [status, setStatus] = useState<WaStatus | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/wa", { cache: "no-store" });
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      setStatus({ success: false, error: "offline" });
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  async function toggle() {
    setLoading(true);
    const action =
      status?.response === "CONNECTED" ? "disconnect" : "connect";
    try {
      const res = await fetch("/api/wa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      setStatus(data);
      setTimeout(fetchStatus, 2000);
    } catch (e) {
      setStatus({ success: false, error: "request failed" });
    } finally {
      setLoading(false);
    }
  }

  const isConnected = status?.response === "CONNECTED";
  const isOnline = status?.success === true;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-tn-border bg-tn-bg-card px-4 py-3">
      <span className="text-xl">💬</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-tn-text-primary">
            WhatsApp (Baileys)
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${
              isConnected
                ? "bg-tn-accent-green/10 text-tn-accent-green"
                : isOnline
                ? "bg-tn-accent-yellow/10 text-tn-accent-yellow"
                : "bg-tn-accent-red/10 text-tn-accent-red"
            }`}
          >
            <span
              className={`w-1 h-1 rounded-full ${
                isConnected
                  ? "bg-tn-accent-green status-pulse"
                  : isOnline
                  ? "bg-tn-accent-yellow"
                  : "bg-tn-accent-red"
              }`}
            />
            {isConnected ? "conectado" : isOnline ? status?.response?.toLowerCase() || "desconectado" : "offline"}
          </span>
        </div>
        <p className="text-[11px] text-tn-text-secondary leading-tight mt-0.5">
          {isConnected
            ? "El bot está activo. Las notificaciones del teléfono pueden no llegar."
            : "Desconectado. El teléfono recibe notificaciones normalmente."}
        </p>
      </div>
      <button
        onClick={toggle}
        disabled={loading || !isOnline}
        className={[
          "flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors",
          isConnected
            ? "bg-tn-accent-red/10 text-tn-accent-red hover:bg-tn-accent-red/20 border border-tn-accent-red/30"
            : "bg-tn-accent-green/10 text-tn-accent-green hover:bg-tn-accent-green/20 border border-tn-accent-green/30",
          (loading || !isOnline) && "opacity-50 cursor-not-allowed",
        ].join(" ")}
      >
        {loading ? "..." : isConnected ? "Desconectar" : "Conectar"}
      </button>
    </div>
  );
}
