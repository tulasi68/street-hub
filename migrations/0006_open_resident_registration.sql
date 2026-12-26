ALTER TABLE users ADD COLUMN floor TEXT NOT NULL DEFAULT '';
UPDATE users SET status='approved' WHERE role='resident' AND status='pending';
DELETE FROM units WHERE id NOT IN (SELECT unit_id FROM users WHERE unit_id IS NOT NULL);
