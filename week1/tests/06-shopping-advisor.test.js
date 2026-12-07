import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "../06-shopping-advisor/src/app.js";
import {
  calculateBundleCost,
  checkStock,
  filterProducts,
  parseRamGB,
  searchProduct,
} from "../06-shopping-advisor/src/catalog.js";
import { createShoppingCustomTools } from "../06-shopping-advisor/src/tools.js";
import { postJson, withTestServer } from "./helpers.js";

describe("Assignment 06 — AI Shopping Advisor and Market Comparison Agent", () => {
  it("parses RAM safely and handles accessories without RAM", () => {
    assert.equal(parseRamGB("16GB"), 16);
    assert.equal(parseRamGB("8 GB"), 8);
    assert.equal(parseRamGB(undefined), null);
    assert.equal(parseRamGB("invalid"), null);
  });

  it("looks up products and stock deterministically including partial/ambiguous queries", () => {
    const mac = searchProduct("  macbook air ");
    assert.equal(mac.found, true);
    assert.equal(mac.product.price, 90000);
    assert.equal(mac.product.inStock, true);

    const unknown = searchProduct("iPad Pro");
    assert.equal(unknown.found, false);

    // Partial match across multiple items ("o" matches Lenovo, Vivobook, MacBook, Inspiron, Logitech, Keyboard)
    const multi = searchProduct("o");
    assert.equal(multi.found, true);
    assert.equal(multi.multipleMatches, true);
    assert.ok(multi.products.length > 1);

    const dellStock = checkStock("Dell Inspiron");
    assert.equal(dellStock.found, true);
    assert.equal(dellStock.stock, 0);
    assert.equal(dellStock.inStock, false);
    assert.equal(dellStock.availabilityStatus, "Out of stock");
  });

  it("filters by category, inclusive maxPrice (including 0), and minRamGB while exposing stock metadata", () => {
    // Calling with no arguments returns clean error instead of crashing
    assert.ok(filterProducts().error);

    // Inclusive maxPrice 60000 returns Lenovo (45k), ASUS (55k), and Dell (60k, out of stock)
    const under60k = filterProducts({ category: "laptops", maxPrice: 60000 });
    assert.equal(under60k.count, 3);
    assert.equal(under60k.inStockCount, 2);
    assert.equal(under60k.outOfStockCount, 1);

    // maxPrice: 0 is preserved as a valid bound (returns 0 items)
    const zeroBudget = filterProducts({ category: "laptop", maxPrice: 0 });
    assert.equal(zeroBudget.count, 0);

    // Unknown category includes availableCategories for agent recovery
    const unknownCat = filterProducts({ category: "tablets" });
    assert.equal(unknownCat.count, 0);
    assert.ok(unknownCat.availableCategories.includes("laptop"));

    // 16GB RAM within 60000 returns ASUS (in stock) and Dell (out of stock)
    const ram16 = filterProducts({
      category: "laptop",
      maxPrice: 60000,
      minRamGB: 16,
    });
    assert.equal(ram16.count, 2);
    const inStock16 = ram16.products.filter((p) => p.inStock);
    assert.equal(inStock16.length, 1);
    assert.equal(inStock16[0].name, "ASUS Vivobook");

    // Accessories without RAM excluded when minRamGB is specified, included when omitted
    assert.equal(filterProducts({ category: "accessories" }).count, 2);
    assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  });

  it("calculates bundle cost, aggregates duplicate-item stock, and skips budgetCheck on incomplete bundles (Bonus)", () => {
    // ASUS Vivobook (55000) + Logitech Mouse (1500) + Mechanical Keyboard (3500) = 60000 exact!
    const exactBundle = calculateBundleCost({
      items: [
        { productName: "ASUS Vivobook", quantity: 1 },
        { productName: "Logitech Mouse", quantity: 1 },
        { productName: "Mechanical Keyboard", quantity: 1 },
      ],
      budget: 60000,
    });
    assert.equal(exactBundle.valid, true);
    assert.equal(exactBundle.totalCost, 60000);
    assert.equal(exactBundle.allItemsInStock, true);
    assert.equal(exactBundle.budgetCheck.withinBudget, true);
    assert.equal(exactBundle.budgetCheck.remainingBudget, 0);

    // Duplicate MacBook Air entries (2 + 2 = 4 > stock 3) must fail aggregate stock sufficiency
    const dupStockBundle = calculateBundleCost({
      items: [
        { productName: "MacBook Air", quantity: 2 },
        { productName: "MacBook Air", quantity: 2 },
      ],
    });
    assert.equal(dupStockBundle.valid, true);
    assert.equal(dupStockBundle.lineItems.length, 1);
    assert.equal(dupStockBundle.lineItems[0].quantity, 4);
    assert.equal(dupStockBundle.allItemsInStock, false);
    assert.ok(dupStockBundle.stockIssues[0].includes("only 3 unit(s)"));

    // Incomplete bundle with missing product must NOT report withinBudget: true
    const incompleteBundle = calculateBundleCost({
      items: [
        { productName: "Logitech Mouse", quantity: 1 },
        { productName: "Webcam", quantity: 1 },
      ],
      budget: 5000,
    });
    assert.equal(incompleteBundle.valid, false);
    assert.deepEqual(incompleteBundle.missingProducts, ["Webcam"]);
    assert.equal(incompleteBundle.budgetCheck, null);

    // Ambiguous partial product name tracked in ambiguousProducts
    const ambiguousBundle = calculateBundleCost({
      items: [{ productName: "o", quantity: 1 }],
      budget: 100000,
    });
    assert.equal(ambiguousBundle.valid, false);
    assert.equal(ambiguousBundle.ambiguousProducts.length, 1);
    assert.equal(ambiguousBundle.budgetCheck, null);

    // Out-of-stock Dell Inspiron is flagged
    const oosBundle = calculateBundleCost({
      items: [{ productName: "Dell Inspiron", quantity: 1 }],
      budget: 60000,
    });
    assert.equal(oosBundle.allItemsInStock, false);
    assert.ok(oosBundle.stockIssues[0].includes("out of stock"));
  });

  it("invokes all 4 custom shopping tools with Zod validation and serves POST /shopping/chat", async () => {
    const tools = createShoppingCustomTools({ logger: () => {} });

    const searched = JSON.parse(
      await tools.searchProductTool.invoke({ productName: "MacBook Air" })
    );
    assert.equal(searched.product.price, 90000);

    const filtered = JSON.parse(
      await tools.filterProductsTool.invoke({
        category: "laptop",
        maxPrice: 60000,
        minRamGB: 16,
      })
    );
    assert.equal(filtered.count, 2);

    const stock = JSON.parse(
      await tools.checkStockTool.invoke({ productName: "Dell Inspiron" })
    );
    assert.equal(stock.inStock, false);

    const bundle = JSON.parse(
      await tools.calculateBundleCostTool.invoke({
        items: [
          { productName: "Lenovo IdeaPad", quantity: 1 },
          { productName: "Logitech Mouse", quantity: 1 },
        ],
        budget: 50000,
      })
    );
    assert.equal(bundle.totalCost, 46500);
    assert.equal(bundle.budgetCheck.withinBudget, true);

    // Negative maxPrice and invalid bundle quantity rejected by Zod
    await assert.rejects(async () => {
      await tools.filterProductsTool.invoke({ category: "laptop", maxPrice: -100 });
    });
    await assert.rejects(async () => {
      await tools.calculateBundleCostTool.invoke({
        items: [{ productName: "Logitech Mouse", quantity: 0 }],
      });
    });

    const app = createApp({
      handleChat: async (prompt) => {
        if (prompt === "ERROR") throw new Error("Upstream error");
        return "The ASUS Vivobook costs INR 55,000, has 16GB RAM, and is in stock.";
      },
    });

    await withTestServer(app, async (baseUrl) => {
      const ok = await postJson(baseUrl, "/shopping/chat", {
        prompt: "Recommend an available 16GB laptop within INR 60,000",
      });
      assert.equal(ok.status, 200);
      assert.ok(ok.body.response.includes("ASUS Vivobook"));

      const bad = await postJson(baseUrl, "/shopping/chat", { prompt: "" });
      assert.equal(bad.status, 400);

      const err = await postJson(baseUrl, "/shopping/chat", { prompt: "ERROR" });
      assert.equal(err.status, 502);
    });
  });
});
