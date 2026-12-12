// JAG-supplied AHU register, 129 source rows. Preserve duplicate and incomplete entries.
import {GOSH_ID} from './goshBuildings.js';
export const GOSH_AHU_REGISTER = Object.freeze([
  {
    "sourceRow": 1,
    "tag": "AHU 1 Barclay Level 2",
    "floor": "7th",
    "room": "Y7003",
    "description": "Y7003 - Plant Room - LV Electrical Switch Room",
    "sourceBuilding": "Y - Barclay House",
    "sourceLocation": "7th - Y7003 - Plant Room - LV Electrical Switch Room - Y7003",
    "sourceReview": ""
  },
  {
    "sourceRow": 2,
    "tag": "AHU 2 - Barclay Level 2",
    "floor": "7th",
    "room": "Y7003",
    "description": "Y7003 - Plant Room - LV Electrical Switch Room",
    "sourceBuilding": "Y - Barclay House",
    "sourceLocation": "7th - Y7003 - Plant Room - LV Electrical Switch Room - Y7003",
    "sourceReview": ""
  },
  {
    "sourceRow": 3,
    "tag": "Main AHU L6",
    "floor": "6th",
    "room": "",
    "description": "GOSH/Y - Barclay House/Level 6",
    "sourceBuilding": "Y - Barclay House",
    "sourceLocation": "6th - GOSH/Y - Barclay House/Level 6 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 4,
    "tag": "Air Handling Plant",
    "floor": "6th",
    "room": "",
    "description": "Roof Area",
    "sourceBuilding": "F - Boiler House & East Link",
    "sourceLocation": "6th - Roof Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 5,
    "tag": "Air Handling Unit (Pharmacy CIVAS Suite)",
    "floor": "1st",
    "room": "G1005",
    "description": "G1005 - Upper Boiler House",
    "sourceBuilding": "F - Boiler House & East Link",
    "sourceLocation": "1st - G1005 - Upper Boiler House - G1005",
    "sourceReview": ""
  },
  {
    "sourceRow": 6,
    "tag": "VES(andor) Air handling Unit",
    "floor": "6th",
    "room": "",
    "description": "Roof Area",
    "sourceBuilding": "F - Boiler House & East Link",
    "sourceLocation": "6th - Roof Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 7,
    "tag": "AHU CBL R06",
    "floor": "6th",
    "room": "P6005",
    "description": "P6005 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "6th - P6005 - Plant Room - Mechanical Plant Room  - P6005",
    "sourceReview": ""
  },
  {
    "sourceRow": 8,
    "tag": "AHU CBL R01",
    "floor": "6th",
    "room": "P6005",
    "description": "P6005 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "6th - P6005 - Plant Room - Mechanical Plant Room  - P6005",
    "sourceReview": ""
  },
  {
    "sourceRow": 9,
    "tag": "AHU CBL R02",
    "floor": "6th",
    "room": "P6005",
    "description": "P6005 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "6th - P6005 - Plant Room - Mechanical Plant Room  - P6005",
    "sourceReview": ""
  },
  {
    "sourceRow": 10,
    "tag": "AHU CBL R03",
    "floor": "6th",
    "room": "P6005",
    "description": "P6005 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "6th - P6005 - Plant Room - Mechanical Plant Room  - P6005",
    "sourceReview": ""
  },
  {
    "sourceRow": 11,
    "tag": "AHU CBL R05",
    "floor": "6th",
    "room": "P6005",
    "description": "P6005 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "6th - P6005 - Plant Room - Mechanical Plant Room  - P6005",
    "sourceReview": ""
  },
  {
    "sourceRow": 12,
    "tag": "AHU CBL R04",
    "floor": "7th",
    "room": "",
    "description": "GOSH/P - Camelia Botnar Laboratories/Level 7",
    "sourceBuilding": "P - Camelia Botnar Laboratories (CBL)",
    "sourceLocation": "7th - GOSH/P - Camelia Botnar Laboratories/Level 7 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 13,
    "tag": "Frontage  AHU 104 (L3)",
    "floor": "3rd",
    "room": "",
    "description": "Balcony",
    "sourceBuilding": "M - Frontage Building",
    "sourceLocation": "3rd - Balcony -",
    "sourceReview": ""
  },
  {
    "sourceRow": 14,
    "tag": "Frontage MCU AHU (L6)",
    "floor": "1st",
    "room": "M1031",
    "description": "M1031 - Small Plant Room - Mechanical Plant Room",
    "sourceBuilding": "M - Frontage Building",
    "sourceLocation": "1st - M1031 - Small Plant Room - Mechanical Plant Room  - M1031",
    "sourceReview": ""
  },
  {
    "sourceRow": 15,
    "tag": "MSCB AHU 06",
    "floor": "B",
    "room": "N-1012",
    "description": "Plant Room - AHU - MSCB AGSS Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "B - Plant Room - AHU - MSCB AGSS Plant Room  - N-1012",
    "sourceReview": ""
  },
  {
    "sourceRow": 16,
    "tag": "MSCB AHU 08",
    "floor": "B",
    "room": "N-1012",
    "description": "Plant Room - AHU - MSCB AGSS Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "B - Plant Room - AHU - MSCB AGSS Plant Room  - N-1012",
    "sourceReview": ""
  },
  {
    "sourceRow": 17,
    "tag": "MSCB AHU 15",
    "floor": "8th",
    "room": "N8024",
    "description": "N8024 - Corridor",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8024 - Corridor - N8024",
    "sourceReview": ""
  },
  {
    "sourceRow": 18,
    "tag": "MSCB AHU 21",
    "floor": "8th",
    "room": "N8022",
    "description": "N8022 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8022 - Plant Room - Mechanical Plant Room  - N8022",
    "sourceReview": ""
  },
  {
    "sourceRow": 19,
    "tag": "MSCB AHU 22",
    "floor": "",
    "room": "N-1012",
    "description": "Plant - AHU",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "- Plant - AHU - N-1012",
    "sourceReview": ""
  },
  {
    "sourceRow": 20,
    "tag": "MSCB AHU 27",
    "floor": "8th",
    "room": "N8012",
    "description": "N8012 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8012 - Plant Room - Mechanical Plant Room  - N8012",
    "sourceReview": ""
  },
  {
    "sourceRow": 21,
    "tag": "MSCB AHU 28",
    "floor": "8th",
    "room": "N8016",
    "description": "N8016 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8016 - Plant Room - Mechanical Plant Room  - N8016",
    "sourceReview": ""
  },
  {
    "sourceRow": 22,
    "tag": "MSCB AHU 31",
    "floor": "8th",
    "room": "N8016",
    "description": "N8016 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8016 - Plant Room - Mechanical Plant Room  - N8016",
    "sourceReview": ""
  },
  {
    "sourceRow": 23,
    "tag": "MSCB AHU 32",
    "floor": "8th",
    "room": "N8002",
    "description": "N8002 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8002 - Plant Room - Mechanical Plant Room  - N8002",
    "sourceReview": ""
  },
  {
    "sourceRow": 24,
    "tag": "MSCB AHU 35",
    "floor": "8th",
    "room": "N8016",
    "description": "N8016 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8016 - Plant Room - Mechanical Plant Room  - N8016",
    "sourceReview": ""
  },
  {
    "sourceRow": 25,
    "tag": "MSCB AHU 36",
    "floor": "8th",
    "room": "N8002",
    "description": "N8002 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8002 - Plant Room - Mechanical Plant Room  - N8002",
    "sourceReview": ""
  },
  {
    "sourceRow": 26,
    "tag": "MSCB AHU 07 -",
    "floor": "8th",
    "room": "N8016",
    "description": "N8016 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8016 - Plant Room - Mechanical Plant Room  - N8016",
    "sourceReview": ""
  },
  {
    "sourceRow": 27,
    "tag": "MSCB AHU 02",
    "floor": "B",
    "room": "N-1012",
    "description": "Plant Room - AHU - MSCB AGSS Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "B - Plant Room - AHU - MSCB AGSS Plant Room  - N-1012",
    "sourceReview": ""
  },
  {
    "sourceRow": 28,
    "tag": "MSCB AHU 03",
    "floor": "B",
    "room": "N-1012",
    "description": "Plant Room - AHU - MSCB AGSS Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "B - Plant Room - AHU - MSCB AGSS Plant Room  - N-1012",
    "sourceReview": ""
  },
  {
    "sourceRow": 29,
    "tag": "MSCB AHU 26 - PPVL Flamingo 21",
    "floor": "4th",
    "room": "N4014",
    "description": "N4014 - Corridor",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "4th - N4014 - Corridor - N4014",
    "sourceReview": ""
  },
  {
    "sourceRow": 30,
    "tag": "MSCB AHU 38- Eagle Room 15",
    "floor": "7th",
    "room": "",
    "description": "Level 7",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "7th - Level 7 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 31,
    "tag": "MSCB AHU 17  - Theatre 7",
    "floor": "",
    "room": "",
    "description": "Not Applicable",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "- Not Applicable -",
    "sourceReview": ""
  },
  {
    "sourceRow": 32,
    "tag": "MSCB AHU 19 - Theatre 9",
    "floor": "3rd",
    "room": "N3096",
    "description": "N3096 - Plant Room - Plant 9",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "3rd - N3096 - Plant Room - Plant 9 - N3096",
    "sourceReview": ""
  },
  {
    "sourceRow": 33,
    "tag": "MSCB AHU 34 - PPVL Bear 16",
    "floor": "8th",
    "room": "N8016",
    "description": "N8016 - Plant Room - Mechanical Plant Room",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "8th - N8016 - Plant Room - Mechanical Plant Room  - N8016",
    "sourceReview": ""
  },
  {
    "sourceRow": 34,
    "tag": "MSCB AHU 25 (feed)- PPVL Flamingo Room 5",
    "floor": "4th",
    "room": "N4088",
    "description": "N4088 - Isolation Room Bed 5",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "4th - N4088 - Isolation Room Bed 5 - N4088",
    "sourceReview": ""
  },
  {
    "sourceRow": 35,
    "tag": "MSCB AHU 30 - Koala Room 16",
    "floor": "",
    "room": "N5052",
    "description": "N5052 - Plant Room - Air Plant 30",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "5th - N5052 - Plant Room - Air Plant 30 - N5052",
    "sourceReview": ""
  },
  {
    "sourceRow": 36,
    "tag": "MSCB AHU 20 - Theatre 10",
    "floor": "3rd",
    "room": "N3062",
    "description": "N3062 - TH 10",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "3rd - N3062 - TH 10 - N3062",
    "sourceReview": ""
  },
  {
    "sourceRow": 37,
    "tag": "MSCB AHU 18  - Theatre 8",
    "floor": "",
    "room": "",
    "description": "Not Applicable",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "- Not Applicable -",
    "sourceReview": ""
  },
  {
    "sourceRow": 38,
    "tag": "MVHR Theatre Changing rooms",
    "floor": "",
    "room": "",
    "description": "Not Applicable",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "- Not Applicable -",
    "sourceReview": ""
  },
  {
    "sourceRow": 39,
    "tag": "MSCB AHU 25 (Feed) - PPVL Flamingo Room 6",
    "floor": "4th",
    "room": "N4084",
    "description": "N4084 - Isolation Room Bed 6",
    "sourceBuilding": "N - MSCB - Morgan Stanley Clinical",
    "sourceLocation": "4th - N4084 - Isolation Room Bed 6 - N4084",
    "sourceReview": ""
  },
  {
    "sourceRow": 40,
    "tag": "MEDU AHU 01",
    "floor": "2nd",
    "room": "E2001",
    "description": "E2001 - Lobby",
    "sourceBuilding": "E - Nurses' Home",
    "sourceLocation": "2nd - E2001 - Lobby - E2001",
    "sourceReview": ""
  },
  {
    "sourceRow": 41,
    "tag": "OBW AHU 1 - Theatres 14 &15",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 42,
    "tag": "OBW AHU 2",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 43,
    "tag": "OBW AHU 3",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 44,
    "tag": "OBW AHU 4",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 45,
    "tag": "OBW AHU 5 - PPVL Butterfly 5-8",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 46,
    "tag": "OBW AHU 6",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 47,
    "tag": "OBW AHU 7",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 48,
    "tag": "OBW AHU 8",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 49,
    "tag": "OBW AHU 9",
    "floor": "G",
    "room": "L0023",
    "description": "L0023 - Octav Botner Wing Main Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "G - L0023 - Octav Botner Wing Main Plant Room - L0023",
    "sourceReview": ""
  },
  {
    "sourceRow": 50,
    "tag": "OBW Endoscopy AHU",
    "floor": "7th",
    "room": "L7012",
    "description": "L7012 - Plant Room - Medical Air Plant Room",
    "sourceBuilding": "L - Octav Botnar Wing (OBW)",
    "sourceLocation": "7th - L7012 - Plant Room - Medical Air Plant Room - L7012",
    "sourceReview": ""
  },
  {
    "sourceRow": 51,
    "tag": "Air Handling Unit",
    "floor": "4th",
    "room": "A4_",
    "description": "A4_ - Outside Area",
    "sourceBuilding": "A - Paul O'Gorman Building (Formerly Old)",
    "sourceLocation": "4th - A4_ - Outside Area - A4_",
    "sourceReview": ""
  },
  {
    "sourceRow": 52,
    "tag": "PICB AHU ISO 3 - PPVL Pelican 13",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 53,
    "tag": "PICB AHU ISO 8 -PPVL Pelican 16",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 54,
    "tag": "PICB AHU ISO 10 - PPVL Pelican 15",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 55,
    "tag": "PICB ISO 9  - PPVL Pelican Room 14",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 56,
    "tag": "PICB AHU ISO 4 - PPVL Pelican 11",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 57,
    "tag": "PICB ISO 7 - PPVL Pelican Room 10",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 58,
    "tag": "PICB ISO 5  - PPVL Pelican 12",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 59,
    "tag": "PICB AHU ISO 11 - PPVL Chameleon 10",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 60,
    "tag": "PICB ISO 1  - PPVL Pelican 9",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 61,
    "tag": "PICB AHU 5 SUPPLY",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 62,
    "tag": "PICB AHU 5 EXTRACT",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 63,
    "tag": "PICB AHU 1 SUPPLY",
    "floor": "Level 8",
    "room": "K8ST-02",
    "description": "Stairwell - North",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - North - K8ST-02",
    "sourceReview": ""
  },
  {
    "sourceRow": 64,
    "tag": "PICB AHU 2 North",
    "floor": "Level 8",
    "room": "K8ST-02",
    "description": "Stairwell - North",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - North - K8ST-02",
    "sourceReview": "Duplicate source row — verify unit identity"
  },
  {
    "sourceRow": 65,
    "tag": "PICB AHU 2 North",
    "floor": "Level 8",
    "room": "K8ST-02",
    "description": "Stairwell - North",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - North - K8ST-02",
    "sourceReview": "Duplicate source row — verify unit identity"
  },
  {
    "sourceRow": 66,
    "tag": "PICB THEATRE 12 AHU 6",
    "floor": "4th",
    "room": "External Area",
    "description": "Roof Space",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "4th - Roof Space - External Area",
    "sourceReview": ""
  },
  {
    "sourceRow": 67,
    "tag": "PICB THEATRE 11 AHU 7",
    "floor": "4th",
    "room": "External Area",
    "description": "Roof Space",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "4th - Roof Space - External Area",
    "sourceReview": ""
  },
  {
    "sourceRow": 68,
    "tag": "PICB AHU 12",
    "floor": "4th",
    "room": "",
    "description": "North Side Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "4th - North Side Plant Room -",
    "sourceReview": ""
  },
  {
    "sourceRow": 69,
    "tag": "PICB AHU 4 SUPPLY",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 70,
    "tag": "PICB AHU 3 EXTRACT  South",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 71,
    "tag": "PICB AHU 4 EXTRACT",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 72,
    "tag": "PICB ISO 2 -PPVL Pelican 7",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 73,
    "tag": "PICB AHU ISO 6 PPVL Pelican Room 8",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 74,
    "tag": "PICB AHU 1 EXTRACT",
    "floor": "Level 8",
    "room": "K8ST-02",
    "description": "Stairwell - North",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - North - K8ST-02",
    "sourceReview": ""
  },
  {
    "sourceRow": 75,
    "tag": "PICB SUPPLY AHU 3 South",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Stairwell - South",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Stairwell - South - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 76,
    "tag": "PICB AHU ISO 13 - PPVL Kangaroo 4",
    "floor": "Level 8",
    "room": "K8P-08",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8P-08",
    "sourceReview": ""
  },
  {
    "sourceRow": 77,
    "tag": "Nuclear Medicine AHU 1",
    "floor": "Level 8",
    "room": "K8ST-03",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8ST-03",
    "sourceReview": ""
  },
  {
    "sourceRow": 78,
    "tag": "PICB AHU ISO 12 - PPVL Alligator 17",
    "floor": "Level 8",
    "room": "K8P-08",
    "description": "Roof Plant Room",
    "sourceBuilding": "K - PICB",
    "sourceLocation": "Level 8 - Roof Plant Room - K8P-08",
    "sourceReview": ""
  },
  {
    "sourceRow": 79,
    "tag": "ITALIAN AHU1 Supply",
    "floor": "",
    "room": "Q04001",
    "description": "Plant -Mechanical Plant Room",
    "sourceBuilding": "GOSH053 - Sight and Sound - Italian Building",
    "sourceLocation": "4th Floor - Plant -Mechanical Plant Room  - Q04001",
    "sourceReview": ""
  },
  {
    "sourceRow": 80,
    "tag": "ITALIAN AHU1 Extract",
    "floor": "",
    "room": "Q04001",
    "description": "Plant -Mechanical Plant Room",
    "sourceBuilding": "GOSH053 - Sight and Sound - Italian Building",
    "sourceLocation": "4th Floor - Plant -Mechanical Plant Room  - Q04001",
    "sourceReview": ""
  },
  {
    "sourceRow": 81,
    "tag": "ITALIAN AHU 2 - Supply",
    "floor": "",
    "room": "Q04001",
    "description": "Plant -Mechanical Plant Room",
    "sourceBuilding": "GOSH053 - Sight and Sound - Italian Building",
    "sourceLocation": "4th Floor - Plant -Mechanical Plant Room  - Q04001",
    "sourceReview": ""
  },
  {
    "sourceRow": 82,
    "tag": "AHU 2 - Extract",
    "floor": "",
    "room": "Q04001",
    "description": "Plant -Mechanical Plant Room",
    "sourceBuilding": "GOSH053 - Sight and Sound - Italian Building",
    "sourceLocation": "4th Floor - Plant -Mechanical Plant Room  - Q04001",
    "sourceReview": ""
  },
  {
    "sourceRow": 83,
    "tag": "S/W L 10, AHU 2 (Safari)",
    "floor": "10th",
    "room": "C10D",
    "description": "C10D - D Wing Roof Area",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "10th - C10D - D Wing Roof Area - C10D",
    "sourceReview": ""
  },
  {
    "sourceRow": 84,
    "tag": "S/W Turtle Image AHU 1",
    "floor": "G",
    "room": "",
    "description": "Outside Area",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "G - Outside Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 85,
    "tag": "S/W Special feeds AHU",
    "floor": "G",
    "room": "",
    "description": "Outside Area",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "G - Outside Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 86,
    "tag": "Southwood TPN AHU",
    "floor": "10th",
    "room": "C10D",
    "description": "C10D - D Wing Roof Area",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "10th - C10D - D Wing Roof Area - C10D",
    "sourceReview": ""
  },
  {
    "sourceRow": 87,
    "tag": "S/W Penguin AHUs 1&2 RM 1",
    "floor": "3rd",
    "room": "C3022",
    "description": "C3022 - Balcony",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "3rd - C3022 - Balcony - C3022",
    "sourceReview": ""
  },
  {
    "sourceRow": 88,
    "tag": "S/W Penguin AHUs 1&2 RM 2",
    "floor": "3rd",
    "room": "C3022",
    "description": "C3022 - Balcony",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "3rd - C3022 - Balcony - C3022",
    "sourceReview": ""
  },
  {
    "sourceRow": 89,
    "tag": "AHU CIVAS",
    "floor": "10th",
    "room": "",
    "description": "E Corridor Roof Area",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "10th - E Corridor Roof Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 90,
    "tag": "MVHR MCU AHU 6 (28)",
    "floor": "6th",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 6",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "6th - GOSH/C - Southwood Building/Level 6 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 91,
    "tag": "MVHR Level 8 Southwood",
    "floor": "8th",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 8",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "8th - GOSH/C - Southwood Building/Level 8 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 92,
    "tag": "MVHR Level 3 Southwood (16)",
    "floor": "3rd",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 3",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "3rd - GOSH/C - Southwood Building/Level 3 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 93,
    "tag": "MVHR Level 2 Southwood",
    "floor": "2nd",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 2",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "2nd - GOSH/C - Southwood Building/Level 2 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 94,
    "tag": "MVHR Level 1 Southwood",
    "floor": "1st",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 1",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "1st - GOSH/C - Southwood Building/Level 1 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 95,
    "tag": "MVHR level 2 Fresh Air AHU",
    "floor": "2nd",
    "room": "",
    "description": "GOSH/C - Southwood Building/Level 2",
    "sourceBuilding": "C - Southwood Building",
    "sourceLocation": "2nd - GOSH/C - Southwood Building/Level 2 -",
    "sourceReview": ""
  },
  {
    "sourceRow": 96,
    "tag": "Air Handling Unit 1",
    "floor": "4th",
    "room": "B4312",
    "description": "B4312 - Plantroom",
    "sourceBuilding": "GOSH052 - Southwood Courtyard",
    "sourceLocation": "4th - B4312 - Plantroom - B4312",
    "sourceReview": ""
  },
  {
    "sourceRow": 97,
    "tag": "Air Handling Unit 2",
    "floor": "4th",
    "room": "B4312",
    "description": "B4312 - Plantroom",
    "sourceBuilding": "GOSH052 - Southwood Courtyard",
    "sourceLocation": "4th - B4312 - Plantroom - B4312",
    "sourceReview": ""
  },
  {
    "sourceRow": 98,
    "tag": "Air Handling Unit 3",
    "floor": "RF",
    "room": "",
    "description": "External Plant Area",
    "sourceBuilding": "GOSH052 - Southwood Courtyard",
    "sourceLocation": "RF - External Plant Area -",
    "sourceReview": ""
  },
  {
    "sourceRow": 99,
    "tag": "AHU 1.0 Extract",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 100,
    "tag": "AHU 3.0 Extract",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 101,
    "tag": "Air Handling Plant # 1 (Old HSDU)",
    "floor": "1st",
    "room": "B1067",
    "description": "Main Mechanical Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - Main Mechanical Plant Room - B1067",
    "sourceReview": ""
  },
  {
    "sourceRow": 102,
    "tag": "Air Handling Plant # 10 ( Serves  Level 4 north west)",
    "floor": "1st",
    "room": "B1067",
    "description": "Main Mechanical Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - Main Mechanical Plant Room - B1067",
    "sourceReview": ""
  },
  {
    "sourceRow": 103,
    "tag": "Air Handling Plant # 11 (Level 1)",
    "floor": "1st",
    "room": "B1067",
    "description": "Main Mechanical Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - Main Mechanical Plant Room - B1067",
    "sourceReview": ""
  },
  {
    "sourceRow": 104,
    "tag": "Air Handling Plant # 11 (NICU)  Labelled as ITU in plantroom",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 105,
    "tag": "VCB AHU 12 - PPVL Robin 1-10",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 106,
    "tag": "VCB AHU 13 - PPVL Fox 1-11",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 107,
    "tag": "VCB AHU 14",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 108,
    "tag": "Air Handling Plant # 15 (LION WARD)",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 109,
    "tag": "Air Handling Plant # 16 (DENTAL + MAX  FAX & Level 3 West)",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 110,
    "tag": "Air Handling Plant # 17 (Level 03 General  Theatre reception etc)",
    "floor": "7th",
    "room": "B7010",
    "description": "B7010 - Plant Room West - VCB Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7010 - Plant Room West - VCB Plant Room  - B7010",
    "sourceReview": ""
  },
  {
    "sourceRow": 111,
    "tag": "Air Handling Plant # 2 (Theatre 6) / MR1",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 112,
    "tag": "Air Handling Plant # 3 (Theatre 5)",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 113,
    "tag": "Air Handling Plant # 4 (Theatre 4)  / IR3 Hybrid Theatre",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 114,
    "tag": "Air Handling Plant # 5 (Theatre 3)",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 115,
    "tag": "Air Handling Plant # 6 (Theatre 1)",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 116,
    "tag": "Air Handling Plant # 7 (Theatre 2)",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 117,
    "tag": "Air Handling Plant # 8 (Theatre Recovery)",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 118,
    "tag": "Air Handling Plant # 9 (PICU)  Labeled as ITU in plantroom",
    "floor": "7th",
    "room": "B7005",
    "description": "B7005 - Roof top plant room (East)",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7005 - Roof top plant room (East) - B7005",
    "sourceReview": ""
  },
  {
    "sourceRow": 119,
    "tag": "Air Handling Unit IR2",
    "floor": "2nd",
    "room": "B2324",
    "description": "B2324 - Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "2nd - B2324 - Plant Room - B2324",
    "sourceReview": ""
  },
  {
    "sourceRow": 120,
    "tag": "Air Handling Unit IR1",
    "floor": "2nd",
    "room": "B2324",
    "description": "B2324 - Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "2nd - B2324 - Plant Room - B2324",
    "sourceReview": ""
  },
  {
    "sourceRow": 121,
    "tag": "Air Handling Unit  1 (Radiology)",
    "floor": "1st",
    "room": "B1101",
    "description": "B1101 - MRI AGSS Room Small - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1101 - MRI AGSS Room Small - Mechanical Plant Rm - B1101",
    "sourceReview": ""
  },
  {
    "sourceRow": 122,
    "tag": "Air Handling Unit  1.1 0 Angio MRI Theatre 1",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 123,
    "tag": "Air Handling Unit  3.0",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 124,
    "tag": "Air Handling Unit - Elephant Ward",
    "floor": "7th",
    "room": "B7011",
    "description": "B7011 - Outside Area",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "7th - B7011 - Outside Area - B7011",
    "sourceReview": ""
  },
  {
    "sourceRow": 125,
    "tag": "Air Handling Unit - MRI 1.0 (Extract)",
    "floor": "2nd",
    "room": "B2324",
    "description": "B2324 - Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "2nd - B2324 - Plant Room - B2324",
    "sourceReview": ""
  },
  {
    "sourceRow": 126,
    "tag": "Air Handling Unit - IR2",
    "floor": "2nd",
    "room": "B2324",
    "description": "B2324 - Plant Room",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "2nd - B2324 - Plant Room - B2324",
    "sourceReview": ""
  },
  {
    "sourceRow": 127,
    "tag": "Air Handling Unit 1.0",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 128,
    "tag": "Air Handling Unit 1.2",
    "floor": "1st",
    "room": "B1103",
    "description": "B1103 - VCB MRI Plant Room - Mechanical Plant Rm",
    "sourceBuilding": "B - VCB - Variety Club Building",
    "sourceLocation": "1st - B1103 - VCB MRI Plant Room - Mechanical Plant Rm - B1103",
    "sourceReview": ""
  },
  {
    "sourceRow": 129,
    "tag": "Air Handling Unit 1.3",
    "floor": "",
    "room": "",
    "description": "",
    "sourceBuilding": "",
    "sourceLocation": "",
    "sourceReview": "Building not supplied — verify location"
  }
]);
const BUILDING_MAP = {
  "Y - Barclay House": [
    "gosh-building-7",
    "Barclay House",
    "Barclay House"
  ],
  "F - Boiler House & East Link": [
    "gosh-ahu-building-boiler-east",
    "Boiler House & East Link",
    "F"
  ],
  "P - Camelia Botnar Laboratories (CBL)": [
    "gosh-building-15",
    "Camelia Botnar Laboratories",
    "CBL"
  ],
  "M - Frontage Building": [
    "gosh-building-16",
    "Frontage Building",
    "FRONTAGE"
  ],
  "N - MSCB - Morgan Stanley Clinical": [
    "gosh-building-1",
    "Morgan Stanley Clinical Building",
    "MSCB"
  ],
  "E - Nurses' Home": [
    "gosh-building-3",
    "Main Nurses Home",
    "Main Nurses Home"
  ],
  "L - Octav Botnar Wing (OBW)": [
    "gosh-building-2",
    "Octav Botnar Wing",
    "OBW"
  ],
  "A - Paul O'Gorman Building (Formerly Old)": [
    "gosh-building-14",
    "Paul O’Gorman Building",
    "POG"
  ],
  "K - PICB": [
    "gosh-building-8",
    "Premier Inn Clinical Building (PICB)",
    "PICB"
  ],
  "GOSH053 - Sight and Sound - Italian Building": [
    "gosh-building-6",
    "Italian Building",
    "Italian Building"
  ],
  "C - Southwood Building": [
    "gosh-building-5",
    "Southwood Building",
    "Southwood Building"
  ],
  "GOSH052 - Southwood Courtyard": [
    "gosh-ahu-building-courtyard",
    "Southwood Courtyard",
    "GOSH052"
  ],
  "B - VCB - Variety Club Building": [
    "gosh-building-9",
    "Variety Club Building",
    "VCB"
  ],
  "": [
    "gosh-ahu-building-unassigned",
    "Unassigned AHU location",
    "AHU-UNASSIGNED"
  ]
};
const norm = x => String(x||'').normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function installGoshAhuRegister(s) {
 if (s.goshAhuSeedVersion===1) return s;
 if (!s.projects.some(p=>p._id===GOSH_ID)) return s;
 s.assets ||= []; s.buildings ||= [];
 const buildingIds=new Map();
 for (const [label,[id,name,reference]] of Object.entries(BUILDING_MAP)) {
  let b=s.buildings.find(b=>b.projectId===GOSH_ID&&b._id===id);
  if(!b) b=s.buildings.find(b=>b.projectId===GOSH_ID&&[name,label,reference].filter(Boolean).some(v=>[b.name,b.reference].filter(Boolean).some(x=>norm(v)===norm(x))));
  if(!b){b={_id:id,id,projectId:GOSH_ID,workspaceId:'jag',name,reference,category:label?'Maintenance':'Unassigned / review',estateStatus:'Verify with JAG',description:label?'Location supplied in the JAG AHU register.':'Source row has no building, floor, room or location. Verify before assigning a physical location.',isArchived:false,photos:[]};s.buildings.push(b);}
  buildingIds.set(label,b._id);
 }
 for(const row of GOSH_AHU_REGISTER){
  const id=`gosh-ahu-${String(row.sourceRow).padStart(3,'0')}`;
  if(s.assets.some(a=>a._id===id))continue;
  s.assets.push({...row,_id:id,id,projectId:GOSH_ID,workspaceId:'jag',buildingId:buildingIds.get(row.sourceBuilding),type:'AHU',name:row.tag,photos:[],source:'GOSH AHU register'});
 }
 s.goshAhuSeedVersion=1;return s;
}
