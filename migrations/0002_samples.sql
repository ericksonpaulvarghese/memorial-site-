-- Three made-up sample memorials, one per faith, for the public site and ads.
-- These people are fictional.
INSERT INTO memorials (slug, full_name, tagline, birth_date, death_date, native_place, house_name, community, story, faith, opening_line, privacy, auto_approve, resting_place, timeline_json, dates_json, family_json, videos_json, is_sample)
VALUES
('sample-madhavan-nair', 'K. Madhavan Nair', 'Teacher, gardener, storyteller of Kottayam', '1938-04-14', '2024-08-02', 'Kidangoor, Kottayam', 'Thekkedathu House', 'Kidangoor Subramanya Temple',
 'Madhavan Mash taught mathematics at the village school for 34 years. Former students still stop by the house to say they learned fractions from him under the mango tree.

He woke at five every day to water his jasmine and pepper vines, and he never missed the Thrissur Pooram until his knees stopped him. In the evenings he told his grandchildren stories of the old tharavad, the floods of 1961, and how he cycled 14 km to college.',
 'hindu', 'Om Shanti', 'public', 1, 'Cremated at the tharavad, south garden. Ashes immersed at Thirunavaya.',
 '[{"year":"1938","text":"Born at Thekkedathu House, Kidangoor"},{"year":"1961","text":"Started teaching at Govt. UP School"},{"year":"1966","text":"Married Saraswathi Amma"},{"year":"1995","text":"Retired as headmaster"},{"year":"2024","text":"Passed away peacefully at home"}]',
 '[{"label":"16th day (Sanchayanam & rites)","date":"2024-08-17"},{"label":"Yearly shraddham (Karkidakam, Thiruvonam star)","date":"2025-07-28"}]',
 '[{"relation":"Wife","name":"Saraswathi Amma"},{"relation":"Son","name":"Rajeev M. Nair (Dubai)"},{"relation":"Daughter","name":"Latha Menon (Bengaluru)"},{"relation":"Grandchildren","name":"Arjun, Meera, Diya"}]',
 '[]', 1),
('sample-mariamma-joseph', 'Mariamma Joseph', 'Mother of five, nurse, the heart of Pala', '1941-12-08', '2023-11-19', 'Pala, Kottayam', 'Vadakkel House', 'St. Thomas Cathedral, Pala',
 'Ammachi worked as a nurse at the Pala general hospital for 30 years and delivered half the babies of the parish, or so the family likes to say.

She raised five children, sent two of them to nursing in the UK, and kept a Bible full of photos of every grandchild. Her achappam and Christmas cake recipes are still made every December in four countries.',
 'christian', 'Rest in peace', 'public', 0, 'Family tomb, St. Thomas Cathedral cemetery, Pala',
 '[{"year":"1941","text":"Born in Pala"},{"year":"1962","text":"Joined Pala General Hospital as a nurse"},{"year":"1964","text":"Married Joseph Vadakkel"},{"year":"1992","text":"Retired; started the parish prayer group"},{"year":"2023","text":"Called home to the Lord"}]',
 '[{"label":"41st day Mass","date":"2023-12-29"},{"label":"Yearly orma Mass","date":"2025-11-19"}]',
 '[{"relation":"Husband","name":"Joseph Vadakkel (late)"},{"relation":"Children","name":"Tomy, Sherly (UK), Bindu (UK), Jose, Ancy"},{"relation":"Grandchildren","name":"11 grandchildren"}]',
 '[]', 1),
('sample-abdul-rahman', 'P. Abdul Rahman', 'Trader, friend of everyone at Kozhikode beach', '1945-06-01', '2025-02-10', 'Kuttichira, Kozhikode', 'Puthiyapura House', 'Mishkal Mosque, Kuttichira',
 'Rahmanikka ran a spice shop on Big Bazaar Road for 45 years. He knew every customer by name and gave sweets to every child who came with their parents.

He went to the Gulf in 1974, came back in 1982, and spent the rest of his life helping young men from the area find work abroad. He loved Mappila songs, football and long walks on the beach after Isha prayers.',
 'muslim', 'Inna lillahi wa inna ilayhi raji''un', 'public', 1, 'Kabar at Kuttichira Juma Masjid',
 '[{"year":"1945","text":"Born in Kuttichira"},{"year":"1974","text":"Went to Dubai for work"},{"year":"1982","text":"Opened the spice shop on Big Bazaar Road"},{"year":"2010","text":"Performed Hajj with his wife"},{"year":"2025","text":"Returned to Allah"}]',
 '[{"label":"40th day prayers","date":"2025-03-21"},{"label":"Yearly remembrance","date":"2026-02-10"}]',
 '[{"relation":"Wife","name":"Fathima"},{"relation":"Sons","name":"Ashraf (Doha), Shameer"},{"relation":"Daughter","name":"Sajna"}]',
 '[]', 1);

INSERT INTO messages (memorial_id, author_name, relation, body, status) VALUES
((SELECT id FROM memorials WHERE slug='sample-madhavan-nair'), 'Suresh K.', 'Former student, batch of 1979', 'Mash taught me that maths is not about numbers but patience. I became an engineer because of him.', 'approved'),
((SELECT id FROM memorials WHERE slug='sample-madhavan-nair'), 'Meera', 'Granddaughter, Toronto', 'Achachan, I still remember the flood stories. I will tell them to my children.', 'approved'),
((SELECT id FROM memorials WHERE slug='sample-mariamma-joseph'), 'Sr. Lissy', 'Colleague at Pala hospital', 'The kindest nurse I ever worked with. She held every mother''s hand.', 'approved'),
((SELECT id FROM memorials WHERE slug='sample-abdul-rahman'), 'Nishad', 'Neighbour', 'Rahmanikka found me my first job in Sharjah. May Allah grant him Jannah.', 'approved');
