-- Neighbourhood listings supplied by the StreetHub admin.
-- Seeded shops start closed until their real-world details are verified.
ALTER TABLE stores ADD COLUMN phone TEXT NOT NULL DEFAULT '';
ALTER TABLE stores ADD COLUMN opening_hours TEXT NOT NULL DEFAULT '';
ALTER TABLE stores ADD COLUMN description TEXT NOT NULL DEFAULT '';

INSERT INTO store_categories(id,name,emoji,active) VALUES
 ('pharmacy','Medical shops','💊',1),('clinic','Clinics','🏥',1),('haircut','Hair cutting shops','💇',1),
 ('beauty','Beauty parlour','💅',1),('vegetables','Vegetable vendors','🥬',1),('grocery','Provision stores','🛒',1),
 ('temple','Temple','🛕',1),('sweets','Sweet Stop','🍬',1),('bakery','Bakery','🥐',1),('brewery','Brewery','🍺',1),
 ('resort','Resort','🏖️',1),('tailor','Tailor','🧵',1),('coffee','Coffee shop','☕',1),('optical','Optical stores','👓',1)
ON CONFLICT(id) DO UPDATE SET name=excluded.name,emoji=excluded.emoji,active=1;

INSERT OR IGNORE INTO stores(id,vendor_id,name,category_id,address,is_open,description) VALUES
 ('seed-brahmi-medical-store',NULL,'Brahmi Medical Store','pharmacy','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-lifecare-medical-store',NULL,'Lifecare Medical Store','pharmacy','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-apollo-pharmacy',NULL,'Apollo Pharmacy','pharmacy','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-karthik-medical-store',NULL,'Karthik Medical Store','pharmacy','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-neo-smiles-dental-clinic',NULL,'Neo Smiles Dental Clinic','clinic','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-bhimambika-clinic',NULL,'Bhimambika Clinic','clinic','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-dr-sharma-clinic',NULL,'Dr. Sharma Clinic','clinic','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-dr-tiwari-clinic',NULL,'Dr. Tiwari Clinic','clinic','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-bushra',NULL,'Bushra','haircut','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-sharada-beauty-parlour',NULL,'Sharada Beauty Parlour','beauty','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-halli-thora',NULL,'Halli Thora','vegetables','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-fresh-square',NULL,'Fresh Square','grocery','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-mangalore-stores',NULL,'Mangalore Stores','grocery','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-venkateshwara-temple',NULL,'Venkateshwara Temple','temple','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-bikaner-sweets',NULL,'Bikaner Sweets','sweets','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-delicious-bakery',NULL,'Delicious Bakery','bakery','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-blr',NULL,'BLR','brewery','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-holiday-village',NULL,'Holiday Village','resort','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-hegde-tailor',NULL,'Hegde Tailor','tailor','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-malgudi',NULL,'Malgudi','coffee','',0,'Neighbourhood listing. Admin to confirm details.'),
 ('seed-lenskart',NULL,'Lenskart','optical','',0,'Neighbourhood listing. Admin to confirm details.');
