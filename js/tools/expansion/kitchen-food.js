import * as logic from '../../logic/expansion/kitchen-food.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'recipe-scaler': {
    actionLabel: 'Scale Quantity',
    fields: [
      { name: 'originalServings', label: 'Original Recipe Servings', defaultValue: 4, min: 0.25 },
      { name: 'targetServings', label: 'Target Servings', defaultValue: 10, min: 0.25 },
      { name: 'quantity', label: 'Ingredient Quantity', defaultValue: 250, min: 0 }
    ],
    run: (v) => {
      const r = logic.scaleRecipe(v);
      return {
        stats: [
          { label: 'Scale Multiplier', value: `${r.multiplier}×` },
          { label: 'Scaled Quantity', value: r.scaledQuantity }
        ]
      };
    }
  },
  'baking-unit-converter': {
    actionLabel: 'Convert Ingredient',
    fields: [
      { name: 'amount', label: 'Quantity', defaultValue: 2, min: 0 },
      { name: 'fromUnit', label: 'Unit', type: 'select', defaultValue: 'cup', options: [{ value: 'cup', label: 'Cups' }, { value: 'tbsp', label: 'Tablespoons' }, { value: 'tsp', label: 'Teaspoons' }, { value: 'ml', label: 'Milliliters (ml)' }, { value: 'g', label: 'Grams (g)' }] },
      { name: 'ingredient', label: 'Ingredient Density', type: 'select', defaultValue: 'all_purpose_flour', options: [{ value: 'all_purpose_flour', label: 'All-Purpose Flour' }, { value: 'granulated_sugar', label: 'Granulated Sugar' }, { value: 'brown_sugar', label: 'Brown Sugar (packed)' }, { value: 'butter', label: 'Butter' }, { value: 'water', label: 'Water / Milk' }, { value: 'oats', label: 'Rolled Oats' }, { value: 'rice_uncooked', label: 'Uncooked Rice' }] }
    ],
    run: (v) => {
      const r = logic.convertBakingUnit(v);
      return {
        stats: [
          { label: 'Grams', value: `${r.grams} g` },
          { label: 'Milliliters', value: `${r.ml} ml` },
          { label: 'Cups', value: r.cups },
          { label: 'Tablespoons', value: r.tbsp },
          { label: 'Teaspoons', value: r.tsp }
        ]
      };
    }
  },
  'oven-temperature-converter': {
    actionLabel: 'Convert Oven Temp',
    fields: [
      { name: 'temp', label: 'Temperature', defaultValue: 180, min: 50, max: 600 },
      { name: 'scale', label: 'Input Scale', type: 'select', defaultValue: 'C', options: [{ value: 'C', label: 'Celsius (°C Conventional)' }, { value: 'F', label: 'Fahrenheit (°F)' }, { value: 'fanC', label: 'Fan / Convection (°C)' }] }
    ],
    run: (v) => {
      const r = logic.convertOvenTemp(v);
      return {
        stats: [
          { label: 'Celsius', value: `${r.celsius} °C` },
          { label: 'Fahrenheit', value: `${r.fahrenheit} °F` },
          { label: 'Fan / Convection', value: `${r.fanCelsius} °C` },
          { label: 'UK Gas Mark', value: r.gasMark }
        ]
      };
    }
  },
  'coffee-ratio-calculator': {
    actionLabel: 'Calculate Brew',
    fields: [
      { name: 'mode', label: 'Solve For', type: 'select', defaultValue: 'coffeeToWater', options: [{ value: 'coffeeToWater', label: 'Water needed for Coffee (g)' }, { value: 'waterToCoffee', label: 'Coffee needed for Water (ml)' }] },
      { name: 'coffeeGrams', label: 'Coffee Grounds (g)', defaultValue: 18, min: 1 },
      { name: 'waterMl', label: 'Water Volume (ml)', defaultValue: 288, min: 10 },
      { name: 'ratio', label: 'Brew Ratio (1 : X)', defaultValue: 16, min: 1, max: 30 }
    ],
    run: (v) => {
      const r = logic.calcCoffeeRatio(v);
      return {
        stats: [
          { label: 'Coffee Grounds', value: `${r.coffeeGrams} g` },
          { label: 'Water', value: `${r.waterMl} ml` },
          { label: 'Ratio', value: r.ratioLabel }
        ]
      };
    }
  },
  'dough-hydration-calculator': {
    actionLabel: 'Calculate Hydration',
    fields: [
      { name: 'flourGrams', label: 'Total Flour (g)', defaultValue: 500, min: 1 },
      { name: 'waterGrams', label: 'Water (g)', defaultValue: 350, min: 0 },
      { name: 'saltGrams', label: 'Salt (g)', defaultValue: 10, min: 0 },
      { name: 'yeastGrams', label: 'Yeast / Levain (g)', defaultValue: 5, min: 0 }
    ],
    run: (v) => {
      const r = logic.calcDoughHydration(v);
      return {
        stats: [
          { label: 'Hydration %', value: `${r.hydrationPercent}%` },
          { label: 'Salt %', value: `${r.saltPercent}%` },
          { label: 'Total Dough Weight', value: `${r.totalWeight} g` }
        ]
      };
    }
  },
  'calorie-macro-splitter': {
    actionLabel: 'Split Macros',
    fields: [
      { name: 'calories', label: 'Daily Calories (kcal)', defaultValue: 2000, min: 500 },
      { name: 'proteinPct', label: 'Protein (%)', defaultValue: 30, min: 0, max: 100 },
      { name: 'carbPct', label: 'Carbs (%)', defaultValue: 40, min: 0, max: 100 },
      { name: 'fatPct', label: 'Fat (%)', defaultValue: 30, min: 0, max: 100 }
    ],
    run: (v) => {
      const r = logic.splitCalorieMacros(v);
      return {
        stats: [
          { label: 'Protein', value: `${r.proteinGrams} g` },
          { label: 'Carbohydrates', value: `${r.carbGrams} g` },
          { label: 'Fats', value: `${r.fatGrams} g` }
        ]
      };
    }
  },
  'protein-intake-calculator': {
    actionLabel: 'Calculate Protein',
    fields: [
      { name: 'weightKg', label: 'Body Weight (kg)', defaultValue: 70, min: 20 },
      { name: 'goal', label: 'Primary Goal', type: 'select', defaultValue: 'fitness', options: [{ value: 'sedentary', label: 'General Maintenance' }, { value: 'fitness', label: 'Active / General Fitness' }, { value: 'muscle', label: 'Muscle Gain' }, { value: 'fat_loss', label: 'Fat Loss (Lean Retention)' }] }
    ],
    run: (v) => {
      const r = logic.calcProteinIntake(v);
      return {
        stats: [
          { label: 'Daily Target Range', value: `${r.minGrams}–${r.maxGrams} g` },
          { label: 'Across 4 Meals', value: r.perMeal4 }
        ]
      };
    }
  },
  'roast-cooking-time-calculator': {
    actionLabel: 'Estimate Roast Time',
    fields: [
      { name: 'weightKg', label: 'Meat Weight (kg)', defaultValue: 2, min: 0.2 },
      { name: 'meatType', label: 'Cut Type', type: 'select', defaultValue: 'chicken', options: [{ value: 'chicken', label: 'Whole Chicken' }, { value: 'beef_medium', label: 'Beef Roast (Medium)' }, { value: 'pork', label: 'Pork Roast' }, { value: 'lamb', label: 'Lamb Leg' }] }
    ],
    run: (v) => {
      const r = logic.calcRoastTime(v);
      return {
        stats: [
          { label: 'Estimated Time', value: r.hoursAndMinutes },
          { label: 'Total Minutes', value: r.totalMinutes },
          { label: 'Safe Core Temp', value: `${r.targetInternalC} °C` }
        ],
        note: 'Always verify doneness with an instant-read food thermometer.'
      };
    }
  },
  'unit-price-grocery-comparator': {
    actionLabel: 'Compare Packs',
    fields: [
      { name: 'priceA', label: 'Pack A Price', defaultValue: 4.5, min: 0 },
      { name: 'sizeA', label: 'Pack A Size (g / ml)', defaultValue: 500, min: 0.01 },
      { name: 'priceB', label: 'Pack B Price', defaultValue: 7.8, min: 0 },
      { name: 'sizeB', label: 'Pack B Size (g / ml)', defaultValue: 1000, min: 0.01 }
    ],
    run: (v) => {
      const r = logic.compareGroceryUnitPrice(v);
      return {
        stats: [
          { label: 'Pack A / 100 units', value: r.per100A },
          { label: 'Pack B / 100 units', value: r.per100B },
          { label: 'Verdict', value: r.winner }
        ]
      };
    }
  },
  'party-food-quantity-calculator': {
    actionLabel: 'Estimate Quantities',
    fields: [
      { name: 'guests', label: 'Guest Count', defaultValue: 20, min: 1 },
      { name: 'hours', label: 'Event Duration (hours)', defaultValue: 3, min: 1, max: 12 }
    ],
    run: (v) => {
      const r = logic.calcPartyFoodQuantity(v);
      return {
        stats: [
          { label: 'Appetizer Pieces', value: r.appetizerPieces },
          { label: 'Main Course', value: `${r.mainCourseKg} kg` },
          { label: 'Sides / Salads', value: `${r.sidesKg} kg` },
          { label: 'Beverage Servings', value: r.drinksCount }
        ]
      };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
