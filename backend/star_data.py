"""Star catalog with real astronomical data for ~80 named stars."""
from schemas import Star, Constellation, ConstellationEdge

STARS: list[Star] = [
    Star(id=1, name="Sirius", ra=101.287, dec=-16.716, magnitude=-1.46, spectral_type="A1V", distance_ly=8.6, constellation="Canis Major"),
    Star(id=2, name="Canopus", ra=95.988, dec=-52.696, magnitude=-0.74, spectral_type="F0II", distance_ly=310, constellation="Carina"),
    Star(id=3, name="Arcturus", ra=213.915, dec=19.182, magnitude=-0.05, spectral_type="K1.5III", distance_ly=36.7, constellation="Boötes"),
    Star(id=4, name="Vega", ra=279.235, dec=38.784, magnitude=0.03, spectral_type="A0V", distance_ly=25.0, constellation="Lyra"),
    Star(id=5, name="Capella", ra=79.172, dec=45.998, magnitude=0.08, spectral_type="G8III", distance_ly=42.9, constellation="Auriga"),
    Star(id=6, name="Rigel", ra=78.634, dec=-8.202, magnitude=0.13, spectral_type="B8Ia", distance_ly=860, constellation="Orion"),
    Star(id=7, name="Procyon", ra=114.827, dec=5.225, magnitude=0.34, spectral_type="F5IV", distance_ly=11.5, constellation="Canis Minor"),
    Star(id=8, name="Betelgeuse", ra=88.793, dec=7.407, magnitude=0.50, spectral_type="M1Ia", distance_ly=700, constellation="Orion"),
    Star(id=9, name="Altair", ra=297.696, dec=8.868, magnitude=0.77, spectral_type="A7V", distance_ly=16.7, constellation="Aquila"),
    Star(id=10, name="Aldebaran", ra=68.980, dec=16.509, magnitude=0.86, spectral_type="K5III", distance_ly=65.3, constellation="Taurus"),
    Star(id=11, name="Spica", ra=201.298, dec=-11.161, magnitude=1.04, spectral_type="B1III", distance_ly=250, constellation="Virgo"),
    Star(id=12, name="Antares", ra=247.352, dec=-26.432, magnitude=1.09, spectral_type="M1Ib", distance_ly=550, constellation="Scorpius"),
    Star(id=13, name="Pollux", ra=116.329, dec=28.026, magnitude=1.14, spectral_type="K0III", distance_ly=33.8, constellation="Gemini"),
    Star(id=14, name="Fomalhaut", ra=344.413, dec=-29.622, magnitude=1.16, spectral_type="A3V", distance_ly=25.1, constellation="Piscis Austrinus"),
    Star(id=15, name="Deneb", ra=310.358, dec=45.280, magnitude=1.25, spectral_type="A2Ia", distance_ly=2615, constellation="Cygnus"),
    Star(id=16, name="Regulus", ra=152.093, dec=11.967, magnitude=1.40, spectral_type="B8IV", distance_ly=79.3, constellation="Leo"),
    Star(id=17, name="Castor", ra=113.650, dec=31.888, magnitude=1.58, spectral_type="A1V", distance_ly=51, constellation="Gemini"),
    Star(id=18, name="Bellatrix", ra=81.283, dec=6.350, magnitude=1.64, spectral_type="B2III", distance_ly=250, constellation="Orion"),
    Star(id=19, name="Alnilam", ra=84.053, dec=-1.202, magnitude=1.69, spectral_type="B0Ia", distance_ly=2000, constellation="Orion"),
    Star(id=20, name="Alnitak", ra=85.190, dec=-1.943, magnitude=1.77, spectral_type="O9.5Ib", distance_ly=1200, constellation="Orion"),
    Star(id=21, name="Polaris", ra=37.954, dec=89.264, magnitude=1.98, spectral_type="F7Ib", distance_ly=431, constellation="Ursa Minor"),
    Star(id=22, name="Mintaka", ra=83.002, dec=-0.299, magnitude=2.23, spectral_type="O9.5II", distance_ly=1200, constellation="Orion"),
    Star(id=23, name="Dubhe", ra=165.932, dec=61.751, magnitude=1.79, spectral_type="K0III", distance_ly=124, constellation="Ursa Major"),
    Star(id=24, name="Merak", ra=165.460, dec=56.383, magnitude=2.37, spectral_type="A1V", distance_ly=79.7, constellation="Ursa Major"),
    Star(id=25, name="Phecda", ra=178.458, dec=53.695, magnitude=2.44, spectral_type="A0V", distance_ly=83.2, constellation="Ursa Major"),
    Star(id=26, name="Megrez", ra=183.856, dec=57.033, magnitude=3.31, spectral_type="A3V", distance_ly=81.4, constellation="Ursa Major"),
    Star(id=27, name="Alioth", ra=193.507, dec=55.960, magnitude=1.77, spectral_type="A1III", distance_ly=82.6, constellation="Ursa Major"),
    Star(id=28, name="Mizar", ra=200.981, dec=54.925, magnitude=2.27, spectral_type="A2V", distance_ly=78.2, constellation="Ursa Major"),
    Star(id=29, name="Alkaid", ra=206.885, dec=49.313, magnitude=1.86, spectral_type="B3V", distance_ly=103.9, constellation="Ursa Major"),
    Star(id=30, name="Denebola", ra=177.265, dec=14.572, magnitude=2.14, spectral_type="A3V", distance_ly=36.2, constellation="Leo"),
    Star(id=31, name="Algieba", ra=146.462, dec=19.842, magnitude=2.28, spectral_type="K1III", distance_ly=130, constellation="Leo"),
    Star(id=32, name="Saiph", ra=86.939, dec=-9.670, magnitude=2.09, spectral_type="B0.5Ia", distance_ly=650, constellation="Orion"),
    Star(id=33, name="Shaula", ra=263.402, dec=-37.104, magnitude=1.63, spectral_type="B2IV", distance_ly=570, constellation="Scorpius"),
    Star(id=34, name="Rasalhague", ra=263.734, dec=12.560, magnitude=2.07, spectral_type="A5III", distance_ly=48.6, constellation="Ophiuchus"),
    Star(id=35, name="Algol", ra=47.042, dec=40.956, magnitude=2.12, spectral_type="B8V", distance_ly=93, constellation="Perseus"),
    Star(id=36, name="Mirfak", ra=51.081, dec=49.861, magnitude=1.79, spectral_type="F5Ib", distance_ly=592, constellation="Perseus"),
    Star(id=37, name="Kochab", ra=222.676, dec=74.155, magnitude=2.08, spectral_type="K4III", distance_ly=126, constellation="Ursa Minor"),
    Star(id=38, name="Alphard", ra=141.897, dec=-8.659, magnitude=2.00, spectral_type="K3II", distance_ly=177, constellation="Hydra"),
    Star(id=39, name="Hamal", ra=31.793, dec=23.462, magnitude=2.00, spectral_type="K2III", distance_ly=65.8, constellation="Aries"),
    Star(id=40, name="Alderamin", ra=319.645, dec=62.586, magnitude=2.51, spectral_type="A7IV", distance_ly=49, constellation="Cepheus"),
    Star(id=41, name="Markab", ra=346.190, dec=15.205, magnitude=2.49, spectral_type="B9III", distance_ly=140, constellation="Pegasus"),
    Star(id=42, name="Scheat", ra=345.944, dec=28.083, magnitude=2.42, spectral_type="M2III", distance_ly=196, constellation="Pegasus"),
    Star(id=43, name="Algenib", ra=3.309, dec=15.184, magnitude=2.83, spectral_type="B2IV", distance_ly=390, constellation="Pegasus"),
    Star(id=44, name="Alpheratz", ra=2.097, dec=29.091, magnitude=2.06, spectral_type="B8IV", distance_ly=97, constellation="Andromeda"),
    Star(id=45, name="Mirach", ra=17.433, dec=35.621, magnitude=2.05, spectral_type="M0III", distance_ly=199, constellation="Andromeda"),
    Star(id=46, name="Almach", ra=30.975, dec=42.330, magnitude=2.17, spectral_type="K3II", distance_ly=355, constellation="Andromeda"),
    Star(id=47, name="Nunki", ra=283.816, dec=-26.297, magnitude=2.05, spectral_type="B2.5V", distance_ly=228, constellation="Sagittarius"),
    Star(id=48, name="Kaus Australis", ra=276.043, dec=-34.384, magnitude=1.85, spectral_type="B9.5III", distance_ly=143, constellation="Sagittarius"),
    Star(id=49, name="Wezen", ra=107.098, dec=-26.393, magnitude=1.84, spectral_type="F8Ia", distance_ly=1800, constellation="Canis Major"),
    Star(id=50, name="Menkalinan", ra=89.882, dec=44.948, magnitude=1.90, spectral_type="A1IV", distance_ly=81.1, constellation="Auriga"),
    Star(id=51, name="Eltanin", ra=269.152, dec=51.489, magnitude=2.23, spectral_type="K5III", distance_ly=148, constellation="Draco"),
    Star(id=52, name="Diphda", ra=10.897, dec=-17.987, magnitude=2.02, spectral_type="K0III", distance_ly=96.3, constellation="Cetus"),
    Star(id=53, name="Thuban", ra=211.097, dec=64.376, magnitude=3.65, spectral_type="A0III", distance_ly=303, constellation="Draco"),
    Star(id=54, name="Achernar", ra=24.429, dec=-57.237, magnitude=0.46, spectral_type="B6V", distance_ly=139, constellation="Eridanus"),
    Star(id=55, name="Acrux", ra=186.650, dec=-63.099, magnitude=0.76, spectral_type="B0.5IV", distance_ly=320, constellation="Crux"),
    Star(id=56, name="Gacrux", ra=187.791, dec=-57.113, magnitude=1.64, spectral_type="M3.5III", distance_ly=88.6, constellation="Crux"),
    Star(id=57, name="Mimosa", ra=191.930, dec=-59.689, magnitude=1.25, spectral_type="B1III", distance_ly=280, constellation="Crux"),
    Star(id=58, name="Zubenelgenubi", ra=222.720, dec=-16.042, magnitude=2.75, spectral_type="A3IV", distance_ly=77, constellation="Libra"),
    Star(id=59, name="Zubeneschamali", ra=229.252, dec=-9.383, magnitude=2.61, spectral_type="B8V", distance_ly=185, constellation="Libra"),
    Star(id=60, name="Enif", ra=326.046, dec=9.875, magnitude=2.39, spectral_type="K2Ib", distance_ly=670, constellation="Pegasus"),
]

