export const STYLIN_CATEGORIES = [
  {
    name: "T-Shirts",
    slug: "T-Shirts",
    subtitle: "Heavyweight cotton & boxy fits",
    group: "topwear",
  },
  {
    name: "Shirts",
    slug: "Shirts",
    subtitle: "Tailored oxford, linen & overshirts",
    group: "topwear",
  },
  {
    name: "Jeans",
    slug: "Jeans",
    subtitle: "Structured selvedge & relaxed denim",
    group: "bottomwear",
  },
  {
    name: "Trousers",
    slug: "Trousers",
    subtitle: "Pleated wool & smart-casual chinos",
    group: "bottomwear",
  },
  {
    name: "Jackets",
    slug: "Jackets",
    subtitle: "Utility bombers & tailored outerwear",
    group: "topwear",
  },
  {
    name: "Hoodies",
    slug: "Hoodies",
    subtitle: "Loopback fleece & streetwear layers",
    group: "topwear",
  },
  {
    name: "Shoes",
    slug: "Shoes",
    subtitle: "Minimal leather sneakers & boots",
    group: "footwear",
  },
  {
    name: "Accessories",
    slug: "Accessories",
    subtitle: "Leather goods, watches & eyewear",
    group: "accessories",
  },
];

export const DEPARTMENT_GROUPS = {
  topwear: {
    label: "Top Wear",
    categories: ["T-Shirts", "Shirts", "Jackets", "Hoodies"],
    aliases: ["t-shirt", "tshirt", "tshirts", "shirt", "jacket", "hoodie", "sweatshirt", "polo", "top wear", "topwear", "tops", "kurta", "blazer", "coat", "sweater"],
  },
  bottomwear: {
    label: "Bottom Wear",
    categories: ["Jeans", "Trousers"],
    aliases: ["jean", "denim", "trouser", "pant", "pants", "chino", "chinos", "jogger", "joggers", "cargo", "cargos", "shorts", "bottom wear", "bottomwear", "bottoms"],
  },
  footwear: {
    label: "Footwear",
    categories: ["Shoes"],
    aliases: ["shoe", "sneaker", "sneakers", "boot", "boots", "loafer", "loafers", "sandal", "sandals", "slipper", "footwear"],
  },
};

export const getGroupForCategory = (categoryName) => {
  const normalized = String(categoryName || "").trim().toLowerCase();
  if (!normalized) return null;
  for (const [key, cfg] of Object.entries(DEPARTMENT_GROUPS)) {
    const exact = cfg.categories.map((c) => c.toLowerCase());
    if (exact.includes(normalized) || cfg.aliases.includes(normalized)) {
      return { key, label: cfg.label };
    }
  }
  return null;
};

export const matchesDepartmentGroup = (categoryName, groupKey) => {
  const cfg = DEPARTMENT_GROUPS[String(groupKey || "").trim().toLowerCase()];
  if (!cfg) return true;
  const normalized = String(categoryName || "").trim().toLowerCase();
  return (
    cfg.categories.some((c) => c.toLowerCase() === normalized) ||
    cfg.aliases.includes(normalized)
  );
};

export const ORDER_STATUSES = [
  "PLACED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];
