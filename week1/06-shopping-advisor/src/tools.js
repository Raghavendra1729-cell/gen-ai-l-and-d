import { TavilySearch } from "@langchain/tavily";
import { tool } from "langchain";
import { z } from "zod";
import { AVAILABLE_CATEGORIES } from "./data.js";
import {
  calculateBundleCost,
  checkStock,
  filterProducts,
  searchProduct,
} from "./catalog.js";

export const searchProductSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(1, "productName must not be empty")
    .describe("Exact or partial name of the product in our store catalog"),
});

export const filterProductsSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, "category must not be empty")
    .describe(
      `Product category to filter (${AVAILABLE_CATEGORIES.join(", ")})`
    ),
  maxPrice: z
    .number()
    .finite("maxPrice must be finite")
    .nonnegative("maxPrice must be non-negative")
    .optional()
    .describe("Optional inclusive maximum price in INR"),
  minRamGB: z
    .number()
    .finite("minRamGB must be finite")
    .positive("minRamGB must be positive")
    .optional()
    .describe("Optional minimum RAM in GB (e.g., 8 or 16)"),
});

export const checkStockSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(1, "productName must not be empty")
    .describe("Name of the product whose store availability should be checked"),
});

export const calculateBundleCostSchema = z.object({
  items: z
    .array(
      z.object({
        productName: z.string().trim().min(1).describe("Store product name"),
        quantity: z
          .number()
          .int()
          .min(1, "quantity must be at least 1")
          .max(1000, "quantity must be at most 1000")
          .default(1)
          .describe("Quantity of this product (integer 1-1000)"),
      })
    )
    .min(1, "At least one item is required")
    .describe("Selected store products and quantities to bundle"),
  budget: z
    .number()
    .finite()
    .nonnegative()
    .optional()
    .describe("Optional total budget in INR to check against the combined cost"),
});

export function createShoppingCustomTools({ logger = console.log } = {}) {
  const searchProductTool = tool(
    async ({ productName }) => {
      logger("[06-shopping-advisor][TOOL] search_product called:", { productName });
      const result = searchProduct(productName);
      logger("[06-shopping-advisor][TOOL] search_product result:", result);
      return JSON.stringify(result);
    },
    {
      name: "search_product",
      description:
        "Retrieve a single product's internal store price (INR), RAM specification, category, and stock count by product name.",
      schema: searchProductSchema,
    }
  );

  const filterProductsTool = tool(
    async ({ category, maxPrice, minRamGB }) => {
      logger("[06-shopping-advisor][TOOL] filter_products called:", {
        category,
        maxPrice: maxPrice ?? null,
        minRamGB: minRamGB ?? null,
      });
      const result = filterProducts({ category, maxPrice, minRamGB });
      logger("[06-shopping-advisor][TOOL] filter_products result:", {
        count: result.count,
        inStockCount: result.inStockCount,
        outOfStockCount: result.outOfStockCount,
      });
      return JSON.stringify(result);
    },
    {
      name: "filter_products",
      description:
        "Filter internal store products by category, optional inclusive maxPrice (INR), and optional minRamGB. Returns all matching products along with their stock status.",
      schema: filterProductsSchema,
    }
  );

  const checkStockTool = tool(
    async ({ productName }) => {
      logger("[06-shopping-advisor][TOOL] check_stock called:", { productName });
      const result = checkStock(productName);
      logger("[06-shopping-advisor][TOOL] check_stock result:", result);
      return JSON.stringify(result);
    },
    {
      name: "check_stock",
      description:
        "Check whether a specific product is currently in stock or out of stock in our internal store.",
      schema: checkStockSchema,
    }
  );

  const calculateBundleCostTool = tool(
    async ({ items, budget }) => {
      logger("[06-shopping-advisor][TOOL] calculate_bundle_cost called:", {
        items,
        budget: budget ?? null,
      });
      const result = calculateBundleCost({ items, budget });
      logger("[06-shopping-advisor][TOOL] calculate_bundle_cost result:", result);
      return JSON.stringify(result);
    },
    {
      name: "calculate_bundle_cost",
      description:
        "Bonus tool: Deterministically calculate the combined INR price of multiple selected store products with quantities, verify stock sufficiency, and check whether the bundle fits within an optional budget.",
      schema: calculateBundleCostSchema,
    }
  );

  return {
    searchProductTool,
    filterProductsTool,
    checkStockTool,
    calculateBundleCostTool,
    customTools: [
      searchProductTool,
      filterProductsTool,
      checkStockTool,
      calculateBundleCostTool,
    ],
  };
}

export function createExternalSearchTool() {
  return new TavilySearch({
    tavilyApiKey: process.env.TAVILY_API_KEY,
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
  });
}