# Deep-sky objects for search
DEEP_SKY_OBJECTS = [
    {"id": 1001, "name": "Orion Nebula (M42)", "type": "deep_sky", "ra": 83.82, "dec": -5.39},
    {"id": 1002, "name": "Andromeda Galaxy (M31)", "type": "deep_sky", "ra": 10.68, "dec": 41.27},
    {"id": 1003, "name": "Pleiades (M45)", "type": "deep_sky", "ra": 56.75, "dec": 24.12},
    {"id": 1004, "name": "Crab Nebula (M1)", "type": "deep_sky", "ra": 83.63, "dec": 22.01},
    {"id": 1005, "name": "Ring Nebula (M57)", "type": "deep_sky", "ra": 283.39, "dec": 33.03},
    {"id": 1006, "name": "Whirlpool Galaxy (M51)", "type": "deep_sky", "ra": 202.47, "dec": 47.20},
    {"id": 1007, "name": "Eagle Nebula (M16)", "type": "deep_sky", "ra": 274.70, "dec": -13.81},
    {"id": 1008, "name": "Lagoon Nebula (M8)", "type": "deep_sky", "ra": 270.92, "dec": -24.38},
    {"id": 1009, "name": "Triangulum Galaxy (M33)", "type": "deep_sky", "ra": 23.46, "dec": 30.66},
    {"id": 1010, "name": "Hercules Cluster (M13)", "type": "deep_sky", "ra": 250.42, "dec": 36.46},
    {"id": 1011, "name": "Omega Centauri", "type": "deep_sky", "ra": 201.70, "dec": -47.48},
    {"id": 1012, "name": "Sombrero Galaxy (M104)", "type": "deep_sky", "ra": 190.00, "dec": -11.62},
]

