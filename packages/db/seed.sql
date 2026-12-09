-- Local dev seed. Applied with `bun run db:seed` (wrangler d1 execute --local).
-- User ids are fixed UUIDs; sign in as them with the dev identity (`dev_user=u_bima`), which
-- matches `auth_id`. Keep in sync with the mock in packages/api/src/mock.ts.
DELETE FROM join_requests;
DELETE FROM participants;
DELETE FROM activities;
DELETE FROM users;

INSERT INTO users (id, auth_id, name, avatar_emoji, gender, birth_place, birth_date, bio, interests) VALUES
  ('00000000-0000-4000-8000-00000000000a', 'u_alice', 'Alice', '🏃', 'female', 'Jakarta', (unixepoch('1995-04-12') * 1000), 'Weekend runner, board game nerd.', '["running","boardgames"]'),
  ('00000000-0000-4000-8000-00000000000b', 'u_bima', 'Bima', '🥾', 'male', 'Bandung', (unixepoch('1993-09-30') * 1000), 'Mountains every month.', '["hiking","camping"]'),
  ('00000000-0000-4000-8000-00000000000c', 'u_citra', 'Citra', '🎸', 'female', 'Surabaya', (unixepoch('1997-01-05') * 1000), '', '["concert","festival"]'),
  ('00000000-0000-4000-8000-00000000000d', 'u_dewa', 'Dewa', '⚽', 'male', 'Denpasar', (unixepoch('1996-07-21') * 1000), 'Futsal on Fridays.', '["football","basketball"]');

INSERT INTO activities (id, host_id, title, description, category, location_name, starts_at, ends_at, capacity, status) VALUES
  ('a_run', '00000000-0000-4000-8000-00000000000a', 'Sunday morning 10k', 'Easy pace, coffee after.', 'running', 'GBK Senayan', (unixepoch('now', '+3 days') * 1000), NULL, 8, 'open'),
  ('a_hike', '00000000-0000-4000-8000-00000000000b', 'Gunung Gede day hike', 'Bring 2L of water and a rain jacket.', 'hiking', 'Cibodas trailhead', (unixepoch('now', '+10 days') * 1000), (unixepoch('now', '+10 days', '+9 hours') * 1000), 6, 'open'),
  ('a_gig', '00000000-0000-4000-8000-00000000000c', 'Indie night at the park', 'Looking for 2 more people to share a ride.', 'concert', 'Taman Ismail Marzuki', (unixepoch('now', '+5 days') * 1000), NULL, 3, 'open'),
  ('a_futsal', '00000000-0000-4000-8000-00000000000d', 'Futsal 5v5', 'Need a full squad, all levels.', 'football', 'Futsal Arena Kemang', (unixepoch('now', '+1 days') * 1000), NULL, 10, 'open'),
  ('a_old', '00000000-0000-4000-8000-00000000000a', 'Last month''s board game night', '', 'boardgames', 'Kopi Kenangan', (unixepoch('now', '-20 days') * 1000), NULL, 5, 'open');

INSERT INTO participants (activity_id, user_id) VALUES
  ('a_run', '00000000-0000-4000-8000-00000000000b'),
  ('a_run', '00000000-0000-4000-8000-00000000000c'),
  ('a_gig', '00000000-0000-4000-8000-00000000000a'),
  ('a_gig', '00000000-0000-4000-8000-00000000000d'),
  ('a_futsal', '00000000-0000-4000-8000-00000000000a');

-- Every participant joined through an approved request; Dewa is still waiting on the 10k.
INSERT INTO join_requests (activity_id, user_id, status, message, decided_at)
SELECT activity_id, user_id, 'approved', NULL, joined_at FROM participants;

INSERT INTO join_requests (activity_id, user_id, status, message) VALUES
  ('a_run', '00000000-0000-4000-8000-00000000000d', 'pending', 'Boleh ikut?');
