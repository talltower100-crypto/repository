import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><";

const NBSP = " ";

type Phase = "idle" | "scrambling-in" | "revealed" | "scrambling-out" | "hidden";

interface ScrambleInProps {
  text: string;
  scrollProgress: number;
  delay?: number;
  className?: string;
  trigger?: boolean;
}

function nbspPadding(text: string) {
  return text
    .split("")
    .map((char) => (char === " " ? " " : NBSP))
    .join("");
}

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export function ScrambleIn({ text, scrollProgress, delay = 0, className, trigger = true }: ScrambleInProps) {
  const [displayText, setDisplayText] = useState(() => nbspPadding(text));
  const [opacity, setOpacity] = useState(1);

  const phaseRef = useRef<Phase>("idle");
  const progressRef = useRef(0);
  const animationFrameId = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const startTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollActive = scrollProgress > 0.015;

  useEffect(() => {
    function animate() {
      const now = performance.now();
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      const duration = phaseRef.current === "scrambling-in" ? 900 : 700;
      progressRef.current = Math.min(1, progressRef.current + delta / duration);
      const t = progressRef.current;

      if (phaseRef.current === "scrambling-in") {
        setOpacity(1);

        const updated = text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            const charThreshold = index / text.length;
            if (t >= charThreshold + 0.15) return char;
            if (t >= charThreshold - 0.1) return randomGlyph();
            return NBSP;
          })
          .join("");

        setDisplayText(updated);

        if (t >= 1) {
          phaseRef.current = "revealed";
          setDisplayText(text);
          return;
        }
      } else if (phaseRef.current === "scrambling-out") {
        const updated = text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            const charThreshold = index / text.length;
            if (t >= charThreshold + 0.2) return NBSP;
            if (t >= charThreshold - 0.05) return randomGlyph();
            return char;
          })
          .join("");

        setDisplayText(updated);
        setOpacity(Math.max(0, 1 - t * 1.5));

        if (t >= 1) {
          phaseRef.current = "hidden";
          setDisplayText(nbspPadding(text));
          setOpacity(0);
          return;
        }
      }

      animationFrameId.current = requestAnimationFrame(animate);
    }

    function startAnimation(targetPhase: Phase) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      phaseRef.current = targetPhase;
      progressRef.current = 0;
      lastTimeRef.current = performance.now();
      animate();
    }

    if (startTimeoutRef.current) {
      clearTimeout(startTimeoutRef.current);
      startTimeoutRef.current = null;
    }

    if (!trigger) {
      return () => {
        if (startTimeoutRef.current) clearTimeout(startTimeoutRef.current);
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      };
    }

    if (scrollActive === true) {
      if (phaseRef.current === "idle") {
        phaseRef.current = "hidden";
        setDisplayText(nbspPadding(text));
        setOpacity(0);
      } else if (phaseRef.current === "revealed" || phaseRef.current === "scrambling-in") {
        startAnimation("scrambling-out");
      }
    } else {
      if (
        phaseRef.current === "idle" ||
        phaseRef.current === "hidden" ||
        phaseRef.current === "scrambling-out"
      ) {
        const activeDelay = phaseRef.current === "idle" ? delay : 0;
        startTimeoutRef.current = setTimeout(() => {
          startAnimation("scrambling-in");
        }, activeDelay);
      }
    }

    return () => {
      if (startTimeoutRef.current) clearTimeout(startTimeoutRef.current);
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollActive, delay, trigger]);

  return (
    <span
      className={className}
      style={{
        opacity,
        transition: "opacity 0.1s linear",
        display: "inline-block",
      }}
    >
      {displayText}
    </span>
  );
}

export default ScrambleIn;
