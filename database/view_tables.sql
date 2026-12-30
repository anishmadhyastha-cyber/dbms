-- =====================================================================
-- Hasiru DBMS Demo - Clean Formatted Table Views
-- Usage inside MariaDB:
--   SOURCE database/view_tables.sql;
-- =====================================================================

USE hasiru_db;

SELECT '=== 1. USERS ===' AS section;
SELECT
  user_id AS id,
  name,
  email,
  role,
  phone,
  chc_id
FROM users
ORDER BY user_id;

SELECT '=== 2. CHC CENTRES ===' AS section;
SELECT
  chc_id AS id,
  centre_name,
  district,
  state,
  contact_number
FROM chc_centres
ORDER BY chc_id;

SELECT '=== 3. EQUIPMENT CATEGORIES ===' AS section;
SELECT
  category_id AS id,
  category_name,
  LEFT(description, 50) AS description
FROM equipment_categories
ORDER BY category_id;

SELECT '=== 4. EQUIPMENT ===' AS section;
SELECT
  equipment_id AS id,
  equipment_name AS name,
  category_id AS cat,
  chc_id AS chc,
  owner_id AS owner,
  rental_price AS price,
  price_unit AS unit,
  availability_status AS status,
  LEFT(COALESCE(location, ''), 20) AS location
FROM equipment
ORDER BY equipment_id DESC;

SELECT '=== 5. RENTAL REQUESTS ===' AS section;
SELECT
  request_id AS id,
  equipment_id AS eq_id,
  requester_id AS req_by,
  start_date,
  end_date,
  rental_duration AS dur,
  total_price AS total,
  request_status AS status
FROM rental_requests
ORDER BY request_id DESC;

SELECT '=== 6. EQUIPMENT REVIEWS ===' AS section;
SELECT
  review_id AS id,
  equipment_id AS eq_id,
  user_id,
  rating,
  LEFT(COALESCE(comment, ''), 45) AS comment
FROM equipment_reviews
ORDER BY review_id DESC;

SELECT '=== JOIN: FULL EQUIPMENT VIEW ===' AS section;
SELECT
  e.equipment_id AS id,
  e.equipment_name AS name,
  c.category_name AS category,
  u.name AS owner,
  COALESCE(ch.centre_name, 'N/A') AS chc,
  CONCAT('Rs.', e.rental_price, '/', e.price_unit) AS rate,
  e.availability_status AS status
FROM equipment e
JOIN equipment_categories c ON c.category_id = e.category_id
JOIN users u ON u.user_id = e.owner_id
LEFT JOIN chc_centres ch ON ch.chc_id = e.chc_id
ORDER BY e.equipment_id DESC;
