-- =====================================================================
-- Hasiru Agricultural Equipment Rental Platform - Seed Data
-- Run AFTER database/schema.sql:
--   mysql -u root -p hasiru_db < database/seed.sql
--
-- Demo credentials (all passwords are "Password@123"):
--   Admin:           admin@hasiru.in
--   Equipment Owner: ravi@gkvk.in
--   Equipment Owner: suresh@uddurkaval.in
--   Equipment Owner: mohan@doddaballapura.in
--   Equipment Owner: anjali@dalasanuru.in
--   Farmer:          kiran@farmer.in
--   Farmer:          deepa@farmer.in
--
-- Note: The bcrypt hash below is for "Password@123" (10 salt rounds):
--   $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- =====================================================================

USE hasiru_db;

-- ---------------------------------------------------------------------
-- 1. chc_centres
-- ---------------------------------------------------------------------
INSERT IGNORE INTO chc_centres
  (chc_id, centre_name, address, district, state, latitude, longitude, contact_number, map_link, distance_label, image_url, operating_hours)
VALUES
  (14, 'GKVK', 'GKVK Campus, Bengaluru Rural', 'Bengaluru Rural', 'Karnataka', 13.0815000, 77.5795000, '080-23330153', 'https://maps.app.goo.gl/8NBNHyEzyCWnifh59', '3 km away', '/images/gkvk_ch_centre.png', '6:00 AM - 6:00 PM'),
  (15, 'Uddurkaval', 'Uddurkaval, Bengaluru Rural', 'Bengaluru Rural', 'Karnataka', 13.1520000, 77.4980000, '080-23330154', 'https://maps.app.goo.gl/z9tUBEy8GwkWbifZ9', '8 km away', '/images/uddurkaval_ch_centre.png', '6:00 AM - 6:00 PM'),
  (16, 'Doddaballapura', 'Doddaballapura, Bengaluru Rural', 'Bengaluru Rural', 'Karnataka', 13.2927000, 77.5390000, '080-23330155', 'https://www.google.com/maps/search/Primary+Health+Cent', '12 km away', '/images/dodballapura_ch_centre.jpg', '6:00 AM - 6:00 PM'),
  (20, 'Dalasanuru', 'Dalasanuru, Karnataka', 'Kolar', 'Karnataka', 13.1367000, 78.1292000, 'Contact Local Authority', 'https://share.google/6z8m6XfwmRBCPcAue', 'Local', '/images/dalasanuru_ch_centre.png', '6:00 AM - 6:00 PM');

-- ---------------------------------------------------------------------
-- 2. equipment_categories
-- ---------------------------------------------------------------------
INSERT IGNORE INTO equipment_categories (category_id, category_name, description)
VALUES
  (1, 'Tractor', 'Heavy-duty utility and farming tractors for ploughing, hauling, and towing.'),
  (2, 'Harvester', 'Combine and crop-specific harvesters for efficient grain and paddy harvesting.'),
  (3, 'Seed Drill', 'Precision seed drills and multi-crop planters for uniform sowing.'),
  (4, 'Rotavator', 'Rotary tillers and heavy-duty rotavators for soil preparation.'),
  (5, 'Sprayer', 'Boom and power sprayers for crop protection and nutrient application.');

