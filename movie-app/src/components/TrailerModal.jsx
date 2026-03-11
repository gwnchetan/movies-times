import { useEffect } from "react";
import styles from "./TrailerModal.module.css";

function TrailerModal({ videoKey, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.backdrop} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close trailer">
          X
        </button>

        {videoKey ? (
          <div className={styles.videoWrap}>
            <iframe
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&origin=${window.location.origin}`}
              title="Movie Trailer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : (
          <div className={styles.fallback}>
            <p>Trailer not available</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrailerModal;
