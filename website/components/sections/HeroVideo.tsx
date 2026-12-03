"use client";

import { useEffect, useRef } from "react";

export function HeroVideo() {
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } else {
        video.src = "/hero/baustelle.mp4";
        void video.play().catch(() => undefined);
      }
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <video className="hero__video" ref={film} poster="/hero/baustelle-poster.jpg" muted playsInline loop preload="none" aria-hidden="true" />
      <div className="hero__shade" aria-hidden="true" />
    </>
  );
}
