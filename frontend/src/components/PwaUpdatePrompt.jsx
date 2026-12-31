import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw, WifiOff, X } from "lucide-react";
import "./PwaUpdatePrompt.css";

export default function PwaUpdatePrompt() {
  const location = useLocation();
  const isLiveExam = location.pathname.startsWith("/take/");
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      if (!registration) return;
      // Check for updates periodically without auto-reloading during active sessions
      setInterval(() => {
        if (navigator.onLine) {
          registration.update().catch(() => {});
        }
      }, 60 * 60 * 1000);
    },
    onRegisterError(error) {
      console.warn("[PWA] Service worker registration error:", error);
    },
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Never show update prompts mid-exam; still notify clearly when offline
  const showUpdateBanner = needRefresh && !isLiveExam;
  const showOfflineBanner = !isOnline;

  if (!showUpdateBanner && !showOfflineBanner) {
    return null;
  }

  return (
    <div className="mx-pwa-toast-stack" role="status" aria-live="polite">
      {showOfflineBanner && (
        <div className="mx-pwa-banner mx-pwa-offline">
          <WifiOff size={16} aria-hidden="true" />
          <div className="mx-pwa-copy">
            <strong>You are offline</strong>
            <span>
              Check your internet connection. Exams, login, wallet, and payments
              require a live connection.
            </span>
          </div>
        </div>
      )}

      {showUpdateBanner && (
        <div className="mx-pwa-banner mx-pwa-update">
          <RefreshCw size={16} aria-hidden="true" />
          <div className="mx-pwa-copy">
            <strong>Update available</strong>
            <span>A newer version of MeritX is ready to install.</span>
          </div>
          <div className="mx-pwa-actions">
            <button
              type="button"
              className="mx-pwa-btn-primary"
              onClick={() => updateServiceWorker(true)}
            >
              Refresh
            </button>
            <button
              type="button"
              className="mx-pwa-btn-close"
              aria-label="Dismiss update prompt"
              onClick={() => setNeedRefresh(false)}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
