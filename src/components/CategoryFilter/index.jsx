import "./index.css";

const CategoryFilter = ({ categories, value, onChange }) => {
  return (
    <div className="pl-category-filter">
      <label htmlFor="pl-category-select">Category</label>
      <select id="pl-category-select" value={value} onChange={onChange}>
        <option value="all">All Categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CategoryFilter;
