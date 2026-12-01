ALTER TABLE "impexsphere"."categories" ADD COLUMN "category_group" text DEFAULT 'spices' NOT NULL;--> statement-breakpoint
-- Dry fruits & nuts exported from India. Existing rows are left untouched.
INSERT INTO "impexsphere"."categories" ("slug", "name", "blurb", "hue", "shape", "sort_order", "category_group") VALUES
  ('cashew',          'Cashew Kernels',         'W180 to W450, splits, butts and pieces from Kerala, Goa, Karnataka, Maharashtra and Odisha.', '#e9c98f', 'cashew',  100, 'dry_fruits'),
  ('raisins',         'Raisins',                'Green, black and golden raisins from Nashik, Sangli and Vijayapura.',                         '#9a6a3a', 'raisin',  101, 'dry_fruits'),
  ('walnuts',         'Walnuts',                'Kashmiri walnuts in shell and kernels (light halves, quarters, pieces).',                      '#b88a5a', 'walnut',  102, 'dry_fruits'),
  ('almonds',         'Almonds',                'Kashmiri and Mamra almonds, in shell and kernels.',                                            '#c58c5c', 'almond',  103, 'dry_fruits'),
  ('makhana',         'Makhana (Fox Nuts)',     'Mithila makhana from Bihar: graded by size, raw, roasted and flavoured.',                      '#f1e6cf', 'puff',    104, 'dry_fruits'),
  ('groundnuts',      'Groundnuts (Peanuts)',   'HPS bold, Java and blanched kernels from Gujarat, Rajasthan and Andhra Pradesh.',              '#d9a877', 'almond',  105, 'dry_fruits'),
  ('dried-apricots',  'Dried Apricots',         'Sun-dried apricots from Ladakh, whole and kernels.',                                           '#f0a04b', 'round',   106, 'dry_fruits'),
  ('dry-coconut',     'Dry Coconut & Copra',    'Copra cups, ball copra and desiccated coconut from Kerala, Tamil Nadu and Karnataka.',         '#e8dcc6', 'chunk',   107, 'dry_fruits'),
  ('chironji',        'Chironji (Charoli)',     'Charoli kernels from Madhya Pradesh, Chhattisgarh and Jharkhand.',                             '#b98b57', 'seed',    108, 'dry_fruits'),
  ('dried-figs',      'Dried Figs (Anjeer)',    'Sun-dried figs, whole and sliced.',                                                            '#8a5a7a', 'round',   109, 'dry_fruits')
ON CONFLICT ("slug") DO NOTHING;
