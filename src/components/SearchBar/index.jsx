import { SearchIcon } from "../Header/icons";
import "./index.css";

const SearchBar = ({ value, onChange, placeholder = "Search pieces, brands, categories..." }) => {
  return (
    <div className="pl-search-bar">
      <SearchIcon />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label="Search products"
      />
    </div>
  );
};

export default SearchBar;
