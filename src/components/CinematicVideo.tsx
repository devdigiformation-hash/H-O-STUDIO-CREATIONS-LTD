import React, { useRef, useEffect, useState } from 'react';

interface CinematicVideoProps {
  id: string;
  mp4Src: string;
  webmSrc?: string;
  posterSrc: string;
  altText: string;
  priority?: boolean;
  objectFit?: 'cover' | 'contain';
  className?: string;
  ariaHidden?: boolean;
}

/**
 * Visibility-controlled native HTML5 video player.
 * - Starts automatically from 0s when entering the viewport
 * - Continues uninterrupted at natural speed while visible
 * - Holds final frame on completion until user leaves and re-enters
 * - Pauses and resets to 0s on viewport exit to conserve resources
 */
export const CinematicVideo: React.FC<CinematicVideoProps> = ({
  id,
  mp4Src,
  webmSrc,
  posterSrc,
  altText,
  priority = false,
  objectFit = 'cover',
  className = '',
  ariaHidden = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isVisibleRef = useRef<boolean>(false);
  const hasCompletedInViewRef = useRef<boolean>(false);
  const pendingPlayRef = useRef<boolean>(false);
  const initialObservationHandledRef = useRef<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setHasError(false);
  }, [mp4Src, webmSrc]);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video || hasError) return;

    isVisibleRef.current = false;
    hasCompletedInViewRef.current = false;
    pendingPlayRef.current = false;
    initialObservationHandledRef.current = false;

    // Enforce muted & inline flags imperatively for cross-browser autoplay compliance
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const attemptPlayFromStart = (allowSeamlessInitial: boolean) => {
      hasCompletedInViewRef.current = false;

      if (video.readyState === 0) {
        pendingPlayRef.current = true;
        if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) {
          try {
            video.load();
          } catch {
            // Ignore synchronous load error; source error listener handles failures
          }
        } else if (video.networkState === HTMLMediaElement.NETWORK_IDLE) {
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                pendingPlayRef.current = false;
              })
              .catch(() => {
                // Keep pendingPlayRef true so loadeddata/canplay retries cleanly
              });
          }
        }
        return;
      }

      pendingPlayRef.current = false;

      const alreadyStartingFromBeginning =
        allowSeamlessInitial && !video.paused && video.currentTime < 1.0;

      if (!alreadyStartingFromBeginning && Math.abs(video.currentTime) > 0.05) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore transient seek errors before metadata stabilizes
        }
      }

      if (video.paused || !alreadyStartingFromBeginning) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            if (err?.name === 'AbortError') return;
            // Retry once more when canplay fires if playback was temporarily deferred
            pendingPlayRef.current = true;
          });
        }
      }
    };

    const pauseAndReset = () => {
      pendingPlayRef.current = false;
      hasCompletedInViewRef.current = false;
      video.pause();

      if (video.readyState > 0 && video.currentTime > 0) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors on reset
        }
      }
    };

    const handleReadyToPlay = () => {
      if (
        isVisibleRef.current &&
        pendingPlayRef.current &&
        !hasCompletedInViewRef.current
      ) {
        pendingPlayRef.current = false;
        if (Math.abs(video.currentTime) > 0.05) {
          try {
            video.currentTime = 0;
          } catch {
            // Ignore transient seek errors
          }
        }
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Keep poster frame visible cleanly if browser strictly blocks autoplay
          });
        }
      }
    };

    const handlePlay = () => {
      if (initialObservationHandledRef.current && !isVisibleRef.current) {
        pauseAndReset();
      }
    };

    const handleEnded = () => {
      // Keep final frame visible while section remains in view
      hasCompletedInViewRef.current = true;
      pendingPlayRef.current = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const isFirstObservation = !initialObservationHandledRef.current;
          initialObservationHandledRef.current = true;

          if (!isVisibleRef.current) {
            // Require >= 35% visibility (or >= 240px) inside usable viewport before starting
            const shouldEnter =
              entry.isIntersecting &&
              (entry.intersectionRatio >= 0.35 ||
                entry.intersectionRect.height >= 240);

            if (shouldEnter) {
              isVisibleRef.current = true;
              attemptPlayFromStart(isFirstObservation && priority);
            } else if (isFirstObservation && (!video.paused || priority)) {
              // Ensure an autoPlay video does not start/continue running if loaded offscreen
              pauseAndReset();
            }
          } else {
            // Hysteresis exit threshold: fully outside usable viewport or < 8% remaining
            const shouldExit =
              !entry.isIntersecting || entry.intersectionRatio < 0.08;

            if (shouldExit) {
              isVisibleRef.current = false;
              pauseAndReset();
            }
          }
        }
      },
      {
        rootMargin: '-64px 0px -12px 0px',
        threshold: [0, 0.05, 0.08, 0.2, 0.35, 0.6],
      }
    );

    video.addEventListener('canplay', handleReadyToPlay);
    video.addEventListener('loadeddata', handleReadyToPlay);
    video.addEventListener('play', handlePlay);
    video.addEventListener('ended', handleEnded);
    observer.observe(container);

    return () => {
      observer.disconnect();
      video.removeEventListener('canplay', handleReadyToPlay);
      video.removeEventListener('loadeddata', handleReadyToPlay);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('ended', handleEnded);
      video.pause();
    };
  }, [mp4Src, webmSrc, priority, hasError]);

  const fitClass = objectFit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden w-full h-full bg-navy-950 flex items-center justify-center ${className}`}
    >
      {hasError ? (
        <img
          src={posterSrc}
          alt={ariaHidden ? '' : altText}
          aria-hidden={ariaHidden || undefined}
          className={`w-full h-full ${fitClass} block`}
        />
      ) : (
        <video
          ref={videoRef}
          data-video-id={id}
          autoPlay={priority}
          muted
          playsInline
          preload={priority ? 'auto' : 'metadata'}
          poster={posterSrc}
          aria-hidden={ariaHidden || undefined}
          aria-label={ariaHidden ? undefined : altText}
          onError={(e) => {
            // Only handle errors on the video element itself; ignore child <source> errors so WebM fallback works
            if (e.target === e.currentTarget) {
              setHasError(true);
            }
          }}
          className={`w-full h-full ${fitClass} block`}
        >
          <source
            src={mp4Src}
            type="video/mp4"
            onError={!webmSrc ? () => setHasError(true) : undefined}
          />
          {webmSrc && (
            <source
              src={webmSrc}
              type="video/webm"
              onError={() => setHasError(true)}
            />
          )}
        </video>
      )}
    </div>
  );
};
