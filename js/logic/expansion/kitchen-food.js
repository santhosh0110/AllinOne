/**
 * Pure logic for Subcategory 3: Kitchen & Food (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function scaleRecipe({ originalServings, targetServings, quantity }) {
  const orig = reqNum(originalServings, 'Original servings', { min: 0.25, max: 500 });
  const target = reqNum(targetServings, 'Target servings', { min: 0.25, max: 1000 });
  const qty = reqNum(quantity, 'Ingredient quantity', { min: 0, max: 100000 });
  const multiplier = Number((target / orig).toFixed(4));
  const scaledQuantity = Number((qty * multiplier).toFixed(3));
  return { multiplier, scaledQuantity };
}

const INGREDIENT_GRAMS_PER_CUP = {
  water: 236.6,
  all_purpose_flour: 120,
  granulated_sugar: 200,
  brown_sugar: 213,
  butter: 227,
  oats: 90,
  rice_uncooked: 185
};

export function convertBakingUnit({ amount, fromUnit = 'cup', ingredient = 'all_purpose_flour' }) {
  const amt = reqNum(amount, 'Amount', { min: 0, max: 100000 });
  const gramsPerCup = INGREDIENT_GRAMS_PER_CUP[ingredient] || 120;
  let cups;
  if (fromUnit === 'cup') cups = amt;
  else if (fromUnit === 'tbsp') cups = amt / 16;
  else if (fromUnit === 'tsp') cups = amt / 48;
  else if (fromUnit === 'ml') cups = amt / 236.588;
  else if (fromUnit === 'g') cups = amt / gramsPerCup;
  else throw new Error('Unsupported baking unit.');

  return {
    grams: Number((cups * gramsPerCup).toFixed(1)),
    ml: Number((cups * 236.588).toFixed(1)),
    cups: Number(cups.toFixed(3)),
    tbsp: Number((cups * 16).toFixed(2)),
    tsp: Number((cups * 48).toFixed(2))
  };
}

export function convertOvenTemp({ temp, scale = 'C' }) {
  const val = reqNum(temp, 'Oven temperature', { min: 50, max: 600 });
  let c;
  if (scale === 'C') c = val;
  else if (scale === 'F') c = (val - 32) * (5 / 9);
  else if (scale === 'fanC') c = val + 20;
  else throw new Error('Unsupported oven scale.');

  const f = c * (9 / 5) + 32;
  const fanC = Math.max(0, c - 20);
  const gasMark = c < 135 ? 'Low' : Math.max(1, Math.min(10, Math.round((c - 121) / 14)));
  return {
    celsius: Math.round(c),
    fahrenheit: Math.round(f),
    fanCelsius: Math.round(fanC),
    gasMark: String(gasMark)
  };
}

export function calcCoffeeRatio({ coffeeGrams = 18, ratio = 16, mode = 'coffeeToWater', waterMl = 288 }) {
  const r = reqNum(ratio, 'Brew ratio (1:X)', { min: 1, max: 30 });
  if (mode === 'coffeeToWater') {
    const cg = reqNum(coffeeGrams, 'Coffee grounds (g)', { min: 1, max: 1000 });
    return { coffeeGrams: Number(cg.toFixed(1)), waterMl: Math.round(cg * r), ratioLabel: `1:${r}` };
  }
  const wm = reqNum(waterMl, 'Water (ml)', { min: 10, max: 10000 });
  return { coffeeGrams: Number((wm / r).toFixed(1)), waterMl: Math.round(wm), ratioLabel: `1:${r}` };
}

export function calcDoughHydration({ flourGrams = 500, waterGrams = 350, saltGrams = 10, yeastGrams = 5 }) {
  const flour = reqNum(flourGrams, 'Flour (g)', { min: 1, max: 100000 });
  const water = reqNum(waterGrams, 'Water (g)', { min: 0, max: 100000 });
  const salt = reqNum(saltGrams, 'Salt (g)', { min: 0, max: 5000 });
  const yeast = reqNum(yeastGrams, 'Yeast/Starter (g)', { min: 0, max: 50000 });
  const hydrationPercent = Number(((water / flour) * 100).toFixed(1));
  const saltPercent = Number(((salt / flour) * 100).toFixed(2));
  const totalWeight = Number((flour + water + salt + yeast).toFixed(1));
  return { hydrationPercent, saltPercent, totalWeight };
}

export function splitCalorieMacros({ calories = 2000, proteinPct = 30, carbPct = 40, fatPct = 30 }) {
  const cal = reqNum(calories, 'Daily calories', { min: 500, max: 10000 });
  const p = reqNum(proteinPct, 'Protein %', { min: 0, max: 100 });
  const c = reqNum(carbPct, 'Carbs %', { min: 0, max: 100 });
  const f = reqNum(fatPct, 'Fat %', { min: 0, max: 100 });
  if (Math.abs(p + c + f - 100) > 0.1) throw new Error('Macro percentages must sum to 100%.');
  return {
    proteinGrams: Math.round((cal * (p / 100)) / 4),
    carbGrams: Math.round((cal * (c / 100)) / 4),
    fatGrams: Math.round((cal * (f / 100)) / 9)
  };
}

export function calcProteinIntake({ weightKg = 70, goal = 'fitness' }) {
  const w = reqNum(weightKg, 'Body weight (kg)', { min: 20, max: 300 });
  const multipliers = { sedentary: [0.8, 1.0], fitness: [1.4, 1.8], muscle: [1.6, 2.2], fat_loss: [1.8, 2.2] };
  const [low, high] = multipliers[goal] || multipliers.fitness;
  return {
    minGrams: Math.round(w * low),
    maxGrams: Math.round(w * high),
    perMeal4: `${Math.round((w * low) / 4)}–${Math.round((w * high) / 4)} g`
  };
}

export function calcRoastTime({ weightKg = 2, meatType = 'chicken' }) {
  const w = reqNum(weightKg, 'Weight (kg)', { min: 0.2, max: 25 });
  const rates = {
    chicken: { minPerKg: 45, baseMin: 20, internalC: 74 },
    beef_medium: { minPerKg: 45, baseMin: 15, internalC: 60 },
    pork: { minPerKg: 55, baseMin: 20, internalC: 63 },
    lamb: { minPerKg: 50, baseMin: 20, internalC: 63 }
  };
  const cfg = rates[meatType] || rates.chicken;
  const totalMinutes = Math.round(w * cfg.minPerKg + cfg.baseMin);
  return {
    totalMinutes,
    hoursAndMinutes: `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
    targetInternalC: cfg.internalC
  };
}

export function compareGroceryUnitPrice({ priceA, sizeA, priceB, sizeB }) {
  const pA = reqNum(priceA, 'Item A price', { min: 0, max: 1e7 });
  const sA = reqNum(sizeA, 'Item A size (g/ml/count)', { min: 0.01, max: 1e7 });
  const pB = reqNum(priceB, 'Item B price', { min: 0, max: 1e7 });
  const sB = reqNum(sizeB, 'Item B size (g/ml/count)', { min: 0.01, max: 1e7 });
  const per100A = Number(((pA / sA) * 100).toFixed(2));
  const per100B = Number(((pB / sB) * 100).toFixed(2));
  const winner = per100A === per100B ? 'Equal unit value' : (per100A < per100B ? 'Item A is cheaper per unit' : 'Item B is cheaper per unit');
  return { per100A, per100B, winner };
}

export function calcPartyFoodQuantity({ guests = 20, hours = 3 }) {
  const g = Math.round(reqNum(guests, 'Guest count', { min: 1, max: 5000 }));
  const h = reqNum(hours, 'Event hours', { min: 1, max: 12 });
  return {
    appetizerPieces: Math.ceil(g * Math.min(8, 3 + h)),
    mainCourseKg: Number((g * 0.25).toFixed(1)),
    sidesKg: Number((g * 0.18).toFixed(1)),
    drinksCount: Math.ceil(g * (1 + h * 0.75))
  };
}
