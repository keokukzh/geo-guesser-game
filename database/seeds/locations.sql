-- GeoGuessr Sample Locations Seed Data
-- Curated locations with verified Street View coverage
-- Each location includes difficulty 1-5 (1=easy, 5=hardest)
-- ============================================
-- EASY LOCATIONS (Difficulty 1) - Famous landmarks
-- ============================================
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Eiffel Tower, Paris
    (
        uuid_generate_v4(),
        48.8584,
        2.2945,
        'France',
        1,
        ARRAY ['Famous tower', 'European capital', 'Romantic city']
    ),
    -- Times Square, New York
    (
        uuid_generate_v4(),
        40.7580,
        -73.9855,
        'United States',
        1,
        ARRAY ['Broadway signs', 'Yellow taxis', 'Skyscrapers']
    ),
    -- Big Ben, London
    (
        uuid_generate_v4(),
        51.5007,
        -0.1246,
        'United Kingdom',
        1,
        ARRAY ['Clock tower', 'Parliament', 'Thames river']
    ),
    -- Sydney Opera House
    (
        uuid_generate_v4(),
        -33.8568,
        151.2153,
        'Australia',
        1,
        ARRAY ['Harbor view', 'Iconic roof', 'Southern hemisphere']
    ),
    -- Colosseum, Rome
    (
        uuid_generate_v4(),
        41.8902,
        12.4922,
        'Italy',
        1,
        ARRAY ['Ancient arena', 'Roman architecture', 'Historic center']
    ),
    -- Shibuya Crossing, Tokyo
    (
        uuid_generate_v4(),
        35.6595,
        139.7003,
        'Japan',
        1,
        ARRAY ['Busy crossing', 'Neon signs', 'Japanese text']
    ),
    -- Brandenburg Gate, Berlin
    (
        uuid_generate_v4(),
        52.5163,
        13.3777,
        'Germany',
        1,
        ARRAY ['Historic gate', 'German capital', 'Neo-classical']
    ),
    -- Golden Gate Bridge, San Francisco
    (
        uuid_generate_v4(),
        37.8199,
        -122.4783,
        'United States',
        1,
        ARRAY ['Red bridge', 'California coast', 'Bay area']
    ),
    -- Christ the Redeemer, Rio
    (
        uuid_generate_v4(),
        -22.9519,
        -43.2105,
        'Brazil',
        1,
        ARRAY ['Mountain statue', 'South America', 'Tropical']
    ),
    -- Red Square, Moscow
    (
        uuid_generate_v4(),
        55.7539,
        37.6208,
        'Russia',
        1,
        ARRAY ['Colorful cathedral', 'Cyrillic text', 'Historic square']
    );
-- ============================================
-- MEDIUM LOCATIONS (Difficulty 2) - Recognizable cities
-- ============================================
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Amsterdam canals
    (
        uuid_generate_v4(),
        52.3676,
        4.9041,
        'Netherlands',
        2,
        ARRAY ['Canals', 'Bicycles', 'Dutch architecture']
    ),
    -- Barcelona beach
    (
        uuid_generate_v4(),
        41.3797,
        2.1886,
        'Spain',
        2,
        ARRAY ['Mediterranean', 'Gothic quarter', 'Catalan signs']
    ),
    -- Vienna center
    (
        uuid_generate_v4(),
        48.2082,
        16.3738,
        'Austria',
        2,
        ARRAY ['Classical buildings', 'German text', 'Elegant streets']
    ),
    -- Prague old town
    (
        uuid_generate_v4(),
        50.0874,
        14.4213,
        'Czech Republic',
        2,
        ARRAY ['Medieval architecture', 'Astronomical clock', 'River Vltava']
    ),
    -- Stockholm waterfront
    (
        uuid_generate_v4(),
        59.3293,
        18.0686,
        'Sweden',
        2,
        ARRAY ['Scandinavian design', 'Islands', 'Swedish text']
    ),
    -- Singapore Marina Bay
    (
        uuid_generate_v4(),
        1.2838,
        103.8591,
        'Singapore',
        2,
        ARRAY ['Modern skyline', 'Tropical', 'English signs']
    ),
    -- Dubai Marina
    (
        uuid_generate_v4(),
        25.0753,
        55.1336,
        'United Arab Emirates',
        2,
        ARRAY ['Skyscrapers', 'Desert climate', 'Arabic text']
    ),
    -- Cape Town waterfront
    (
        uuid_generate_v4(),
        -33.9076,
        18.4173,
        'South Africa',
        2,
        ARRAY ['Table Mountain', 'Harbor', 'African city']
    ),
    -- Buenos Aires center
    (
        uuid_generate_v4(),
        -34.6037,
        -58.3816,
        'Argentina',
        2,
        ARRAY ['Wide avenues', 'Spanish text', 'European style']
    ),
    -- Toronto downtown
    (
        uuid_generate_v4(),
        43.6532,
        -79.3832,
        'Canada',
        2,
        ARRAY ['CN Tower visible', 'Multicultural', 'North American']
    );
