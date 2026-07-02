import { useEffect, useRef } from 'react';
import API from '../api/axios';

export default function useActivityTracker(activeSession) {
  const idleTimer = useRef(null);
  const idleSeconds = useRef(0);
  const sessionId = activeSession?.id;

 const logEvent = async (eventType, idleDuration = 0) => {
    if (!sessionId) return;
    try {
      const now = new Date();
      const eventTime = now.toISOString().slice(0, 19); // formats as "2024-01-01T10:30:00"
      await API.post(`/activity/log/${sessionId}`, {
        eventType,
        eventTime,
        idleDurationSeconds: idleDuration
      });
    } catch (err) {
      console.error('Activity log failed', err);
    }
  };

  const resetIdleTimer = () => {
    idleSeconds.current = 0;
    clearInterval(idleTimer.current);
    idleTimer.current = setInterval(() => {
      idleSeconds.current += 1;
      if (idleSeconds.current === 30) {
        logEvent('IDLE', 30);
      }
    }, 1000);
  };

  useEffect(() => {
    if (!sessionId) return;

    const handleMouseMove = () => {
      resetIdleTimer();
      logEvent('MOUSE_MOVE');
    };

    const handleKeyPress = () => {
      resetIdleTimer();
      logEvent('KEY_PRESS');
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        logEvent('TAB_SWITCH');
      }
    };

    // Throttle mouse events - log every 10 seconds max
    let lastMouseLog = 0;
    const throttledMouseMove = () => {
      const now = Date.now();
      if (now - lastMouseLog > 10000) {
        lastMouseLog = now;
        handleMouseMove();
      }
    };

    window.addEventListener('mousemove', throttledMouseMove);
    window.addEventListener('keypress', handleKeyPress);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    resetIdleTimer();

    return () => {
      window.removeEventListener('mousemove', throttledMouseMove);
      window.removeEventListener('keypress', handleKeyPress);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(idleTimer.current);
    };
  }, [sessionId]);
}