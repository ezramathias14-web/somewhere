UPDATE moods SET name = 'Slow Mornings' WHERE slug = 'slow-morning';
--> statement-breakpoint
UPDATE moods SET name = 'Quiet Corners', description = 'The corners where Jakarta turns itself down: a garden museum behind a gate, a fountain square under old trees, a bookshop the size of a living room. Low crowds, soft light, room to breathe.' WHERE slug = 'quiet-escape';
--> statement-breakpoint
UPDATE moods SET name = 'Somewhere to Think', tagline = 'Room to hear yourself think.', description = 'Places that give a thought room to finish — counter seats, reading rooms, galleries, and cafés where nobody minds a table for one with a book on it and an idea half-formed.', sort_order = 2 WHERE slug = 'solo-time';
--> statement-breakpoint
UPDATE moods SET sort_order = 3 WHERE slug = 'creative-energy';
--> statement-breakpoint
UPDATE moods SET name = 'A Little Escape', description = 'A few hours out of the ordinary, without leaving the city: markets to wander, gardens to sit in, museums to get lost in — a slower gear, whenever the week has earned one.', sort_order = 4 WHERE slug = 'weekend-reset';
--> statement-breakpoint
UPDATE moods SET name = 'After Hours', description = 'Courtyards, live-music rooms, market floors, and big welcoming cafés after dark — the places where a plan for one drink becomes the whole evening, in the best way.', sort_order = 5 WHERE slug = 'social-hours';
--> statement-breakpoint
DELETE FROM moods WHERE slug IN ('romantic-evening', 'outdoor-adventure');
--> statement-breakpoint
UPDATE places SET moods = '["quiet-escape","weekend-reset","solo-time"]' WHERE slug = 'taman-suropati';
--> statement-breakpoint
UPDATE places SET moods = '["creative-energy","solo-time","social-hours"]' WHERE slug = 'dialogue-artspace';
--> statement-breakpoint
UPDATE places SET moods = '["quiet-escape","weekend-reset","solo-time"]' WHERE slug = 'museum-di-tengah-kebun';
--> statement-breakpoint
UPDATE places SET moods = '["social-hours"]' WHERE slug = 'cafe-batavia';
--> statement-breakpoint
UPDATE places SET moods = '["weekend-reset","creative-energy"]' WHERE slug = 'museum-fatahillah';
--> statement-breakpoint
UPDATE places SET moods = '["creative-energy","weekend-reset"]' WHERE slug = 'toko-merah';
--> statement-breakpoint
UPDATE places SET moods = '["slow-morning","quiet-escape","solo-time"]' WHERE slug = 'pantjoran-tea-house';
--> statement-breakpoint
UPDATE places SET moods = '["social-hours","slow-morning"]' WHERE slug = 'le-quartier';
