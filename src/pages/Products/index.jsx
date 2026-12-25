import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import CategoryFilter from "../../components/CategoryFilter";
import ProductCard from "../../components/ProductCard";

import {
  DEPARTMENT_GROUPS,
  STYLIN_CATEGORIES,
  matchesDepartmentGroup,
} from "../../constants/categories";
import { getProducts, getCategories } from "../../services/api";

import "./index.css";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || searchParams.get("cat") || "all";
  const group = (searchParams.get("group") || "").toLowerCase();
  const collection = searchParams.get("collection") || "";

  const [products, setProducts] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState(
    STYLIN_CATEGORIES.map((c) => c.name)
  );
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      try {
        const [prodData, catData] = await Promise.all([
          getProducts(),
          getCategories().catch(() => STYLIN_CATEGORIES.map((c) => c.name)),
        ]);
        if (active) {
          setProducts(Array.isArray(prodData) ? prodData : []);
          if (Array.isArray(catData) && catData.length > 0) {
            setCategoryOptions(catData);
          }
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load products");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      active = false;
    };
  }, []);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    next.delete("cat");
    if (key === "category" || key === "group") {
      next.delete("collection");
      if (key === "category") next.delete("group");
      if (key === "group") next.delete("category");
    }
    if (value && value !== "all") {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSortBy("");
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const catLower = category.trim().toLowerCase();

    let list = products.filter((p) => {
      const pCat = p.category?.toLowerCase() || "";
      const matchesSearch =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        pCat.includes(q) ||
        p.description?.toLowerCase().includes(q);

      const matchesCategory = catLower === "all" || pCat === catLower;

      const matchesGroup =
        !group || !DEPARTMENT_GROUPS[group] || matchesDepartmentGroup(pCat, group);

      const matchesCollection =
        !collection ||
        (collection === "trending" && p.isTrending) ||
        (collection === "bestsellers" && p.isBestSeller) ||
        (collection === "new-arrivals" && p.isNewArrival);

      return matchesSearch && matchesCategory && matchesGroup && matchesCollection;
    });

    if (sortBy === "price-low") {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-high") {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "rating-high") {
      list = [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => String(a.title).localeCompare(String(b.title)));
    }

    return list;
  }, [products, search, category, group, collection, sortBy]);

  const pageTitle =
    collection === "new-arrivals"
      ? "New Arrivals"
      : collection === "trending"
        ? "Trending Collection"
        : collection === "bestsellers"
          ? "Best Sellers"
          : DEPARTMENT_GROUPS[group]
            ? DEPARTMENT_GROUPS[group].label
            : category !== "all"
              ? category
              : "All Collections";

  const pillCategories = DEPARTMENT_GROUPS[group]
    ? STYLIN_CATEGORIES.filter((cat) =>
        DEPARTMENT_GROUPS[group].categories.includes(cat.name)
      )
    : STYLIN_CATEGORIES;

  return (
    <div className="container pl-products-page">
      <div className="page-intro">
        <span className="eyebrow">STYLIN Catalog</span>
        <h1>{pageTitle}</h1>
        <p>
          Refined menswear crafted for casual days, sharp evenings, and modern
          streetwear layering.
        </p>
      </div>

      {/* Category Pills */}
      <div className="pl-cat-pills" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          className={`pl-pill ${category.toLowerCase() === "all" && !collection && !group ? "is-active" : ""}`}
          onClick={() => updateParam("category", "all")}
        >
          All
        </button>
        {pillCategories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            className={`pl-pill ${category.toLowerCase() === cat.slug.toLowerCase() ? "is-active" : ""}`}
            onClick={() => updateParam("category", cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="pl-products-toolbar">
        <SearchBar
          value={search}
          onChange={(e) => updateParam("search", e.target.value)}
        />
        <CategoryFilter
          categories={categoryOptions}
          value={category}
          onChange={(e) => updateParam("category", e.target.value)}
        />
        <div className="pl-sort-box">
          <label htmlFor="pl-sort-select">Sort</label>
          <select
            id="pl-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating-high">Top Rated</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>

      <div className="pl-results-bar">
        <span>
          Showing <strong>{filteredProducts.length}</strong>{" "}
          {filteredProducts.length === 1 ? "piece" : "pieces"}
        </span>
        {(search || category.toLowerCase() !== "all" || group || collection || sortBy) && (
          <button type="button" className="pl-clear-link" onClick={clearFilters}>
            Reset Filters
          </button>
        )}
      </div>

      {error && <div className="pl-alert pl-mb">{error}</div>}

      {loading ? (
        <div className="page-loader">
          <Loader />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="pl-empty-state">
          <span className="eyebrow">No Matches</span>
          <h2>Nothing fits that filter right now.</h2>
          <p>Try broadening your search term or explore another category.</p>
          <button type="button" className="btn btn-primary" onClick={clearFilters}>
            View All Pieces
          </button>
        </div>
      ) : (
        <ul className="pl-products-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} value={product} />
          ))}
        </ul>
      )}
    </div>
  );
};

export default Products;