-- ============================================
-- HARD LOCATIONS (Difficulty 3) - Generic cities
-- ============================================
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Lyon, France
    (
        uuid_generate_v4(),
        45.7640,
        4.8357,
        'France',
        3,
        ARRAY ['Provincial city', 'French signs', 'Historic']
    ),
    -- Munich, Germany
    (
        uuid_generate_v4(),
        48.1351,
        11.5820,
        'Germany',
        3,
        ARRAY ['Bavarian', 'German text', 'Traditional']
    ),
    -- Melbournde suburb
    (
        uuid_generate_v4(),
        -37.8136,
        144.9631,
        'Australia',
        3,
        ARRAY ['Southern hemisphere', 'English signs', 'Urban']
    ),
    -- Seoul street
    (
        uuid_generate_v4(),
        37.5665,
        126.9780,
        'South Korea',
        3,
        ARRAY ['Korean text', 'Modern city', 'Asian']
    ),
    -- Warsaw, Poland
    (
        uuid_generate_v4(),
        52.2297,
        21.0122,
        'Poland',
        3,
        ARRAY ['Eastern Europe', 'Rebuilt city', 'Polish text']
    ),
    -- Osaka, Japan  
    (
        uuid_generate_v4(),
        34.6937,
        135.5023,
        'Japan',
        3,
        ARRAY ['Japanese text', 'Urban', 'Commercial']
    ),
    -- São Paulo, Brazil
    (
        uuid_generate_v4(),
        -23.5505,
        -46.6333,
        'Brazil',
        3,
        ARRAY ['Huge city', 'Portuguese text', 'South American']
    ),
    -- Istanbul, Turkey
    (
        uuid_generate_v4(),
        41.0082,
        28.9784,
        'Turkey',
        3,
        ARRAY ['Mosques', 'Turkish text', 'Bridge continent']
    ),
    -- Bangkok, Thailand
    (
        uuid_generate_v4(),
        13.7563,
        100.5018,
        'Thailand',
        3,
        ARRAY ['Thai script', 'Tropical', 'Buddhist temples']
    ),
    -- Mexico City
    (
        uuid_generate_v4(),
        19.4326,
        -99.1332,
        'Mexico',
        3,
        ARRAY ['Spanish text', 'High altitude', 'Historic center']
    );
-- ============================================
-- EXPERT LOCATIONS (Difficulty 4) - Small towns/suburbs
-- ============================================
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Small town France
    (
        uuid_generate_v4(),
        47.3220,
        5.0415,
        'France',
        4,
        ARRAY ['Provincial France', 'Village', 'French countryside']
    ),
    -- Rural Germany
    (
        uuid_generate_v4(),
        49.4521,
        11.0767,
        'Germany',
        4,
        ARRAY ['German village', 'Countryside', 'Traditional']
    ),
    -- New Zealand town
    (
        uuid_generate_v4(),
        -43.5321,
        172.6362,
        'New Zealand',
        4,
        ARRAY ['Oceania', 'English text', 'Southern hemisphere']
    ),
    -- Norwegian fjord town
    (
        uuid_generate_v4(),
        60.4720,
        6.5500,
        'Norway',
        4,
        ARRAY ['Fjord', 'Scandinavian', 'Mountains']
    ),
    -- Portuguese village
    (
        uuid_generate_v4(),
        39.7436,
        -8.8071,
        'Portugal',
        4,
        ARRAY ['Portuguese text', 'Iberian', 'Historic']
    ),
    -- Chilean town
    (
        uuid_generate_v4(),
        -33.4489,
        -70.6693,
        'Chile',
        4,
        ARRAY ['Andes', 'Spanish text', 'South American']
    ),
    -- Irish countryside
    (
        uuid_generate_v4(),
        53.2707,
        -9.0568,
        'Ireland',
        4,
        ARRAY ['Green landscape', 'English/Irish signs', 'Atlantic']
    ),
    -- Croatian coast
    (
        uuid_generate_v4(),
        43.5081,
        16.4402,
        'Croatia',
        4,
        ARRAY ['Adriatic', 'Mediterranean', 'Historic']
    ),
    -- Icelandic town
    (
        uuid_generate_v4(),
        64.1466,
        -21.9426,
        'Iceland',
        4,
        ARRAY ['Nordic', 'Volcanic landscape', 'Isolated']
    ),
    -- Estonian town
    (
        uuid_generate_v4(),
        59.4370,
        24.7536,
        'Estonia',
        4,
        ARRAY ['Baltic', 'Northern Europe', 'Historic']
    );