# Built-in constellations with real star connections
BUILTIN_CONSTELLATIONS: list[Constellation] = [
    Constellation(id=1, name="Orion", edges=[
        ConstellationEdge(from_star_id=8, to_star_id=18),   # Betelgeuse-Bellatrix
        ConstellationEdge(from_star_id=18, to_star_id=22),  # Bellatrix-Mintaka
        ConstellationEdge(from_star_id=22, to_star_id=19),  # Mintaka-Alnilam
        ConstellationEdge(from_star_id=19, to_star_id=20),  # Alnilam-Alnitak
        ConstellationEdge(from_star_id=20, to_star_id=32),  # Alnitak-Saiph
        ConstellationEdge(from_star_id=32, to_star_id=6),   # Saiph-Rigel
        ConstellationEdge(from_star_id=6, to_star_id=22),   # Rigel-Mintaka
        ConstellationEdge(from_star_id=8, to_star_id=20),   # Betelgeuse-Alnitak
    ]),
    Constellation(id=2, name="Ursa Major", edges=[
        ConstellationEdge(from_star_id=23, to_star_id=24),  # Dubhe-Merak
        ConstellationEdge(from_star_id=24, to_star_id=25),  # Merak-Phecda
        ConstellationEdge(from_star_id=25, to_star_id=26),  # Phecda-Megrez
        ConstellationEdge(from_star_id=26, to_star_id=27),  # Megrez-Alioth
        ConstellationEdge(from_star_id=27, to_star_id=28),  # Alioth-Mizar
        ConstellationEdge(from_star_id=28, to_star_id=29),  # Mizar-Alkaid
        ConstellationEdge(from_star_id=26, to_star_id=23),  # Megrez-Dubhe
    ]),
    Constellation(id=3, name="Leo", edges=[
        ConstellationEdge(from_star_id=16, to_star_id=31),  # Regulus-Algieba
        ConstellationEdge(from_star_id=16, to_star_id=30),  # Regulus-Denebola
    ]),
    Constellation(id=4, name="Gemini", edges=[
        ConstellationEdge(from_star_id=13, to_star_id=17),  # Pollux-Castor
    ]),
    Constellation(id=5, name="Summer Triangle", edges=[
        ConstellationEdge(from_star_id=4, to_star_id=15),   # Vega-Deneb
        ConstellationEdge(from_star_id=15, to_star_id=9),   # Deneb-Altair
        ConstellationEdge(from_star_id=9, to_star_id=4),    # Altair-Vega
    ]),
    Constellation(id=6, name="Pegasus", edges=[
        ConstellationEdge(from_star_id=41, to_star_id=42),  # Markab-Scheat
        ConstellationEdge(from_star_id=42, to_star_id=44),  # Scheat-Alpheratz
        ConstellationEdge(from_star_id=44, to_star_id=43),  # Alpheratz-Algenib
        ConstellationEdge(from_star_id=43, to_star_id=41),  # Algenib-Markab
    ]),
    Constellation(id=7, name="Andromeda", edges=[
        ConstellationEdge(from_star_id=44, to_star_id=45),  # Alpheratz-Mirach
        ConstellationEdge(from_star_id=45, to_star_id=46),  # Mirach-Almach
    ]),
    Constellation(id=8, name="Scorpius", edges=[
        ConstellationEdge(from_star_id=12, to_star_id=33),  # Antares-Shaula
    ]),
    Constellation(id=9, name="Southern Cross", edges=[
        ConstellationEdge(from_star_id=55, to_star_id=56),  # Acrux-Gacrux
        ConstellationEdge(from_star_id=57, to_star_id=55),  # Mimosa-Acrux (approx cross)
    ]),
]
