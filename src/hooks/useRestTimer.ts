import { useEffect, useRef, useState } from "react";
export function useRestTimer() {
  const audio = useRef<AudioContext | null>(null);
  const end = useRef(0);
  const [seconds, set] = useState(0);
  function start(n: number) {
    end.current = n ? Date.now() + n * 1000 : 0;
    set(n);
    if (n && window.AudioContext) {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume();
      } catch {
        /* audio unavailable */
      }
    }
  }
  useEffect(() => {
    const interval = setInterval(() => {
      if (!end.current) return;
      const remaining = Math.ceil((end.current - Date.now()) / 1000);
      set(Math.max(0, remaining));
      if (remaining <= 0) {
        end.current = 0;
        navigator.vibrate?.(200);
        const ctx = audio.current;
        if (!ctx) return;
        const oscillator = ctx.createOscillator(),
          gain = ctx.createGain();
        oscillator.frequency.value = 880;
        gain.gain.value = 0.18;
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.5);
      }
    }, 200);
    return () => {
      clearInterval(interval);
      void audio.current?.close();
    };
  }, []);
  return { seconds, start };
}
