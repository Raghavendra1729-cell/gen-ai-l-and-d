import { AVAILABLE_CATEGORIES, CURRENCY, products } from "./data.js";

const CATEGORY_ALIASES = Object.freeze({
  laptop: "laptop",
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  accessory: "accessories",
  accessories: "accessories",
  peripheral: "accessories",
  peripherals: "accessories",
});

function formatProduct(product) {
  return {
    ...product,
    currency: CURRENCY,
    ramGB: parseRamGB(product.ram),
    inStock: product.stock > 0,
    availabilityStatus: product.stock > 0 ? "In stock" : "Out of stock",
  };
}

/**
 * Safely parses a RAM string like "16GB" or "8 GB" into a numeric GB value.
 * Returns null for accessories or entries without a valid RAM specification.
 */
export function parseRamGB(ramValue) {
  if (typeof ramValue !== "string") return null;
  const match = ramValue.trim().match(/^(\d+(?:\.\d+)?)\s*gb$/i);
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Deterministic internal product lookup by normalized name (exact match first,
 * then partial substring match).
 */
export function searchProduct(productName, catalog = products) {
  const normalized =
    typeof productName === "string"
      ? productName.trim().toLowerCase().replace(/\s+/g, " ")
      : "";

  if (!normalized) {
    return {
      found: false,
      query: productName ?? "",
      availableProducts: catalog.map((p) => p.name),
      message: "Product name must be a non-empty string.",
    };
  }

  const exact = catalog.find((p) => p.name.toLowerCase() === normalized);
  if (exact) {
    return {
      found: true,
      product: formatProduct(exact),
    };
  }

  const partialMatches = catalog.filter((p) =>
    p.name.toLowerCase().includes(normalized)
  );
  if (partialMatches.length === 1) {
    return {
      found: true,
      product: formatProduct(partialMatches[0]),
    };
  }
  if (partialMatches.length > 1) {
    return {
      found: true,
      multipleMatches: true,
      products: partialMatches.map(formatProduct),
    };
  }

  return {
    found: false,
    query: productName.trim(),
    availableProducts: catalog.map((p) => p.name),
    message: `No product matching "${productName.trim()}" was found in the internal store catalog.`,
  };
}

/**
 * Deterministic catalog filter by category, inclusive maxPrice (INR), and optional minRamGB.
 * Returns matching items including stock metadata so callers can disclose out-of-stock products
 * while avoiding recommending them as immediately purchasable.
 */
export function filterProducts(
  { category, maxPrice, minRamGB } = {},
  catalog = products
) {
  const rawCategory =
    typeof category === "string" ? category.trim().toLowerCase() : "";
  const canonicalCategory = CATEGORY_ALIASES[rawCategory] ?? rawCategory;

  if (!canonicalCategory) {
    return {
      error: "category must be a non-empty string.",
      availableCategories: [...AVAILABLE_CATEGORIES],
      count: 0,
      products: [],
    };
  }

  if (
    maxPrice !== undefined &&
    (typeof maxPrice !== "number" || !Number.isFinite(maxPrice) || maxPrice < 0)
  ) {
    return {
      error: "maxPrice must be a non-negative finite number.",
      count: 0,
      products: [],
    };
  }

  if (
    minRamGB !== undefined &&
    (typeof minRamGB !== "number" || !Number.isFinite(minRamGB) || minRamGB <= 0)
  ) {
    return {
      error: "minRamGB must be a positive finite number.",
      count: 0,
      products: [],
    };
  }

  const matches = catalog
    .filter((product) => {
      if (product.category.toLowerCase() !== canonicalCategory) {
        return false;
      }
      if (maxPrice !== undefined && product.price > maxPrice) {
        return false;
      }
      if (minRamGB !== undefined) {
        const ramGB = parseRamGB(product.ram);
        if (ramGB === null || ramGB < minRamGB) {
          return false;
        }
      }
      return true;
    })
    .map(formatProduct);

  const inStockCount = matches.filter((p) => p.inStock).length;
  const outOfStockCount = matches.length - inStockCount;
  const categoryKnown = catalog.some(
    (p) => p.category.toLowerCase() === canonicalCategory
  );

  return {
    currency: CURRENCY,
    filters: {
      category: canonicalCategory,
      maxPrice: maxPrice ?? null,
      minRamGB: minRamGB ?? null,
    },
    count: matches.length,
    inStockCount,
    outOfStockCount,
    products: matches,
    ...(categoryKnown ? {} : { availableCategories: [...AVAILABLE_CATEGORIES] }),
    message:
      matches.length === 0
        ? "No store products matched the specified filters."
        : undefined,
  };
}

/**
 * Checks store inventory for a specific product.
 */
export function checkStock(productName, catalog = products) {
  const lookup = searchProduct(productName, catalog);
  if (!lookup.found) {
    return {
      found: false,
      query: productName,
      inStock: false,
      message: lookup.message,
      availableProducts: lookup.availableProducts,
    };
  }

  if (lookup.multipleMatches) {
    return {
      found: true,
      multipleMatches: true,
      items: lookup.products.map((p) => ({
        name: p.name,
        stock: p.stock,
        inStock: p.inStock,
        availabilityStatus: p.availabilityStatus,
      })),
    };
  }

  const p = lookup.product;
  return {
    found: true,
    name: p.name,
    stock: p.stock,
    inStock: p.inStock,
    availabilityStatus: p.availabilityStatus,
    price: p.price,
    currency: CURRENCY,
  };
}

/**
 * Bonus: Deterministically computes combined cost of multiple selected products
 * with quantities, aggregates duplicate items before checking stock sufficiency,
 * separates ambiguous vs missing products, and checks an optional budget only
 * when all requested items resolve cleanly.
 */
export function calculateBundleCost({ items, budget } = {}, catalog = products) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      valid: false,
      error: "items must be a non-empty array of { productName, quantity }.",
    };
  }

  if (
    budget !== undefined &&
    (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0)
  ) {
    return {
      valid: false,
      error: "budget must be a non-negative finite number.",
    };
  }

  const aggregated = new Map();
  const missingProducts = [];
  const ambiguousProducts = [];

  for (const entry of items) {
    const quantity = entry?.quantity ?? 1;
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000) {
      return {
        valid: false,
        error: `Quantity for "${entry?.productName ?? ""}" must be an integer between 1 and 1000.`,
      };
    }

    const lookup = searchProduct(entry?.productName, catalog);
    if (!lookup.found) {
      missingProducts.push(entry?.productName ?? "");
      continue;
    }

    if (lookup.multipleMatches) {
      ambiguousProducts.push({
        query: entry?.productName ?? "",
        candidates: lookup.products.map((p) => p.name),
      });
      continue;
    }

    const p = lookup.product;
    const existing = aggregated.get(p.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      aggregated.set(p.id, { product: p, quantity });
    }
  }

  const lineItems = [];
  const stockIssues = [];
  let totalCost = 0;

  for (const { product: p, quantity } of aggregated.values()) {
    const subtotal = p.price * quantity;
    totalCost += subtotal;

    if (!p.inStock) {
      stockIssues.push(`${p.name} is out of stock (0 available).`);
    } else if (quantity > p.stock) {
      stockIssues.push(
        `${p.name} has only ${p.stock} unit(s) in stock (requested ${quantity}).`
      );
    }

    lineItems.push({
      name: p.name,
      unitPrice: p.price,
      quantity,
      subtotal,
      stock: p.stock,
      inStock: p.inStock,
    });
  }

  const completeBundle =
    missingProducts.length === 0 && ambiguousProducts.length === 0;

  const result = {
    valid: completeBundle,
    currency: CURRENCY,
    lineItems,
    totalCost,
    allItemsInStock: completeBundle && stockIssues.length === 0,
    missingProducts,
    ambiguousProducts,
    stockIssues,
  };

  if (budget !== undefined) {
    if (!completeBundle) {
      result.budgetCheck = null;
      result.budgetCheckSkippedReason =
        "Budget check skipped because one or more requested products were missing or ambiguous.";
    } else {
      const difference = budget - totalCost;
      result.budgetCheck = {
        budget,
        withinBudget: difference >= 0,
        remainingBudget: Math.max(0, difference),
        exceedsBudgetBy: Math.max(0, -difference),
      };
    }
  }

  return result;
}