-- ============================================
-- MASTER LOCATIONS (Difficulty 5) - Remote/unusual
-- ============================================
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Faroe Islands
    (
        uuid_generate_v4(),
        62.0079,
        -6.7746,
        'Faroe Islands',
        5,
        ARRAY ['Remote islands', 'North Atlantic', 'Danish territory']
    ),
    -- Mongolian town
    (
        uuid_generate_v4(),
        47.8864,
        106.9057,
        'Mongolia',
        5,
        ARRAY ['Central Asia', 'Cyrillic text', 'Steppe']
    ),
    -- Bhutan
    (
        uuid_generate_v4(),
        27.4712,
        89.6419,
        'Bhutan',
        5,
        ARRAY ['Himalayan', 'Buddhist', 'Remote kingdom']
    ),
    -- Greenland
    (
        uuid_generate_v4(),
        64.1814,
        -51.6941,
        'Greenland',
        5,
        ARRAY ['Arctic', 'Danish territory', 'Isolated']
    ),
    -- Namibian town
    (
        uuid_generate_v4(),
        -22.5609,
        17.0658,
        'Namibia',
        5,
        ARRAY ['African desert', 'German influence', 'Remote']
    ),
    -- Laos
    (
        uuid_generate_v4(),
        17.9757,
        102.6331,
        'Laos',
        5,
        ARRAY ['Southeast Asia', 'Buddhist', 'Mekong']
    ),
    -- Albania
    (
        uuid_generate_v4(),
        41.3275,
        19.8187,
        'Albania',
        5,
        ARRAY ['Balkan', 'Albanian text', 'Former communist']
    ),
    -- Kyrgyzstan
    (
        uuid_generate_v4(),
        42.8746,
        74.5698,
        'Kyrgyzstan',
        5,
        ARRAY ['Central Asia', 'Mountains', 'Cyrillic']
    ),
    -- Madagascar
    (
        uuid_generate_v4(),
        -18.8792,
        47.5079,
        'Madagascar',
        5,
        ARRAY ['Island nation', 'African', 'Unique biodiversity']
    ),
    -- Svalbard
    (
        uuid_generate_v4(),
        78.2232,
        15.6267,
        'Norway',
        5,
        ARRAY ['Arctic archipelago', 'Norwegian', 'Polar bears']
    );
-- Add more locations for better gameplay variety
INSERT INTO locations (
        id,
        latitude,
        longitude,
        country,
        difficulty,
        hints
    )
VALUES -- Additional USA locations
    (
        uuid_generate_v4(),
        34.0522,
        -118.2437,
        'United States',
        2,
        ARRAY ['Hollywood', 'Palm trees', 'California']
    ),
    (
        uuid_generate_v4(),
        41.8781,
        -87.6298,
        'United States',
        2,
        ARRAY ['Windy city', 'Lake Michigan', 'Midwest']
    ),
    (
        uuid_generate_v4(),
        29.7604,
        -95.3698,
        'United States',
        3,
        ARRAY ['Texas', 'Space center', 'Oil industry']
    ),
    (
        uuid_generate_v4(),
        47.6062,
        -122.3321,
        'United States',
        2,
        ARRAY ['Pacific Northwest', 'Coffee culture', 'Tech hub']
    ),
    -- Additional Europe
    (
        uuid_generate_v4(),
        45.4642,
        9.1900,
        'Italy',
        2,
        ARRAY ['Fashion capital', 'Northern Italy', 'Business hub']
    ),
    (
        uuid_generate_v4(),
        41.9028,
        12.4964,
        'Italy',
        2,
        ARRAY ['Eternal city', 'Vatican nearby', 'Ancient ruins']
    ),
    (
        uuid_generate_v4(),
        51.2277,
        6.7735,
        'Germany',
        3,
        ARRAY ['Rhine region', 'Industrial', 'German city']
    ),
    (
        uuid_generate_v4(),
        50.9375,
        6.9603,
        'Germany',
        3,
        ARRAY ['Cathedral city', 'Rhine', 'Carnival']
    ),
    -- Additional Asia
    (
        uuid_generate_v4(),
        22.3193,
        114.1694,
        'Hong Kong',
        2,
        ARRAY ['Skyscrapers', 'Harbor', 'Chinese/English']
    ),
    (
        uuid_generate_v4(),
        25.0330,
        121.5654,
        'Taiwan',
        3,
        ARRAY ['Chinese text', 'Modern city', 'Island nation']
    ),
    (
        uuid_generate_v4(),
        14.5995,
        120.9842,
        'Philippines',
        3,
        ARRAY ['Tropical', 'English/Tagalog', 'Islands']
    ),
    (
        uuid_generate_v4(),
        3.1390,
        101.6869,
        'Malaysia',
        3,
        ARRAY ['Twin towers', 'Multicultural', 'Tropical']
    ),
    -- Additional South America
    (
        uuid_generate_v4(),
        -12.0464,
        -77.0428,
        'Peru',
        3,
        ARRAY ['Pacific coast', 'Spanish text', 'Colonial center']
    ),
    (
        uuid_generate_v4(),
        4.7110,
        -74.0721,
        'Colombia',
        3,
        ARRAY ['High altitude', 'Spanish text', 'Andes']
    ),
    (
        uuid_generate_v4(),
        -0.1807,
        -78.4678,
        'Ecuador',
        3,
        ARRAY ['Equator', 'Spanish text', 'Volcanic']
    ),
    (
        uuid_generate_v4(),
        -16.4897,
        -68.1193,
        'Bolivia',
        4,
        ARRAY ['High altitude', 'Spanish text', 'Andean']
    );