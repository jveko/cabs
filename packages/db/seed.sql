-- Local dev seed. Applied with `bun run db:seed` (wrangler d1 execute --local).
DELETE FROM participants;
DELETE FROM activities;
DELETE FROM users;

INSERT INTO users (id, name, avatar_url) VALUES
  ('u_alice', 'Alice', NULL),
  ('u_bima', 'Bima', NULL),
  ('u_citra', 'Citra', NULL),
  ('u_dewa', 'Dewa', NULL);

INSERT INTO activities (id, host_id, title, description, category, location_name, starts_at, ends_at, capacity, status) VALUES
  ('a_run', 'u_alice', 'Sunday morning 10k', 'Easy pace, coffee after.', 'running', 'GBK Senayan', (unixepoch('now', '+3 days') * 1000), NULL, 8, 'open'),
  ('a_hike', 'u_bima', 'Gunung Gede day hike', 'Bring 2L of water and a rain jacket.', 'hiking', 'Cibodas trailhead', (unixepoch('now', '+10 days') * 1000), (unixepoch('now', '+10 days', '+9 hours') * 1000), 6, 'open'),
  ('a_gig', 'u_citra', 'Indie night at the park', 'Looking for 2 more people to share a ride.', 'concert', 'Taman Ismail Marzuki', (unixepoch('now', '+5 days') * 1000), NULL, 3, 'open'),
  ('a_futsal', 'u_dewa', 'Futsal 5v5', 'Need a full squad, all levels.', 'football', 'Futsal Arena Kemang', (unixepoch('now', '+1 days') * 1000), NULL, 10, 'open'),
  ('a_old', 'u_alice', 'Last month''s board game night', '', 'boardgames', 'Kopi Kenangan', (unixepoch('now', '-20 days') * 1000), NULL, 5, 'open');

INSERT INTO participants (activity_id, user_id) VALUES
  ('a_run', 'u_bima'),
  ('a_run', 'u_citra'),
  ('a_gig', 'u_alice'),
  ('a_gig', 'u_dewa'),
  ('a_futsal', 'u_alice');
