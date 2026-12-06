import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function IntroVideo() {
  const [show, setShow] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasInteracted = useRef(false);

  const iosVideoAttributes = {
    "webkit-playsinline": "true",
    "x5-playsinline": "true",
    "x5-video-player-type": "h5",
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/") return;
    setShow(true);
  }, []);

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    setVideoReady(false);
    hasInteracted.current = false;

    const video = videoRef.current;
    if (!video) {
      return () => {
        document.body.style.overflow = "";
      };
    }

    const forceInlineMuted = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.playsInline = true;
      video.controls = false;
      video.loop = true;
      video.preload = "auto";
      video.disablePictureInPicture = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "true");
      video.setAttribute("x5-playsinline", "true");
      video.setAttribute("x5-video-player-type", "h5");
    };

    const revealVideo = () => setVideoReady(true);

    const playVideo = () => {
      forceInlineMuted();
      try {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            revealVideo();
          });
        }
      } catch {
        revealVideo();
      }
    };

    const handleInteraction = () => {
      if (hasInteracted.current) return;
      hasInteracted.current = true;
      playVideo();
    };

    forceInlineMuted();
    video.addEventListener("loadeddata", revealVideo);
    video.addEventListener("canplay", revealVideo);
    video.addEventListener("playing", revealVideo);
    document.addEventListener("touchstart", handleInteraction, { once: true, passive: true });
    document.addEventListener("click", handleInteraction, { once: true });

    if (video.readyState >= 2) {
      revealVideo();
    }
    playVideo();

    return () => {
      document.body.style.overflow = "";
      video.removeEventListener("loadeddata", revealVideo);
      video.removeEventListener("canplay", revealVideo);
      video.removeEventListener("playing", revealVideo);
      document.removeEventListener("touchstart", handleInteraction);
      document.removeEventListener("click", handleInteraction);
      video.pause();
    };
  }, [show]);

  const handleEnd = () => setShow(false);

  // Safety: never block longer than 10s
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setShow(false), 10000);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-white"
        >
          <video
            ref={videoRef}
            src="/newvid.mp4"
            autoPlay
            muted
            playsInline
            {...iosVideoAttributes}
            loop
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            onEnded={handleEnd}
            onError={handleEnd}
            className="h-full w-full object-contain pointer-events-none transition-opacity duration-300 [&::-webkit-media-controls]:hidden [&::-webkit-media-controls-start-playback-button]:hidden [&::-webkit-media-controls-overlay-play-button]:hidden"
            style={{ opacity: videoReady ? 1 : 0 }}
          />
          <button
            onClick={handleEnd}
            className="absolute top-4 left-4 rounded-full bg-white/10 px-4 py-2 text-xs text-white backdrop-blur hover:bg-white/20 transition"
            aria-label="تخطي"
          >
            تخطي
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