-- ---------------------------------------------------------------------
-- 3. users (Password@123 hashed with bcrypt)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO users (user_id, name, email, phone, password_hash, role, address, chc_id)
VALUES
  (1, 'Hasiru Admin', 'admin@hasiru.in', '+91 90000 00001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin', 'Bengaluru, Karnataka', 14),
  (2, 'Ravi Kumar', 'ravi@gkvk.in', '+91 94488 12345', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Equipment Owner', 'GKVK Campus, Bengaluru Rural', 14),
  (3, 'Suresh Patil', 'suresh@uddurkaval.in', '+91 98450 67890', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Equipment Owner', 'Uddurkaval, Bengaluru Rural', 15),
  (4, 'Mohan Reddy', 'mohan@doddaballapura.in', '+91 99000 54321', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Equipment Owner', 'Doddaballapura, Bengaluru Rural', 16),
  (5, 'Anjali Hegde', 'anjali@dalasanuru.in', '+91 81234 56789', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Equipment Owner', 'Dalasanuru, Karnataka', 20),
  (6, 'Kiran Gowda', 'kiran@farmer.in', '+91 98801 11223', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Farmer', 'Hesaraghatta, Bengaluru Rural', 14),
  (7, 'Deepa Nair', 'deepa@farmer.in', '+91 97400 44556', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Farmer', 'Yelahanka, Bengaluru Rural', 15);

-- ---------------------------------------------------------------------
-- 4. equipment
-- ---------------------------------------------------------------------
INSERT IGNORE INTO equipment
  (equipment_id, owner_id, chc_id, category_id, equipment_name, description, brand, model_number, equipment_type, rental_price, price_unit, image_url, availability_status, location)
VALUES
  (101, 2, 14, 1, 'Mahindra 575DI Tractor', 'Reliable 45 HP tractor ideal for ploughing, tilling, and trailer haulage.', 'Mahindra', '575DI', 'Utility Tractor', 600.00, 'hour', '/images/mahindra_575di.png', 'available', '5 km away'),
  (102, 3, 15, 1, 'John Deere 5105 Tractor', 'Fuel-efficient 40 HP tractor with high torque for multi-purpose farm work.', 'John Deere', '5105', 'Utility Tractor', 750.00, 'hour', '/images/john_deere_5105.png', 'available', '8 km away'),
  (103, 4, 16, 1, 'Swaraj 744FE Tractor', 'Sturdy 48 HP tractor suited for heavy agricultural implements.', 'Swaraj', '744FE', 'Utility Tractor', 550.00, 'hour', '/images/swaraj_744fe.png', 'available', '12 km away'),
  (201, 5, 20, 2, 'Claas Crop Tiger 30', 'Multi-crop combine harvester suitable for paddy, wheat, and soybean.', 'Claas', 'Crop Tiger 30 Terra Trac', 'Multi-crop combine harvester', 1800.00, 'hour', '/images/claas_crop_tiger.png', 'available', '15 km away'),
  (202, 2, 14, 2, 'Kubota DC-68G-HK', 'High-output paddy combine harvester with minimal grain loss.', 'Kubota', 'DC-68G-HK', 'Paddy combine harvester', 2000.00, 'hour', '/images/kubota_dc68g.png', 'available', '20 km away'),
  (301, 3, 15, 3, 'Fieldking Seed Drill FKSD-9', '9-tyne precision seed drill for even row spacing and germination.', 'Fieldking', 'FKSD-9', 'Seed Drill', 400.00, 'hour', '/images/fieldking_seed_drill.png', 'available', '6 km away'),
  (302, 4, 16, 3, 'Fieldking Multi Crop FKMSD-13', '13-tyne multi-crop seed drill suitable for varied seed sizes.', 'Fieldking', 'FKMSD-13', 'Multi Crop Seed Drill', 500.00, 'hour', '/images/fieldking_seed_drill.png', 'available', '10 km away'),
  (401, 5, 20, 4, 'Fieldking Rotary Tiller', 'Compact rotary tiller for quick seedbed preparation.', 'Fieldking', 'FKRTMG-145', 'Rotary Tiller', 450.00, 'hour', '/images/fieldking_rotary_tiller.png', 'available', '9 km away'),
  (402, 2, 14, 4, 'Fieldking Heavy Duty Rotavator', 'Heavy-duty rotavator engineered for tough soil conditions.', 'Fieldking', 'FKRTMG-175', 'Heavy Duty Rotavator', 550.00, 'hour', '/images/fieldking_heavy_duty_rotavator.png', 'available', '14 km away');

-- ---------------------------------------------------------------------
-- 5. rental_requests
-- ---------------------------------------------------------------------
INSERT IGNORE INTO rental_requests
  (request_id, equipment_id, requester_id, start_date, end_date, rental_duration, total_price, request_status)
VALUES
  (1, 101, 6, '2026-12-26', '2026-12-26', 4, 2400.00, 'accepted'),
  (2, 202, 6, '2026-12-28', '2026-12-29', 6, 12000.00, 'pending'),
  (3, 301, 7, '2026-12-27', '2026-12-27', 3, 1200.00, 'pending');

-- ---------------------------------------------------------------------
-- 6. equipment_reviews
-- ---------------------------------------------------------------------
INSERT IGNORE INTO equipment_reviews (review_id, equipment_id, user_id, rating, comment)
VALUES
  (1, 101, 6, 5, 'Well-maintained tractor and delivered on time.'),
  (2, 102, 7, 4, 'Smooth engine and very fuel efficient.'),
  (3, 301, 6, 5, 'Even seed distribution across the entire plot.');
