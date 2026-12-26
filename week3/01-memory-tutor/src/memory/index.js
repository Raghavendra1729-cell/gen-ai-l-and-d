import { createArrayMemory } from "./array.js";
import { createMapMemory } from "./map.js";
import { createStatelessMemory } from "./stateless.js";

const stages = {
  stateless: createStatelessMemory,
  array: createArrayMemory,
  map: createMapMemory,
};

export function createMemory(mode = "map") {
  if (!Object.hasOwn(stages, mode)) {
    throw new Error(`MEMORY_MODE must be one of: ${Object.keys(stages).join(", ")}`);
  }
  return stages[mode]();
}
