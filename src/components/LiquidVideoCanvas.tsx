import { useEffect, useRef, useState, type SyntheticEvent } from "react";

interface LiquidVideoCanvasProps {
  videoUrl: string;
  scrollProgress: number;
  onVideoError?: () => void;
  onVideoReady?: () => void;
  onEntranceComplete?: () => void;
}

type EntrancePhase = "loading" | "animating" | "complete";

const checkIsMobile = () => {
  if (typeof window === "undefined") return false;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const smallScreen = window.innerWidth < 1024;
  return mobileUA || smallScreen;
};

export function LiquidVideoCanvas({
  videoUrl,
  scrollProgress,
  onVideoError,
  onVideoReady,
  onEntranceComplete,
}: LiquidVideoCanvasProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() => checkIsMobile());

  const targetPercentRef = useRef(scrollProgress);
  const smoothPercentRef = useRef(scrollProgress);
  const consecutiveErrorsRef = useRef(0);
  const isMobileRef = useRef(isMobile);

  const onVideoReadyRef = useRef(onVideoReady);
  const onEntranceCompleteRef = useRef(onEntranceComplete);
  const onVideoErrorRef = useRef(onVideoError);

  const entrancePhaseRef = useRef<EntrancePhase>("loading");
  const entranceStartTimeRef = useRef<number | null>(null);
  const hasNotifiedReadyRef = useRef(false);

  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);

  useEffect(() => {
    onVideoReadyRef.current = onVideoReady;
  }, [onVideoReady]);

  useEffect(() => {
    onEntranceCompleteRef.current = onEntranceComplete;
  }, [onEntranceComplete]);

  useEffect(() => {
    onVideoErrorRef.current = onVideoError;
  }, [onVideoError]);

  useEffect(() => {
    entrancePhaseRef.current = "loading";
    entranceStartTimeRef.current = null;
    hasNotifiedReadyRef.current = false;
  }, [videoUrl]);

  useEffect(() => {
    targetPercentRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(checkIsMobile());
      checkViewportAndConfig();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function checkViewportAndConfig() {
    const video = videoRef.current;
    if (!video) return;
    video.autoplay = false;
    video.pause();
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    let rafId: number;
    let isSeeking = false;
    let nextSeekTime: number | null = null;

    video.currentTime = 0;
    video.preload = "auto";
    video.load();
    checkViewportAndConfig();

    const handleSeeked = () => {
      isSeeking = false;
      if (nextSeekTime !== null) {
        const t = nextSeekTime;
        nextSeekTime = null;
        isSeeking = true;
        video.currentTime = t;
      }
    };

    const handleSeeking = () => {
      // no-op, present for parity with native event wiring
    };

    const handleLoadedMetadata = () => {
      // no-op, present for parity with native event wiring
    };

    video.addEventListener("seeking", handleSeeking);
    video.addEventListener("seeked", handleSeeked);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    const safetyTimeout = setTimeout(() => {
      if (entrancePhaseRef.current === "loading") {
        console.log("Failsafe: video ready sequence forced.");
        entrancePhaseRef.current = "animating";
        entranceStartTimeRef.current = performance.now();
        if (onVideoReadyRef.current && !hasNotifiedReadyRef.current) {
          hasNotifiedReadyRef.current = true;
          onVideoReadyRef.current();
        }
      }
    }, 3500);

    const tick = () => {
      const targetPercent = targetPercentRef.current;
      let smoothPercent = smoothPercentRef.current;

      // Super clean, high-performance LERP
      smoothPercent += (targetPercent - smoothPercent) * 0.12;
      if (Math.abs(targetPercent - smoothPercent) < 0.0001) {
        smoothPercent = targetPercent;
      }
      smoothPercentRef.current = smoothPercent;

      // Two-stage blur curve
      const subtleBaseProgress = Math.max(0, Math.min(1, (smoothPercent - 0.1) / 0.45));
      const progressiveFactor = Math.max(0, Math.min(1, (smoothPercent - 0.55) / 0.4));
      const blurVal = (subtleBaseProgress * 5) + (progressiveFactor * 50);

      const scaleVal = 1.03 + Math.max(0, Math.min(1, (smoothPercent - 0.1) / 0.9)) * 0.08;

      // Entrance state machine
      let entranceZoom = 1.0;
      let entranceOpacity = 1.0;

      if (entrancePhaseRef.current === "loading") {
        entranceZoom = 1.12;
        entranceOpacity = 0;

        if (video && video.readyState >= 3) {
          entrancePhaseRef.current = "animating";
          entranceStartTimeRef.current = performance.now();
          if (onVideoReadyRef.current && !hasNotifiedReadyRef.current) {
            hasNotifiedReadyRef.current = true;
            onVideoReadyRef.current();
          }
        }
      }

      if (entrancePhaseRef.current === "animating") {
        const startTime = entranceStartTimeRef.current || performance.now();
        const duration = 1400;
        const elapsed = performance.now() - startTime;
        const progress = Math.min(1, elapsed / duration);
        const easeOut = 1 - Math.pow(1 - progress, 3);

        entranceZoom = 1.12 - 0.12 * easeOut;
        entranceOpacity = Math.min(1.0, elapsed / 500);

        if (progress >= 1) {
          entrancePhaseRef.current = "complete";
          if (onEntranceCompleteRef.current) {
            onEntranceCompleteRef.current();
          }
        }
      }

      // Direct DOM write — no React state
      if (video) {
        video.style.filter = `blur(${blurVal}px)`;
        video.style.transform = `scale(${scaleVal * entranceZoom})`;
        video.style.opacity = `${entranceOpacity}`;
      }

      // Seek gate
      if (video.readyState >= 1 && video.duration > 0) {
        const calculatedTime = smoothPercent * video.duration;
        const clampedTime = Math.max(0, Math.min(video.duration, calculatedTime));

        if (Math.abs(video.currentTime - clampedTime) > 0.008) {
          if (!isSeeking && !video.seeking) {
            isSeeking = true;
            video.currentTime = clampedTime;
          } else {
            nextSeekTime = clampedTime;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(safetyTimeout);
      cancelAnimationFrame(rafId);
      video.removeEventListener("seeking", handleSeeking);
      video.removeEventListener("seeked", handleSeeked);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [videoUrl]);

  const handleVideoError = (e: SyntheticEvent<HTMLVideoElement, Event>) => {
    console.warn("LiquidVideoCanvas: Video source error or load interruption.", e);
    consecutiveErrorsRef.current += 1;
    if (consecutiveErrorsRef.current <= 3 && onVideoError) {
      console.log("Attempting automatic self-healing recovery...");
      setTimeout(() => {
        onVideoError();
      }, 1000);
    }
  };

  const handleLoadedData = () => {
    consecutiveErrorsRef.current = 0;
  };

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden select-none bg-black z-[1]">
      <video
        ref={videoRef}
        src={videoUrl || undefined}
        id="scrubbable-liquid-video"
        loop
        muted
        playsInline
        preload="auto"
        onError={handleVideoError}
        onLoadedData={handleLoadedData}
        style={{ opacity: 0, willChange: "transform, filter, opacity" }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
    </div>
  );
}

export default LiquidVideoCanvas;
