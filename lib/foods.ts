import type { Block } from './types.ts';

// Typical amounts for a common serving, rounded. Brands vary, so the app tells
// her to go by the label and lets her save her own blocks.
const f = (id: string, name: string, serving: string, protein: number, calories: number): Block => ({
  id, name, serving, protein, calories,
});

export const STARTER_BLOCKS: Block[] = [
  f('eggs', 'Eggs', '2 large', 12, 140),
  f('greek-yogurt', 'Greek yogurt', '3/4 cup', 17, 100),
  f('protein-shake', 'Protein shake', '1 scoop', 25, 120),
  f('chicken', 'Chicken breast', '4 oz cooked', 35, 185),
  f('salmon', 'Salmon', '4 oz cooked', 25, 235),
  f('tofu', 'Firm tofu', '4 oz', 12, 100),
  f('lentils', 'Lentils', '1 cup cooked', 18, 230),
  f('cottage-cheese', 'Cottage cheese', '1/2 cup', 12, 90),
  f('tuna', 'Tuna', '1 small can', 26, 120),
  f('turkey', 'Deli turkey', '3 oz', 15, 90),
  f('shrimp', 'Shrimp', '4 oz cooked', 27, 110),
  f('beef', 'Lean ground beef', '4 oz cooked', 29, 245),
  f('tempeh', 'Tempeh', '3 oz', 17, 165),
  f('edamame', 'Edamame', '1/2 cup shelled', 9, 95),
  f('chickpeas', 'Chickpeas', '1/2 cup', 7, 135),
  f('black-beans', 'Black beans', '1/2 cup', 7, 115),
  f('protein-bar', 'Protein bar', '1 bar', 20, 200),
  f('cheese-stick', 'Cheese stick', '1 stick', 7, 80),
  f('peanut-butter', 'Peanut butter', '2 tbsp', 7, 190),
  f('almonds', 'Almonds', '1 oz handful', 6, 165),
  f('milk', 'Milk', '1 cup', 8, 120),
  f('soy-milk', 'Soy milk', '1 cup', 7, 80),
  f('oatmeal', 'Oatmeal', '1/2 cup dry', 5, 150),
  f('toast', 'Whole-grain toast', '1 slice', 4, 80),
  f('quinoa', 'Quinoa', '1 cup cooked', 8, 220),
  f('rice', 'Rice', '1 cup cooked', 4, 205),
];
