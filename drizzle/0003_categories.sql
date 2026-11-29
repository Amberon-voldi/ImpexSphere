-- Commodity categories (reference data). Existing rows are left untouched.
INSERT INTO "impexsphere"."categories" ("slug", "name", "blurb", "hue", "shape", "sort_order") VALUES
  ('turmeric',     'Turmeric',       'Fingers, bulbs and powder graded by curcumin.',               '#f0a81c', 'finger', 0),
  ('chillies',     'Dried Chillies', 'Stemmed, stemless, crushed and powder across heat grades.',   '#e0432b', 'pod',    1),
  ('cumin',        'Cumin Seed',     'Machine-cleaned and sortex cumin in export purities.',         '#a8743f', 'seed',   2),
  ('coriander',    'Coriander',      'Eagle, scooter and split grades for grinders and packers.',    '#b9a95a', 'round',  3),
  ('black-pepper', 'Black Pepper',   'Malabar and Tellicherry, garbled and ungarbled.',              '#6b5244', 'round',  4),
  ('cardamom',     'Cardamom',       'Green cardamom from Idukki, sized from 6 to 8 mm+.',           '#62a94f', 'pod',    5),
  ('fennel',       'Fennel Seed',    'Lucknowi and Singapore-quality sortexed fennel.',              '#8dbb5e', 'seed',   6),
  ('fenugreek',    'Fenugreek',      'Whole and powder, 99% purity for food processors.',            '#d1a13c', 'seed',   7),
  ('dry-ginger',   'Dry Ginger',     'Bleached and unbleached Cochin dry ginger.',                   '#d6b47c', 'finger', 8)
ON CONFLICT ("slug") DO NOTHING;
