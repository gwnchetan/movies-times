import styles from "./SkeletonLoader.module.css";

function SkeletonLoader({ variant = "card" }) {
  const variantClass = variant === "hero" ? styles.hero : styles.card;
  return <div className={`${styles.skeleton} ${variantClass}`} aria-hidden="true" />;
}

export default SkeletonLoader;
