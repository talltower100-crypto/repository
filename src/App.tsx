import React, { useEffect, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "motion/react";
import Lenis from "lenis";
import { LiquidVideoCanvas } from "@/src/components/LiquidVideoCanvas";
import { ProgressiveBlur } from "@/src/components/ProgressiveBlur";
import { ScrambleText } from "@/src/components/ScrambleText";
import { ScrambleIn } from "@/src/components/ScrambleIn";
import { StatsGrid } from "@/src/components/StatsGrid";

const VIMEO_FALLBACK_URL =
  "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054ab1797d090a9e1b289539fb7b57b&profile_id=139&oauth2_token_id=57447761";

function ScrollReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 18,
        delay,
      }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

function SquashHamburger({ isOpen, isMobile = false }: { isOpen: boolean; isMobile?: boolean }) {
  const width = isMobile ? "w-[15px]" : "w-[18px]";
  const height = isMobile ? "h-[10px]" : "h-[12px]";
  const thickness = isMobile ? "h-[1.2px]" : "h-[1.5px]";
  const topMiddle = isMobile ? "top-[4px]" : "top-[5px]";
  const topBottom = isMobile ? "top-[8px]" : "top-[10px]";
  const yShift = isMobile ? 4 : 5;

  return (
    <div className={`${width} ${height} flex flex-col justify-between items-center relative select-none shrink-0`}>
      <motion.span
        animate={isOpen ? { rotate: 45, y: yShift } : { rotate: 0, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`${width} ${thickness} bg-white rounded-full absolute top-0 left-0`}
        style={{ transformOrigin: "center" }}
      />
      <motion.span
        animate={isOpen ? { opacity: 0, scale: 0 } : { opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`${width} ${thickness} bg-white rounded-full absolute ${topMiddle} left-0`}
      />
      <motion.span
        animate={isOpen ? { rotate: -45, y: -yShift } : { rotate: 0, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`${width} ${thickness} bg-white rounded-full absolute ${topBottom} left-0`}
        style={{ transformOrigin: "center" }}
      />
    </div>
  );
}

const SquircleLogo = ({ size }: { size: number }) => (
  <svg viewBox="-50 -50 100 100" className="shrink-0 text-white" style={{ width: size, height: size }}>
    <g fill="currentColor">
      <path d="M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z" />
      <path d="M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z" transform="rotate(90)" />
      <path d="M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z" transform="rotate(180)" />
      <path d="M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z" transform="rotate(270)" />
    </g>
  </svg>
);

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoEntranceComplete, setVideoEntranceComplete] = useState(false);
  const [videoErrorCount, setVideoErrorCount] = useState(0);
  const [isDownloadHovered, setIsDownloadHovered] = useState(false);
  const [isAboutHovered, setIsAboutHovered] = useState(false);
  const [isMetricsHovered, setIsMetricsHovered] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 15,
    damping: 32,
    mass: 1.8,
    restDelta: 0.01,
  });

  const yScaleValue = useTransform(smoothScrollY, [0, 1000], [0, -120]);
  const transform = useMotionTemplate`rotateX(24deg) translateY(${yScaleValue}px) translateZ(15px)`;

  const cinematicOpacity = useTransform(scrollYProgress, [0.08, 0.22, 0.42, 0.65], [0, 1, 1, 0]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.26], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.26], [1, 0.96]);
  const descOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const descY = useTransform(scrollYProgress, [0, 0.12], [0, -30]);

  const fetchVideoSource = (forceRefresh = false) => {
    if (videoErrorCount >= 2) {
      console.warn("Activating high-availability Vimeo loop fallback.");
      setVideoUrl(VIMEO_FALLBACK_URL);
      return;
    }

    const url = forceRefresh ? "/api/video-src?refresh=true" : "/api/video-src";
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.url) {
          setVideoUrl(data.url);
        }
      })
      .catch((err) => {
        console.error("Failed to load background video:", err);
        setVideoUrl(VIMEO_FALLBACK_URL);
      });
  };

  useEffect(() => {
    fetchVideoSource();

    const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const smallScreen = window.innerWidth < 768;
    const isMobileDevice = mobileUA || smallScreen;

    let lenis: Lenis | null = null;
    let rafId: number;

    if (!isMobileDevice) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (scrollHeight <= 0) return;
      setScrollProgress(scrollTop / scrollHeight);
    };

    if (lenis) {
      lenis.on("scroll", handleScroll);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (lenis) lenis.destroy();
      window.removeEventListener("scroll", handleScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div id="edra-root-canvas" className="relative w-full min-h-screen bg-black select-none overflow-x-hidden">
      {videoUrl && (
        <LiquidVideoCanvas
          videoUrl={videoUrl}
          scrollProgress={scrollProgress}
          onEntranceComplete={() => setVideoEntranceComplete(true)}
          onVideoError={() => {
            setVideoErrorCount((prev) => {
              const nextCount = prev + 1;
              if (nextCount >= 2) {
                setVideoUrl(VIMEO_FALLBACK_URL);
              } else {
                fetchVideoSource(true);
              }
              return nextCount;
            });
          }}
        />
      )}

      <ProgressiveBlur
        position="bottom"
        backgroundColor="#000000"
        height="150px"
        blurAmount="4px"
        className="fixed bottom-0 z-30"
      />

      <motion.header
        id="edra-main-header"
        initial={{ opacity: 0 }}
        animate={{ opacity: videoEntranceComplete ? 1 : 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 h-20 px-4 sm:px-8 flex items-center justify-between z-50 bg-transparent pointer-events-auto"
      >
        {/* Desktop branch */}
        <div id="edra-desktop-header" className="hidden sm:flex items-center justify-between w-full h-full">
          <div id="header-left-group" className="flex items-center gap-2">
            <motion.button
              id="edra-logo-pill"
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setIsMenuOpen(false);
              }}
              whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.22)" }}
              whileTap={{ scale: 0.98 }}
              className={`h-12 px-5 bg-white/15 backdrop-blur-md rounded-[14px] flex items-center gap-2.5 cursor-pointer transition-colors duration-150 ${isMenuOpen ? "hidden md:flex" : "flex"}`}
            >
              <SquircleLogo size={18} />
              <span className="font-sans text-[16px] font-medium tracking-tight text-white leading-none">
                SynapseX
              </span>
            </motion.button>

            <motion.div
              id="edra-hamburger-btn"
              layout
              initial={false}
              animate={{
                width: !isMenuOpen ? 48 : "290px",
                backgroundColor: !isMenuOpen ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.15)",
              }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="h-12 rounded-[14px] flex items-center overflow-hidden backdrop-blur-md relative font-sans"
            >
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`flex items-center justify-center text-white cursor-pointer shrink-0 transition-all duration-200 z-10 shadow-none border-none outline-none focus:outline-none active:outline-none ${
                  isMenuOpen
                    ? "w-9 h-9 rounded-[11px] bg-white/10 hover:bg-white/20 ml-1.5 shadow-none"
                    : "w-12 h-12 rounded-[14px] shadow-none"
                }`}
                aria-label="Toggle Menu"
              >
                <SquashHamburger isOpen={isMenuOpen} />
              </button>

              <motion.div
                initial={false}
                animate={{
                  opacity: isMenuOpen ? 1 : 0,
                  x: isMenuOpen ? 0 : 15,
                  pointerEvents: isMenuOpen ? "auto" : "none",
                }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-6 ml-auto pr-6 shrink-0"
              >
                <span
                  onMouseEnter={() => setIsAboutHovered(true)}
                  onMouseLeave={() => setIsAboutHovered(false)}
                  onClick={() => {
                    const el = document.getElementById("edra-main-scrolling-content");
                    if (el) {
                      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
                    }
                    setIsMenuOpen(false);
                  }}
                  className="font-sans font-normal text-[16px] text-white/85 hover:text-white cursor-pointer transition-colors leading-[1]"
                >
                  <ScrambleText text="About" isHovered={isAboutHovered} className="text-white/85 hover:text-white" />
                </span>
                <span
                  onMouseEnter={() => setIsMetricsHovered(true)}
                  onMouseLeave={() => setIsMetricsHovered(false)}
                  onClick={() => {
                    window.scrollTo({ top: window.innerHeight * 2, behavior: "smooth" });
                    setIsMenuOpen(false);
                  }}
                  className="font-sans font-normal text-[16px] text-white/85 hover:text-white cursor-pointer transition-colors leading-[1]"
                >
                  <ScrambleText text="Metrics" isHovered={isMetricsHovered} className="text-white/85 hover:text-white" />
                </span>
              </motion.div>
            </motion.div>
          </div>

          <div id="header-right-group">
            <motion.a
              id="edra-book-demo-pill"
              href="https://www.instagram.com/dmitriyinin"
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setIsDownloadHovered(true)}
              onMouseLeave={() => setIsDownloadHovered(false)}
              whileHover={{ scale: 1.03, backgroundColor: "#e2e2e6" }}
              whileTap={{ scale: 0.97 }}
              className="h-12 px-6 bg-white rounded-full flex items-center gap-2.5 cursor-pointer transition-all duration-150 shadow-sm text-black decoration-none"
            >
              <i className="bi bi-apple text-[16px] shrink-0 text-black -translate-y-[1px]"></i>
              <ScrambleText
                text="Download"
                isHovered={isDownloadHovered}
                className="font-sans font-medium text-[16px] text-black normal-case leading-none"
              />
            </motion.a>
          </div>
        </div>

        {/* Mobile branch */}
        <div id="edra-mobile-header" className="flex sm:hidden items-center justify-between w-full h-full gap-2 relative">
          <div className="flex items-center h-9 flex-grow min-w-0 mr-4 relative">
            <motion.button
              id="edra-logo-pill-mobile"
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setIsMobileMenuOpen(false);
              }}
              initial={false}
              animate={{
                opacity: isMobileMenuOpen ? 0 : 1,
                scale: isMobileMenuOpen ? 0.93 : 1,
                width: isMobileMenuOpen ? 0 : 108,
                marginRight: isMobileMenuOpen ? 0 : 6,
                paddingLeft: isMobileMenuOpen ? 0 : 12,
                paddingRight: isMobileMenuOpen ? 0 : 12,
                pointerEvents: isMobileMenuOpen ? "none" : "auto",
              }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="h-9 bg-white/15 backdrop-blur-md rounded-[10px] flex items-center justify-start gap-1.5 cursor-pointer shrink-0 overflow-hidden shadow-none border-none outline-none whitespace-nowrap flex-nowrap"
            >
              <SquircleLogo size={14} />
              <span className="font-sans text-[13px] font-medium tracking-tight text-white leading-none shrink-0">
                SynapseX
              </span>
            </motion.button>

            <motion.div
              id="edra-hamburger-capsule-mobile"
              layout
              initial={false}
              animate={{
                width: !isMobileMenuOpen ? 36 : "100%",
                backgroundColor: "rgba(255,255,255,0.15)",
              }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="h-9 rounded-[10px] flex items-center overflow-hidden backdrop-blur-md relative font-sans shadow-none border-none shrink-0"
            >
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`flex items-center justify-center text-white cursor-pointer shrink-0 z-10 shadow-none border-none outline-none focus:outline-none active:outline-none transition-all duration-200 ${
                  isMobileMenuOpen
                    ? "w-7 h-7 rounded-[8px] bg-white/10 hover:bg-white/20 ml-1"
                    : "w-9 h-9 rounded-[10px]"
                }`}
                aria-label="Toggle Menu Mobile"
              >
                <SquashHamburger isOpen={isMobileMenuOpen} isMobile={true} />
              </button>

              <motion.div
                initial={false}
                animate={{
                  opacity: isMobileMenuOpen ? 1 : 0,
                  x: isMobileMenuOpen ? 0 : 10,
                  pointerEvents: isMobileMenuOpen ? "auto" : "none",
                }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-3.5 ml-auto pr-3.5 shrink-0"
              >
                <span
                  onClick={() => {
                    const el = document.getElementById("edra-main-scrolling-content");
                    if (el) {
                      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
                    }
                    setIsMobileMenuOpen(false);
                  }}
                  className="font-sans font-normal text-[13px] text-white/85 hover:text-white cursor-pointer transition-colors leading-[1]"
                >
                  About
                </span>
                <span
                  onClick={() => {
                    window.scrollTo({ top: window.innerHeight * 2, behavior: "smooth" });
                    setIsMobileMenuOpen(false);
                  }}
                  className="font-sans font-normal text-[13px] text-white/85 hover:text-white cursor-pointer transition-colors leading-[1]"
                >
                  Metrics
                </span>
              </motion.div>
            </motion.div>
          </div>

          <motion.a
            id="edra-book-demo-pill-mobile"
            href="https://www.instagram.com/dmitriyinin"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03, backgroundColor: "#e2e2e6" }}
            whileTap={{ scale: 0.97 }}
            className="h-9 px-3.5 bg-white rounded-full flex items-center gap-1.5 cursor-pointer shadow-none text-black decoration-none shrink-0"
          >
            <i className="bi bi-apple text-[13px] shrink-0 text-black -translate-y-[0.5px]"></i>
            <span className="font-sans font-medium text-[13px] text-black normal-case leading-none">
              Download
            </span>
          </motion.a>
        </div>
      </motion.header>

      <motion.main
        id="edra-main-scrolling-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: videoEntranceComplete ? 1 : 0 }}
        transition={{ duration: 1.0, ease: "easeOut" }}
        className="relative w-full flex flex-col pt-20 pb-36 px-4 sm:px-8 z-10 pointer-events-auto"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.05] pointer-events-none" />

        {/* Section 1: Hero */}
        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="relative w-full max-w-7xl mx-auto flex flex-col min-h-[80vh] justify-between pt-8 pb-16 pointer-events-auto"
        >
          <div className="w-full flex-1 flex flex-col justify-between gap-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full">
              <div className="text-left select-none">
                <h1 className="font-sans font-light text-[50px] sm:text-[70px] md:text-[85px] lg:text-[100px] text-white leading-[0.95] tracking-[-0.03em] flex flex-col items-start">
                  <ScrambleIn text="Brain" scrollProgress={scrollProgress} delay={100} trigger={videoEntranceComplete} />
                  <ScrambleIn text="And Body" scrollProgress={scrollProgress} delay={300} trigger={videoEntranceComplete} />
                </h1>
              </div>
              <div className="hidden md:block"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full mt-auto items-end pt-12">
              <motion.div
                style={{ opacity: descOpacity, y: descY }}
                className="max-w-sm text-left pointer-events-auto"
              >
                <motion.p
                  initial={{ opacity: 0, y: 25 }}
                  animate={videoEntranceComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
                  transition={{ duration: 0.9, ease: [0.215, 0.61, 0.355, 1.0], delay: 0.2 }}
                  className="font-sans text-[14px] sm:text-[15px] text-white/60 leading-relaxed"
                >
                  Built at the intersection of neuroscience and artificial intelligence. SynapseX
                  continuously maps neural pathways, cognitive load, and physiological states into
                  a single adaptive intelligence layer.
                </motion.p>
              </motion.div>

              <div className="flex flex-col items-end text-right select-none">
                <h2 className="font-sans font-light text-[55px] sm:text-[70px] md:text-[85px] lg:text-[100px] text-white leading-[0.95] tracking-[-0.03em] flex flex-col items-end">
                  <ScrambleIn text="One" scrollProgress={scrollProgress} delay={200} trigger={videoEntranceComplete} />
                  <ScrambleIn text="Network" scrollProgress={scrollProgress} delay={400} trigger={videoEntranceComplete} />
                </h2>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Section 1.5: Cinematic paragraph */}
        <div
          className="relative w-full max-w-5xl mx-auto py-24 sm:py-32 pointer-events-none"
          style={{
            transformStyle: "preserve-3d",
            perspective: "400px",
          }}
        >
          <motion.div
            style={{
              transformStyle: "preserve-3d",
              transform,
              opacity: cinematicOpacity,
            }}
            className="w-full text-center"
          >
            <h2 className="font-sans font-normal text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] text-white leading-[1.35] tracking-[-0.02em] select-none px-6 sm:px-12 text-center">
              A neural-AI interface built on the architecture of the human nervous system.
              SynapseX translates synaptic activity into computational intelligence. Every
              signal becomes measurable, structured, and visible. It continuously reconstructs
              internal state as a dynamic neural map. Biological noise is filtered into
              actionable cognitive patterns.
            </h2>
          </motion.div>
        </div>

        {/* Section 2: Full-bleed StatsGrid */}
        <div className="w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] relative mt-16 pointer-events-auto overflow-hidden">
          <ScrollReveal>
            <StatsGrid />
          </ScrollReveal>
        </div>
      </motion.main>
    </div>
  );
}
