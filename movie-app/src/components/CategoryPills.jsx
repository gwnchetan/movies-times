import styles from "./CategoryPills.module.css";

const CATEGORIES = [
  "Trending",
  "Action",
  "Comedy",
  "Horror",
  "Romance",
  "Animation",
  "Sci-Fi",
  "Thriller",
];

function CategoryPills({ activeCategory, onCategoryChange }) {
  return (
    <section className={styles.wrapper}>
      <div className={styles.track}>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`${styles.pill} ${activeCategory === category ? styles.active : ""}`}
            onClick={() => onCategoryChange?.(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}

export default CategoryPills;
