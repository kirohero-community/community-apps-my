// Kidney Food Check data. Every value comes from MyFCD or USDA FoodData Central.
// No number is estimated. See each item's source and the cut-off table below.
(function (root) {
  'use strict';
  var Data = {
  "cutoffs": {
    "source": "Low, Medium and High cut-offs per serving are from the American Kidney Fund Kidney Kitchen classification, made with renal dietitians from the KDOQI Clinical Practice Guideline for Nutrition in Chronic Kidney Disease: 2020 Update.",
    "url": "https://kitchen.kidneyfund.org/about-old/",
    "guidelineUrl": "https://www.kidney.org/professionals/kdoqi",
    "note": "The protein dialysis scale is two times the Kidney Kitchen protein scale: KDOQI 2020 suggests 1.0 to 1.2 g/kg/day on dialysis, about twice the 0.55 to 0.60 g/kg/day before dialysis.",
    "nutrients": {
      "sodium": {
        "unit": "mg",
        "lowMax": 140,
        "mediumMax": 399
      },
      "potassium": {
        "unit": "mg",
        "lowMax": 300,
        "mediumMax": 599
      },
      "phosphorus": {
        "unit": "mg",
        "lowMax": 150,
        "mediumMax": 299
      },
      "protein": {
        "unit": "g",
        "nonDialysis": {
          "unit": "g",
          "lowMax": 8,
          "mediumMax": 20
        },
        "dialysis": {
          "unit": "g",
          "lowMax": 16,
          "mediumMax": 40
        }
      }
    }
  },
  "myfcd": {
    "name": "Malaysian Food Composition Database (MyFCD), Institute for Medical Research, Ministry of Health Malaysia",
    "url": "https://myfcd.moh.gov.my/",
    "note": "The live MyFCD site was under maintenance on 2026-12-16, so each value was read from an archived copy of the official MyFCD food page. The archive link and food id are stored with every item. MyFCD values are per 100 g edible portion; USDA items use the stated serving from FoodData Central."
  },
  "items": [
    {
      "id": "air-kelapa",
      "name": "Air Kelapa (Coconut Water)",
      "aliases": [
        "air kelapa",
        "coconut water"
      ],
      "type": "drink",
      "serving": "1 cup (245 g)",
      "values": {
        "sodium": 63.7,
        "potassium": 404.2,
        "phosphorus": 12.2,
        "protein": 0.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174831",
        "url": "https://fdc.nal.usda.gov/food-details/174831/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beverages, Coconut water, ready-to-drink, unsweetened; 1 cup (245 g) from SR Legacy; values per 100 g: sodium 26.0 mg, potassium 165.0 mg, phosphorus 5.0 mg, protein 0.22 g"
      }
    },
    {
      "id": "myfcd-115",
      "name": "Appalam",
      "aliases": [
        "appalam",
        "papadum",
        "pappadam",
        "Appalam"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 2054.0,
        "potassium": 554.0,
        "phosphorus": 338.0,
        "protein": 17.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "103030",
        "url": "https://web.archive.org/web/20200423140314/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/115-appalam.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-627",
      "name": "Ayam Goreng",
      "aliases": [
        "ayam goreng",
        "fried chicken",
        "Ayam goreng",
        "Chicken, fried (Ayam goreng)",
        "Ayam Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 161.0,
        "potassium": 295.0,
        "phosphorus": 623.0,
        "protein": 22.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222012",
        "url": "https://web.archive.org/web/20170314234052/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/627-chicken,-fried-(ayam-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-748",
      "name": "Ayam Goreng",
      "aliases": [
        "ayam goreng",
        "fried chicken",
        "Ayam goreng, berbagai bahagian",
        "Fried chicken, various portions (Ayam goreng, berbagai bahagian)",
        "Ayam Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 538.0,
        "potassium": 250.0,
        "phosphorus": 136.0,
        "protein": 16.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231001",
        "url": "https://web.archive.org/web/20181007204222/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/748-fried-chicken-various-portions-ayam-goreng-berbagai-bahagian",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-629",
      "name": "Ayam Kurma",
      "aliases": [
        "ayam kurma",
        "chicken kurma",
        "Ayam kurma",
        "Chicken kurma (Ayam kurma)",
        "Ayam Kurma"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 98.0,
        "potassium": 97.0,
        "phosphorus": 196.0,
        "protein": 12.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222014",
        "url": "https://web.archive.org/web/20180419190751/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/629-chicken-kurma-(ayam-kurma)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-618",
      "name": "Beef Burger",
      "aliases": [
        "beef burger",
        "burger daging",
        "\"Burger\" daging lembu",
        "Beef burger (\"Burger\" daging lembu)",
        "Beef Burger"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 308.0,
        "potassium": 238.0,
        "phosphorus": 25.0,
        "protein": 10.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222003",
        "url": "https://web.archive.org/web/20171207035537/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/618-beef-burger-(%22burger%22-daging-lembu)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-760",
      "name": "Beef Burger",
      "aliases": [
        "beef burger",
        "burger daging",
        "\"Burger\" daging lembu",
        "Beef burger (\"Burger\" daging lembu)",
        "Beef Burger"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 193.0,
        "potassium": 162.0,
        "phosphorus": 88.0,
        "protein": 17.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "232001",
        "url": "https://web.archive.org/web/20180418215248/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/760-beef-burger-burger-daging-lembu",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-719",
      "name": "Bingka Ubi Kayu",
      "aliases": [
        "bingka",
        "bingka ubi",
        "kuih",
        "Bingka ubi kayu",
        "Bingka Ubi Kayu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 50.0,
        "potassium": 90.0,
        "phosphorus": 35.0,
        "protein": 1.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213001",
        "url": "https://web.archive.org/web/20210425151901/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/719-bingka-ubi-kayu.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-67",
      "name": "Biskut Bijan",
      "aliases": [
        "biskut bijan",
        "sesame cookie",
        "Biskut bijan",
        "Cookies, sesame seed (Biskut bijan)",
        "Biskut Bijan"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 25.3,
        "potassium": 158.2,
        "phosphorus": 161.7,
        "protein": 8.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101057",
        "url": "https://web.archive.org/web/20151122031716/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/67-cookies,-sesame-seed-(biskut-bijan)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-558",
      "name": "Biskut Coklat",
      "aliases": [
        "biskut coklat",
        "chocolate biscuit",
        "Biskut coklat",
        "Chocolate biscuit (Biskut coklat)",
        "Biskut Coklat"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 151.4,
        "potassium": 140.1,
        "phosphorus": 74.9,
        "protein": 7.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "114007",
        "url": "https://web.archive.org/web/20180407021314/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/558-chocolate-biscuit-(biskut-coklat)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-63",
      "name": "Biskut Gajus",
      "aliases": [
        "biskut gajus",
        "cashew cookie",
        "Biskut Gajus",
        "Cookies, cashewnut (Biskut Gajus)"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 290.0,
        "potassium": 170.0,
        "phosphorus": 77.0,
        "protein": 7.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101053",
        "url": "https://web.archive.org/web/20151122032054/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/63-cookies,-cashewnut-(biskut-gajus)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-51",
      "name": "Biskut Jejari Berkrim",
      "aliases": [
        "biskut jejari",
        "finger biscuit",
        "Biskut jejari berkrim",
        "Biscuit, finger cream (Biskut jejari berkrim)",
        "Biskut Jejari Berkrim"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 178.5,
        "potassium": 55.5,
        "phosphorus": 62.9,
        "protein": 4.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101041",
        "url": "https://web.archive.org/web/20151122031620/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/51-biscuit,-finger-cream-(biskut-jejari-berkrim)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-66",
      "name": "Biskut Kacang",
      "aliases": [
        "biskut kacang",
        "peanut cookie",
        "Biskut kacang",
        "Cookies, peanut (Biskut kacang)",
        "Biskut Kacang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 6.0,
        "potassium": 117.0,
        "phosphorus": 117.0,
        "protein": 6.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101056",
        "url": "https://web.archive.org/web/20151122031711/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/66-cookies,-peanut-(biskut-kacang)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-55",
      "name": "Biskut Kacang dan Kelapa",
      "aliases": [
        "biskut kacang kelapa",
        "Biskut kacang dan kelapa",
        "Biscuit, peanut and coconut (Biskut kacang dan kelapa)",
        "Biskut Kacang dan Kelapa"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 160.0,
        "potassium": 189.0,
        "phosphorus": 121.0,
        "protein": 9.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101045",
        "url": "https://web.archive.org/web/20151122031631/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/55-biscuit,-peanut-and-coconut-(biskut-kacang-dan-kelapa)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-52",
      "name": "Biskut Kacang Hijau",
      "aliases": [
        "biskut kacang hijau",
        "green gram biscuit",
        "Biskut kacang hijau",
        "Biscuit, green gram (Biskut kacang hijau)",
        "Biskut Kacang Hijau"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 11.0,
        "potassium": 41.0,
        "phosphorus": 47.0,
        "protein": 2.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101042",
        "url": "https://web.archive.org/web/20151122031625/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/52-biscuit,-green-gram-(biskut-kacang-hijau)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-49",
      "name": "Biskut Kelapa",
      "aliases": [
        "biskut kelapa",
        "coconut biscuit",
        "Biskut kelapa",
        "Biscuit, coconut (Biskut kelapa)",
        "Biskut Kelapa"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 30.0,
        "potassium": 25.0,
        "phosphorus": 46.0,
        "protein": 21.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101039",
        "url": "https://web.archive.org/web/20151122031615/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/49-biscuit,-coconut-(biskut-kelapa)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-64",
      "name": "Biskut Konflek",
      "aliases": [
        "biskut konflek",
        "cornflake cookie",
        "Biskut konflek",
        "Cookies, cornflakes (Biskut konflek)",
        "Biskut Konflek"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 270.0,
        "potassium": 120.0,
        "phosphorus": 87.0,
        "protein": 6.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101054",
        "url": "https://web.archive.org/web/20151122031701/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/64-cookies,-cornflakes-(biskut-konflek)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-50",
      "name": "Biskut Krim Kraker (Cream Crackers)",
      "aliases": [
        "Hup Seng",
        "Jacob's",
        "Jacobs",
        "biskut kering",
        "biskut krim kraker",
        "cream cracker",
        "Biskut krim kraker",
        "Biscuit, cream crackers (Biskut krim kraker)",
        "Biskut Krim Kraker"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 110.0,
        "potassium": 50.0,
        "phosphorus": 95.0,
        "protein": 8.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101040",
        "url": "https://web.archive.org/web/20151122032025/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/50-biscuit,-cream-crackers-(biskut-krim-kraker)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-65",
      "name": "Biskut Oat",
      "aliases": [
        "biskut oat",
        "oat cookie",
        "Biskut oat",
        "Cookies, oats (Biskut oat)",
        "Biskut Oat"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 330.0,
        "potassium": 90.0,
        "phosphorus": 68.0,
        "protein": 7.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101055",
        "url": "https://web.archive.org/web/20151122031706/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/65-cookies,-oats-(biskut-oat)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-31",
      "name": "Bubur Ikan Segera",
      "aliases": [
        "bubur",
        "bubur ikan",
        "porridge",
        "Bubur ikan, segera",
        "Rice porridge, fish, instant (Bubur ikan, segera)",
        "Bubur Ikan Segera"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 467.0,
        "potassium": 30.0,
        "phosphorus": 127.0,
        "protein": 9.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101021",
        "url": "https://web.archive.org/web/20180428023957/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/31-rice-porridge,-fish,-instant-(bubur-ikan,-segera)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "burger-ayam",
      "name": "Burger Ayam (Chicken Burger)",
      "aliases": [
        "burger ayam",
        "ayam burger",
        "chicken burger",
        "burger"
      ],
      "type": "food",
      "serving": "1 sandwich (145 g)",
      "values": {
        "sodium": 516.2,
        "potassium": 321.9,
        "phosphorus": 275.5,
        "protein": 29.0
      },
      "source": {
        "name": "USDA FoodData Central (FNDDS)",
        "foodId": "2707018",
        "url": "https://fdc.nal.usda.gov/food-details/2707018/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Turkey or chicken burger, on white bun; 1 sandwich (145 g) from FNDDS; values per 100 g: sodium 356.0 mg, potassium 222.0 mg, phosphorus 190.0 mg, protein 20.03 g"
      }
    },
    {
      "id": "myfcd-560",
      "name": "Butiran Coklat Susu",
      "aliases": [
        "coklat susu",
        "chocolate beans",
        "Butiran coklat bersusu",
        "Milk chocolate beans (Butiran coklat bersusu)",
        "Butiran Coklat Susu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 35.5,
        "potassium": 117.1,
        "phosphorus": 38.2,
        "protein": 2.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "114009",
        "url": "https://web.archive.org/web/20210425013741/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/560-milk-chocolate-beans-(butiran-coklat-bersusu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-591",
      "name": "Capati",
      "aliases": [
        "capati",
        "chapati",
        "Capati",
        "(Capati)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 25.0,
        "potassium": 28.0,
        "phosphorus": 244.0,
        "protein": 9.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221001",
        "url": "https://web.archive.org/web/20210425013943/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/591-(capati).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-761",
      "name": "Cheeseburger",
      "aliases": [
        "cheeseburger",
        "burger keju",
        "\"Burger\" keju",
        "Cheese burger (\"Burger\" keju)",
        "Cheeseburger"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 697.0,
        "potassium": 240.0,
        "phosphorus": 117.0,
        "protein": 19.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "232002",
        "url": "https://web.archive.org/web/20181024112556/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/761-cheese-burger-burger-keju",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-554",
      "name": "Coklat Berkismis",
      "aliases": [
        "coklat",
        "raisin chocolate",
        "Coklat berkismis",
        "Chocolate, raisin (Coklat berkismis)",
        "Coklat Berkismis"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 75.0,
        "potassium": 351.0,
        "phosphorus": 184.0,
        "protein": 7.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "114003",
        "url": "https://web.archive.org/web/20210425013733/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/554-chocolate,-raisin-(coklat-berkismis).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-559",
      "name": "Coklat Susu dan Kacang",
      "aliases": [
        "coklat susu",
        "peanut chocolate",
        "Coklat bersusu dan berkacang",
        "Milk chocolate with peanuts (Coklat bersusu dan berkacang)",
        "Coklat Susu dan Kacang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 83.0,
        "potassium": 295.3,
        "phosphorus": 245.3,
        "protein": 17.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "114008",
        "url": "https://web.archive.org/web/20190521191304/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/559-milk-chocolate-with-peanuts-(coklat-bersusu-dan-berkacang)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-758",
      "name": "Daging Ayam",
      "aliases": [
        "ayam",
        "chicken thigh",
        "Daging ayam, bahagian \"drumstick\"",
        "Chicken thigh (Daging ayam, bahagian \"drumstick\")",
        "Daging Ayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 490.0,
        "potassium": 240.0,
        "phosphorus": 130.0,
        "protein": 25.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231011",
        "url": "https://web.archive.org/web/20180321001344/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/758-chicken-thigh-daging-ayam-bahagian-drumstick",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-755",
      "name": "Daging Ayam Dada",
      "aliases": [
        "ayam dada",
        "chicken breast",
        "Daging ayam, bahagian dada",
        "Chicken breast (Daging ayam, bahagian dada)",
        "Daging Ayam Dada"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 500.0,
        "potassium": 300.0,
        "phosphorus": 183.0,
        "protein": 27.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231008",
        "url": "https://web.archive.org/web/20180508113418/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/755-chicken-breast-daging-ayam-bahagian-dada",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-757",
      "name": "Daging Ayam Paha",
      "aliases": [
        "ayam paha",
        "drumstick",
        "Daging ayam, bahagian paha",
        "Chicken drumstick (Daging ayam, bahagian paha)",
        "Daging Ayam Paha"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 470.0,
        "potassium": 260.0,
        "phosphorus": 145.0,
        "protein": 24.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231010",
        "url": "https://web.archive.org/web/20181007194355/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/757-chicken-drumstick-daging-ayam-bahagian-paha",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-616",
      "name": "Daging Goreng",
      "aliases": [
        "daging goreng",
        "fried beef",
        "Goreng daging lembu",
        "Beef, fried (Goreng daging lembu)",
        "Daging Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 123.0,
        "potassium": 419.0,
        "phosphorus": 745.0,
        "protein": 31.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222001",
        "url": "https://web.archive.org/web/20210425084224/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/616-beef,-fried-(goreng-daging-lembu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-617",
      "name": "Daging Masak Merah",
      "aliases": [
        "daging masak merah",
        "Daging lembu masak merah",
        "Beef, in tomato sauce (Daging lembu masak merah)",
        "Daging Masak Merah"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 232.0,
        "potassium": 200.0,
        "phosphorus": 151.0,
        "protein": 10.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222002",
        "url": "https://web.archive.org/web/20210425084228/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/617-beef,-in-tomato-sauce-(daging-lembu-masak-merah).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-718",
      "name": "Donat",
      "aliases": [
        "donat",
        "doughnut",
        "donut",
        "Donat",
        "Doughnut (Donat)"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 59.0,
        "potassium": 75.0,
        "phosphorus": 82.0,
        "protein": 9.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212025",
        "url": "https://web.archive.org/web/20190315120040/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/718-doughnut-donat",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-593",
      "name": "Dosai",
      "aliases": [
        "dosai",
        "thosai",
        "dosa",
        "Dosai",
        "(Dosai)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 165.0,
        "potassium": 22.0,
        "phosphorus": 91.0,
        "protein": 6.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221003",
        "url": "https://web.archive.org/web/20210425013952/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/593-(dosai).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-594",
      "name": "Egg Banjo",
      "aliases": [
        "egg banjo",
        "banjo telur",
        "roti telur",
        "\"Banjo\" telur",
        "Egg banjo (\"Banjo\" telur)",
        "Egg Banjo"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 229.0,
        "potassium": 157.0,
        "phosphorus": 145.0,
        "protein": 7.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221004",
        "url": "https://web.archive.org/web/20210425013957/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/594-egg-banjo-(_banjo_-telur).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-341",
      "name": "Gula-gula Kelapa",
      "aliases": [
        "gula-gula",
        "coconut candy",
        "Gula-gula kelapa",
        "Candy, coconut (Gula-gula kelapa)",
        "Gula-gula Kelapa"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 5.0,
        "potassium": 43.0,
        "phosphorus": 5.0,
        "protein": 4.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "107001",
        "url": "https://web.archive.org/web/20210425013602/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/341-candy,-coconut-(gula-gula-kelapa).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-595",
      "name": "Idli",
      "aliases": [
        "idli",
        "idly",
        "Idli",
        "(Idli)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 377.0,
        "potassium": 63.0,
        "phosphorus": 58.0,
        "protein": 4.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221005",
        "url": "https://web.archive.org/web/20210425014002/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/595-(idli).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-635",
      "name": "Ikan Bilis Sambal",
      "aliases": [
        "ikan bilis",
        "ikan bilis sambal",
        "anchovy sambal",
        "Ikan bilis sambal",
        "Anchovy, dried, fried in chilli (Ikan bilis sambal)",
        "Ikan Bilis Sambal"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 428.0,
        "potassium": 328.0,
        "phosphorus": 469.0,
        "protein": 28.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223003",
        "url": "https://web.archive.org/web/20170501065025/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/635-anchovy,-dried,-fried-in-chilli-(ikan-bilis-sambal)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-643",
      "name": "Ikan Kembong Goreng",
      "aliases": [
        "ikan kembong goreng",
        "fried mackerel",
        "Ikan kembong goreng",
        "Indian mackerel, fried (Ikan kembong goreng)",
        "Ikan Kembong Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 169.0,
        "potassium": 508.0,
        "phosphorus": 591.0,
        "protein": 31.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223011",
        "url": "https://web.archive.org/web/20181017182223/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/643-indian-mackerel,-fried-(ikan-kembong-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-642",
      "name": "Ikan Kembong Kari",
      "aliases": [
        "ikan kembong",
        "ikan kembong kari",
        "mackerel curry",
        "Ikan kembong kari",
        "Indian mackerel, curry (Ikan kembong kari)",
        "Ikan Kembong Kari"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 139.0,
        "potassium": 389.0,
        "phosphorus": 544.0,
        "protein": 16.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223010",
        "url": "https://web.archive.org/web/20210425084413/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/642-indian-mackerel,-curry-(ikan-kembong-kari).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-656",
      "name": "Ikan Tongkol Masak Lemak",
      "aliases": [
        "ikan tongkol",
        "ikan tongkol masak lemak",
        "tuna coconut milk",
        "Ikan tongkol masak lemak",
        "Tuna, cooked in coconut milk (Ikan tongkol masak lemak)",
        "Ikan Tongkol Masak Lemak"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 35.0,
        "potassium": 359.0,
        "phosphorus": 349.0,
        "protein": 15.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223024",
        "url": "https://web.archive.org/web/20170501063742/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/656-tuna,-cooked-in-coconut-milk-(ikan-tongkol-masak-lemak)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-350",
      "name": "Jeli Strawberi",
      "aliases": [
        "jeli",
        "strawberi",
        "strawberry jelly",
        "Jeli, berperisa strawberi",
        "Jelly crystals, strawberry flavoured (Jeli, berperisa strawberi)",
        "Jeli Strawberi"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 110.0,
        "potassium": 1207.0,
        "phosphorus": 225.0,
        "protein": 9.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "107010",
        "url": "https://web.archive.org/web/20210425013643/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/350-jelly-crystals,-strawberry-flavoured-(jeli,-berperisa-strawberi).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "jus-oren",
      "name": "Jus Oren (Orange Juice)",
      "aliases": [
        "jus oren",
        "jus limau",
        "orange juice"
      ],
      "type": "drink",
      "serving": "1 cup (248 g)",
      "values": {
        "sodium": 2.5,
        "potassium": 496.0,
        "phosphorus": 42.2,
        "protein": 1.7
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169098",
        "url": "https://fdc.nal.usda.gov/food-details/169098/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Orange juice, raw (Includes foods for USDA's Food Distribution Program); 1 cup (248 g) from SR Legacy; values per 100 g: sodium 1.0 mg, potassium 200.0 mg, phosphorus 17.0 mg, protein 0.7 g"
      }
    },
    {
      "id": "myfcd-211",
      "name": "Kacang Pea Goreng Bergaram",
      "aliases": [
        "kacang pea",
        "kacang pea goreng",
        "fried peas",
        "Kacang pea, goreng bergaram",
        "Peas, salted, fried (Kacang pea, goreng bergaram)",
        "Kacang Pea Goreng Bergaram"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 360.0,
        "potassium": 76.0,
        "phosphorus": 331.0,
        "protein": 13.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105074",
        "url": "https://web.archive.org/web/20210424113956/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/211--peas,-salted,-fried-(kacang-pea,-goreng-bergaram).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-628",
      "name": "Kari Ayam",
      "aliases": [
        "kari ayam",
        "chicken curry",
        "Kari ayam",
        "Chicken curry (Kari ayam)",
        "Kari Ayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 117.0,
        "potassium": 192.0,
        "phosphorus": 234.0,
        "protein": 17.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222013",
        "url": "https://web.archive.org/web/20161214125645/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/628-chicken-curry-(kari-ayam)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-619",
      "name": "Kari Daging",
      "aliases": [
        "kari daging",
        "beef curry",
        "Kari daging lembu",
        "Beef curry (Kari daging lembu)",
        "Kari Daging"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 74.0,
        "potassium": 147.0,
        "phosphorus": 349.0,
        "protein": 14.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222004",
        "url": "https://web.archive.org/web/20210425084236/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/619-beef-curry-(kari-daging-lembu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-632",
      "name": "Kari Kambing",
      "aliases": [
        "kari kambing",
        "mutton curry",
        "Kari kambing",
        "Mutton curry (Kari kambing)",
        "Kari Kambing"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 142.0,
        "potassium": 136.0,
        "phosphorus": 140.0,
        "protein": 15.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222017",
        "url": "https://web.archive.org/web/20190305202919/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/632-mutton-curry-(kari-kambing)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-700",
      "name": "Karipap Pusing",
      "aliases": [
        "karipap",
        "karipap pusing",
        "curry puff",
        "Karipap pusing",
        "Currypuff, twisted (Karipap pusing)",
        "Karipap Pusing"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 286.0,
        "potassium": 212.0,
        "phosphorus": 56.0,
        "protein": 5.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212007",
        "url": "https://web.archive.org/web/20190514025941/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/700-currypuff-twisted-karipap-pusing",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-695",
      "name": "Kek Biasa",
      "aliases": [
        "kek",
        "kek biasa",
        "cake",
        "Kek biasa",
        "Cake plain (Kek biasa)",
        "Kek Biasa"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 355.0,
        "potassium": 38.0,
        "phosphorus": 160.0,
        "protein": 7.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212002",
        "url": "https://web.archive.org/web/20190104003909/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/695-cake-plain-kek-biasa",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-754",
      "name": "Kentang Goreng",
      "aliases": [
        "kentang goreng",
        "french fries",
        "chips",
        "Kentang goreng",
        "French fries (Kentang goreng)",
        "Kentang Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 60.0,
        "potassium": 460.0,
        "phosphorus": 71.0,
        "protein": 3.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231007",
        "url": "https://web.archive.org/web/20181009175329/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/754-french-fries-kentang-goreng",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-77",
      "name": "Keropok Ubi Kentang (Potato Chips)",
      "aliases": [
        "Mister Potato",
        "Lay's",
        "Lays",
        "Pringles",
        "kerepek kentang",
        "kerepek",
        "keropok ubi",
        "potato chips",
        "chips",
        "Keropok ubi kentang",
        "Potato chips (Keropok ubi kentang)",
        "Keropok Ubi Kentang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 712.0,
        "potassium": 406.0,
        "phosphorus": 130.0,
        "protein": 5.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "102004",
        "url": "https://web.archive.org/web/20210424040835/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/77--potato-chips-(keropok-ubi-kentang).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "kopi-o",
      "name": "Kopi O (Black Coffee)",
      "aliases": [
        "kopi",
        "kopi o",
        "black coffee",
        "brewed coffee"
      ],
      "type": "drink",
      "serving": "1 cup (237 g)",
      "values": {
        "sodium": 4.7,
        "potassium": 116.1,
        "phosphorus": 7.1,
        "protein": 0.3
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171890",
        "url": "https://fdc.nal.usda.gov/food-details/171890/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beverages, coffee, brewed, prepared with tap water; 1 cup (237 g) from SR Legacy; values per 100 g: sodium 2.0 mg, potassium 49.0 mg, phosphorus 3.0 mg, protein 0.12 g"
      }
    },
    {
      "id": "myfcd-712",
      "name": "Kuih Keria",
      "aliases": [
        "kuih keria",
        "kuih",
        "Kuih keria",
        "Kuih Keria"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 81.0,
        "potassium": 164.0,
        "phosphorus": 59.0,
        "protein": 2.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212019",
        "url": "https://web.archive.org/web/20181014040730/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/712-kuih-keria",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-714",
      "name": "Kuih Lidah Kucing",
      "aliases": [
        "kuih lidah kucing",
        "kuih",
        "Kuih lidah kucing",
        "Kuih Lidah Kucing"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 587.0,
        "potassium": 87.0,
        "phosphorus": 64.0,
        "protein": 7.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212021",
        "url": "https://web.archive.org/web/20210425151843/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/714-kuih-lidah-kucing.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-715",
      "name": "Kuih Tat Nenas",
      "aliases": [
        "kuih tat",
        "kuih tat nenas",
        "pineapple tart",
        "kuih",
        "Kuih tat nenas",
        "Pineapple tart (Kuih tat nenas)",
        "Kuih Tat Nenas"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 310.0,
        "potassium": 90.0,
        "phosphorus": 54.0,
        "protein": 6.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212022",
        "url": "https://web.archive.org/web/20210425151847/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/715-pineapple-tart-kuih-tat-nenas.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-36",
      "name": "Kuih Teow",
      "aliases": [
        "kuih teow",
        "kway teow",
        "rice noodle",
        "Kuih-teow",
        "Noodle, rice (Kuih-teow)",
        "Kuih Teow"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 6.0,
        "potassium": 14.3,
        "phosphorus": 27.0,
        "protein": 3.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101026",
        "url": "https://web.archive.org/web/20170622073239/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/36-noodle,-rice-(kuih-teow)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-596",
      "name": "Kuih Teow Bandung",
      "aliases": [
        "kuih teow bandung",
        "rice noodle",
        "Kuih-teow Bandung",
        "Kuih-teow (rice noodle), Bandung style (Kuih-teow Bandung)",
        "Kuih Teow Bandung"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 254.0,
        "potassium": 129.0,
        "phosphorus": 72.0,
        "protein": 3.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221006",
        "url": "https://web.archive.org/web/20210425014006/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/596-kuih-teow-(rice-noodle),-bandung-style-(kuih-teow-bandung).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-597",
      "name": "Kuih Teow Goreng",
      "aliases": [
        "kuih teow goreng",
        "char kway teow",
        "rice noodle",
        "Kuih-teow goreng",
        "Kuih-teow (rice noodle), fried (Kuih-teow goreng)",
        "Kuih Teow Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 501.0,
        "potassium": 135.0,
        "phosphorus": 44.0,
        "protein": 5.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221007",
        "url": "https://web.archive.org/web/20181130101323/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/597-kuih-teow-(rice-noodle),-fried-(kuih-teow-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-598",
      "name": "Mee Bandung",
      "aliases": [
        "mee bandung",
        "wheat noodle",
        "Mee Bandung",
        "Mee (wheat noodle), Bandung style (Mee Bandung)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 493.0,
        "potassium": 401.0,
        "phosphorus": 81.0,
        "protein": 4.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221008",
        "url": "https://web.archive.org/web/20210425014015/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/598-mee-(wheat-noodle),-bandung-style-(mee-bandung).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-72",
      "name": "Mee Basah",
      "aliases": [
        "mee basah",
        "Mee basah",
        "Noodle, wet (Mee basah)",
        "Mee Basah"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 163.0,
        "potassium": 35.0,
        "phosphorus": 2.0,
        "protein": 4.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101062",
        "url": "https://web.archive.org/web/20210424040812/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/72-noodle,-wet-(mee-basah).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-600",
      "name": "Mee Goreng",
      "aliases": [
        "mee goreng",
        "mee goreng mamak",
        "fried noodles",
        "wheat noodle",
        "Mee goreng",
        "Mee (wheat noodle), fried (Mee goreng)",
        "Mee Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 654.0,
        "potassium": 46.0,
        "phosphorus": 32.0,
        "protein": 5.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221010",
        "url": "https://web.archive.org/web/20181129103659/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/600-mee-(wheat-noodle),-fried-(mee-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-38",
      "name": "Mee Hoon",
      "aliases": [
        "mee hoon",
        "bihun",
        "rice vermicelli",
        "Mee-hoon",
        "Noodle, rice (Mee-hoon)",
        "Mee Hoon"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 7.0,
        "potassium": 16.0,
        "phosphorus": 62.0,
        "protein": 11.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101028",
        "url": "https://web.archive.org/web/20190112211821/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/38-noodle,-rice-(mee-hoon)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-602",
      "name": "Mee Hoon Bandung",
      "aliases": [
        "mee hoon bandung",
        "bihun bandung",
        "rice noodle",
        "Mee-hoon Bandung",
        "Mee-hoon (rice noodle), Bandung style (Mee-hoon Bandung)",
        "Mee Hoon Bandung"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 221.0,
        "potassium": 179.0,
        "phosphorus": 80.0,
        "protein": 3.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221012",
        "url": "https://web.archive.org/web/20181220225106/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/602-mee-hoon-(rice-noodle),-bandung-style-(mee-hoon-bandung)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-603",
      "name": "Mee Hoon Goreng",
      "aliases": [
        "mee hoon goreng",
        "bihun goreng",
        "rice noodle",
        "Mee-hoon goreng",
        "Mee-hoon (rice noodle), fried (Mee-hoon goreng)",
        "Mee Hoon Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 425.0,
        "potassium": 38.0,
        "phosphorus": 62.0,
        "protein": 4.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221013",
        "url": "https://web.archive.org/web/20190112211835/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/603-mee-hoon-(rice-noodle),-fried-(mee-hoon-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-599",
      "name": "Mee Kari",
      "aliases": [
        "mee kari",
        "mee curry",
        "wheat noodle",
        "Mee kari",
        "Mee (wheat noodle), curry (Mee kari)",
        "Mee Kari"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 599.0,
        "potassium": 202.0,
        "phosphorus": 11.0,
        "protein": 2.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221009",
        "url": "https://web.archive.org/web/20190112211829/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/599-mee-(wheat-noodle),-curry-(mee-kari)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-70",
      "name": "Mee Kering",
      "aliases": [
        "mee",
        "mee kering",
        "Mee kering",
        "Noodle, dry (Mee kering)",
        "Mee Kering"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 614.0,
        "potassium": 32.0,
        "phosphorus": 54.0,
        "protein": 10.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101060",
        "url": "https://web.archive.org/web/20210424040800/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/70-noodle,-dry-(mee-kering).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-40",
      "name": "Mee Laksa Basah",
      "aliases": [
        "mee laksa",
        "laksa",
        "Mee laksa, basah",
        "Noodle Laksa, thick, wet (Mee laksa, basah)",
        "Mee Laksa Basah"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 19.0,
        "potassium": 17.0,
        "phosphorus": 5.0,
        "protein": 0.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101030",
        "url": "https://web.archive.org/web/20210423210738/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/40-noodle-laksa,-thick,-wet-(mee-laksa,-basah).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-41",
      "name": "Mee Laksa Kering",
      "aliases": [
        "mee laksa",
        "laksa",
        "Mee laksa, kering",
        "Noodle Laksa, thick, dry (Mee laksa, kering)",
        "Mee Laksa Kering"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 1.0,
        "potassium": 10.0,
        "phosphorus": 35.0,
        "protein": 8.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101031",
        "url": "https://web.archive.org/web/20210423210743/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/41-noodle-laksa,-thick,-dry-(mee-laksa,-kering).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-71",
      "name": "Mee Segera (Instant Noodles)",
      "aliases": [
        "mee segera",
        "instant noodle",
        "maggi",
        "Mee kering, segera",
        "Noodle, dry, instant (Mee kering, segera)",
        "Mee Segera (Instant Noodles)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 103.0,
        "potassium": 46.0,
        "phosphorus": 105.0,
        "protein": 9.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101061",
        "url": "https://web.archive.org/web/20210424040808/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/71-noodle,-dry,-instant-(mee-kering,-segera).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-601",
      "name": "Mee Sup",
      "aliases": [
        "mee sup",
        "mee soup",
        "wheat noodle",
        "Mee sup",
        "Mee (wheat noodle), soup (Mee sup)",
        "Mee Sup"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 301.0,
        "potassium": 28.0,
        "phosphorus": 27.0,
        "protein": 3.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221011",
        "url": "https://web.archive.org/web/20181122131124/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/601-mee-(wheat-noodle),-soup-(mee-sup)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "milo",
      "name": "Milo (Chocolate Malted Drink)",
      "aliases": [
        "milo",
        "minuman malt",
        "chocolate malted drink"
      ],
      "type": "drink",
      "serving": "1 cup (265 g)",
      "values": {
        "sodium": 159.0,
        "potassium": 455.8,
        "phosphorus": 241.2,
        "protein": 8.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174867",
        "url": "https://fdc.nal.usda.gov/food-details/174867/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beverages, Malted drink mix, chocolate, powder, prepared with whole milk; 1 cup (265 g) from SR Legacy; values per 100 g: sodium 60.0 mg, potassium 172.0 mg, phosphorus 91.0 mg, protein 3.37 g"
      }
    },
    {
      "id": "minuman-oren",
      "name": "Minuman Oren (Orange Drink)",
      "aliases": [
        "minuman oren",
        "orange drink",
        "sirap oren"
      ],
      "type": "drink",
      "serving": "1 cup (249 g)",
      "values": {
        "sodium": 5.0,
        "potassium": 104.6,
        "phosphorus": 10.0,
        "protein": 0.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169044",
        "url": "https://fdc.nal.usda.gov/food-details/169044/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beverages, Orange juice drink; 1 cup (249 g) from SR Legacy; values per 100 g: sodium 2.0 mg, potassium 42.0 mg, phosphorus 4.0 mg, protein 0.2 g"
      }
    },
    {
      "id": "myfcd-608",
      "name": "Nasi Ayam",
      "aliases": [
        "nasi ayam",
        "chicken rice",
        "Nasi ayam",
        "Rice, chicken (Nasi ayam)",
        "Nasi Ayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 305.0,
        "potassium": 60.0,
        "phosphorus": 59.0,
        "protein": 7.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221018",
        "url": "https://web.archive.org/web/20170315024352/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/608-rice,-chicken-(nasi-ayam)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-607",
      "name": "Nasi Briyani",
      "aliases": [
        "nasi briyani",
        "nasi biryani",
        "briyani",
        "rice only",
        "Nasi briyani, nasi sahaja",
        "Rice, briyani (rice only) (Nasi briyani, nasi sahaja)",
        "Nasi Briyani"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 267.0,
        "potassium": 18.0,
        "phosphorus": 27.0,
        "protein": 3.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221017",
        "url": "https://web.archive.org/web/20170315045734/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/607-rice,-briyani-(rice-only)-(nasi-briyani,-nasi-sahaja)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-610",
      "name": "Nasi Dagang",
      "aliases": [
        "nasi dagang",
        "Nasi dagang",
        "Rice, \"dagang\" (Nasi dagang)",
        "Nasi Dagang"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 171.0,
        "potassium": 20.0,
        "phosphorus": 60.0,
        "protein": 3.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221020",
        "url": "https://web.archive.org/web/20210425084159/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/610-rice,-_dagang_-(nasi-dagang).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-611",
      "name": "Nasi Goreng",
      "aliases": [
        "nasi goreng",
        "fried rice",
        "Nasi goreng",
        "Rice, fried (Nasi goreng)",
        "Nasi Goreng"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 444.0,
        "potassium": 143.0,
        "phosphorus": 52.0,
        "protein": 4.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221021",
        "url": "https://web.archive.org/web/20180314205927/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/611-rice,-fried-(nasi-goreng)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-790",
      "name": "Nasi Goreng Ayam",
      "aliases": [
        "nasi goreng ayam",
        "chicken fried rice",
        "Nasi goreng dengan daging ayam",
        "Fried rice with chicken pieces (Nasi goreng dengan daging ayam)",
        "Nasi Goreng Ayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 126.0,
        "potassium": 134.0,
        "phosphorus": 203.0,
        "protein": 6.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "237001",
        "url": "https://web.archive.org/web/20181110163032/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/790-fried-rice-with-chicken-pieces-nasi-goreng-dengan-daging-ayam",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-609",
      "name": "Nasi Lemak",
      "aliases": [
        "nasi lemak",
        "nasilemak",
        "Nasi lemak",
        "Rice, coconut milk (Nasi lemak)",
        "Nasi Lemak"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 338.0,
        "potassium": 121.0,
        "phosphorus": 51.0,
        "protein": 4.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221019",
        "url": "https://web.archive.org/web/20170626143849/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/609-rice,-coconut-milk-(nasi-lemak)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-612",
      "name": "Nasi Minyak",
      "aliases": [
        "nasi minyak",
        "Nasi minyak",
        "Rice, \"oily\" (Nasi minyak)",
        "Nasi Minyak"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 236.0,
        "potassium": 50.0,
        "phosphorus": 30.0,
        "protein": 3.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221022",
        "url": "https://web.archive.org/web/20170315045135/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/612-rice,-%22oily%22-(nasi-minyak)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-24",
      "name": "Nasi Putih (Cooked Rice)",
      "aliases": [
        "nasi",
        "nasi putih",
        "rice",
        "cooked rice",
        "Nasi",
        "Rice, cooked (Nasi)",
        "Nasi Putih (Cooked Rice)"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 6.0,
        "potassium": 6.0,
        "phosphorus": 26.0,
        "protein": 2.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101014",
        "url": "https://web.archive.org/web/20170316033653/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/24-rice,-cooked-(nasi)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-660",
      "name": "Pengat Keledek",
      "aliases": [
        "pengat keledek",
        "pengat",
        "Pengat keledek, gula merah",
        "(Pengat keledek, gula merah)",
        "Pengat Keledek"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 187.0,
        "potassium": 685.0,
        "phosphorus": 107.0,
        "protein": 2.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "224003",
        "url": "https://web.archive.org/web/20170419152611/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/660-(pengat-keledek,-gula-merah)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-18",
      "name": "Popcorn Perisa Durian",
      "aliases": [
        "popcorn",
        "pop corn",
        "durian popcorn",
        "\"Pop corn\" berperisa durian",
        "Pop corn, durian flavoured (\"Pop corn\" berperisa durian)",
        "Popcorn Perisa Durian"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 281.9,
        "potassium": 85.1,
        "phosphorus": 70.9,
        "protein": 6.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101008",
        "url": "https://web.archive.org/web/20210423210559/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/18-pop-corn,-durian-flavoured-(_pop-corn_-berperisa-durian).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-604",
      "name": "Putu Bambu",
      "aliases": [
        "putu bambu",
        "Putu bambu",
        "(Putu bambu)",
        "Putu Bambu"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 60.0,
        "potassium": 23.0,
        "phosphorus": 116.0,
        "protein": 5.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221014",
        "url": "https://web.archive.org/web/20210425014041/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/604-(putu-bambu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-605",
      "name": "Putu Mayam",
      "aliases": [
        "putu mayam",
        "putu mayang",
        "Putu mayam",
        "(Putu mayam)",
        "Putu Mayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 117.0,
        "potassium": 44.0,
        "phosphorus": 66.0,
        "protein": 2.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221015",
        "url": "https://web.archive.org/web/20210425014045/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/605-(putu-mayam).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-620",
      "name": "Rendang Daging",
      "aliases": [
        "rendang",
        "rendang daging",
        "beef rendang",
        "Rendang daging lembu",
        "Beef rendang (Rendang daging lembu)",
        "Rendang Daging"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 318.0,
        "potassium": 253.0,
        "phosphorus": 110.0,
        "protein": 18.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222005",
        "url": "https://web.archive.org/web/20210425084240/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/620-beef-rendang-(rendang-daging-lembu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-613",
      "name": "Roti Canai",
      "aliases": [
        "roti canai",
        "roti prata",
        "roti kosong",
        "Roti canai",
        "(Roti canai)",
        "Roti Canai"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 536.0,
        "potassium": 152.0,
        "phosphorus": 129.0,
        "protein": 7.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221023",
        "url": "https://web.archive.org/web/20170701145003/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/613-(roti-canai)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-59",
      "name": "Roti Kelapa",
      "aliases": [
        "roti kelapa",
        "coconut bread",
        "Roti kelapa",
        "Bread, coconut (Roti kelapa)",
        "Roti Kelapa"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 76.0,
        "potassium": 119.0,
        "phosphorus": 103.0,
        "protein": 13.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101049",
        "url": "https://web.archive.org/web/20151122031646/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/59-bread,-coconut-(roti-kelapa)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-62",
      "name": "Roti Mil Penuh",
      "aliases": [
        "roti mil penuh",
        "wholemeal bread",
        "Roti mil penuh",
        "Bread, wholemeal (Roti mil penuh)",
        "Roti Mil Penuh"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 311.0,
        "potassium": 68.0,
        "phosphorus": 100.0,
        "protein": 8.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101052",
        "url": "https://web.archive.org/web/20151122032048/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/62-bread,-wholemeal-(roti-mil-penuh)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-61",
      "name": "Roti Putih",
      "aliases": [
        "roti putih",
        "white bread",
        "Roti putih",
        "Bread, white (Roti putih)",
        "Roti Putih"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 340.0,
        "potassium": 59.0,
        "phosphorus": 77.0,
        "protein": 9.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101051",
        "url": "https://web.archive.org/web/20151122031656/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/61-bread,-white-(roti-putih)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-614",
      "name": "Roti Telur",
      "aliases": [
        "roti telur",
        "Roti telur",
        "(Roti telur)",
        "Roti Telur"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 392.0,
        "potassium": 141.0,
        "phosphorus": 154.0,
        "protein": 9.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "221024",
        "url": "https://web.archive.org/web/20170630202203/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/614-(roti-telur)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-716",
      "name": "Sandwich Sardin",
      "aliases": [
        "sandwich sardin",
        "sardin sandwich",
        "Sandwich sardin",
        "Sandwich, sardine (Sandwich sardin)",
        "Sandwich Sardin"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 456.0,
        "potassium": 93.0,
        "phosphorus": 80.0,
        "protein": 7.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212023",
        "url": "https://web.archive.org/web/20210425151852/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/716-sandwich-sardine-sandwich-sardin.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-781",
      "name": "Sandwich Tuna",
      "aliases": [
        "sandwich tuna",
        "tuna sandwich",
        "Sandwic dgn ikan tuna, dll",
        "Sandwich with tuna fish, etc (Sandwic dgn ikan tuna, dll)",
        "Sandwich Tuna"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 490.0,
        "potassium": 240.0,
        "phosphorus": 141.0,
        "protein": 20.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "235001",
        "url": "https://web.archive.org/web/20190503074918/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/781-sandwich-with-tuna-fish-etc-sandwic-dgn-ikan-tuna-dll",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-631",
      "name": "Satay Ayam",
      "aliases": [
        "satay ayam",
        "chicken satay",
        "Satay ayam",
        "Chicken satay (Satay ayam)",
        "Satay Ayam"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 135.0,
        "potassium": 221.0,
        "phosphorus": 335.0,
        "protein": 18.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222016",
        "url": "https://web.archive.org/web/20170625225757/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/631-chicken-satay-(satay-ayam)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-621",
      "name": "Satay Daging",
      "aliases": [
        "satay daging",
        "beef satay",
        "Satay daging lembu",
        "Beef satay (Satay daging lembu)",
        "Satay Daging"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 92.0,
        "potassium": 202.0,
        "phosphorus": 462.0,
        "protein": 20.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "222006",
        "url": "https://web.archive.org/web/20210425084244/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/621-beef-satay-(satay-daging-lembu).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-522",
      "name": "Serbuk Ais Krim",
      "aliases": [
        "ais krim",
        "ice cream powder",
        "Serbuk ais krim",
        "Ice cream powder (Serbuk ais krim)",
        "Serbuk Ais Krim"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 370.0,
        "potassium": 670.0,
        "phosphorus": 400.0,
        "protein": 12.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "111006",
        "url": "https://web.archive.org/web/20151121014155/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/522-ice-cream-powder-(serbuk-ais-krim)-",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-15",
      "name": "Snek Jagung Ayam",
      "aliases": [
        "kerepek",
        "snek jagung",
        "chicken corn snack",
        "Snek jagung berperisa ayam",
        "Corn snack, chicken flavoured (Snek jagung berperisa ayam)",
        "Snek Jagung Ayam"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 703.3,
        "potassium": 45.9,
        "phosphorus": 50.6,
        "protein": 6.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101005",
        "url": "https://web.archive.org/web/20151122031559/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/15-corn-snack,-chicken-flavoured-(snek-jagung-berperisa-ayam)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-17",
      "name": "Snek Jagung Coklat",
      "aliases": [
        "kerepek",
        "snek jagung",
        "chocolate corn stick",
        "Snek jagung berperisa coklat",
        "Corn stick, chocolate flavoured (Snek jagung berperisa coklat)",
        "Snek Jagung Coklat"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 17.7,
        "potassium": 83.1,
        "phosphorus": 70.5,
        "protein": 5.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101007",
        "url": "https://web.archive.org/web/20210423210554/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/17-corn-stick,-chocolate-flavoured-(snek-jagung-berperisa-coklat).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-14",
      "name": "Snek Jagung Keju",
      "aliases": [
        "kerepek",
        "snek jagung",
        "cheese corn snack",
        "Snek jagung berperisa keju",
        "Corn snack, cheese flavoured (Snek jagung berperisa keju)",
        "Snek Jagung Keju"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 483.0,
        "potassium": 54.9,
        "phosphorus": 114.0,
        "protein": 9.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101004",
        "url": "https://web.archive.org/web/20151122031555/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/14-corn-snack,-cheese-flavoured-(snek-jagung-berperisa-keju)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-73",
      "name": "Snek Mee Ayam",
      "aliases": [
        "snek mee",
        "mee snack",
        "Snek mee berperisa ayam",
        "Noodle snack, chicken flavoured (Snek mee berperisa ayam)",
        "Snek Mee Ayam"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 612.6,
        "potassium": 88.3,
        "phosphorus": 134.8,
        "protein": 11.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101063",
        "url": "https://web.archive.org/web/20210424040818/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/73-noodle-snack,-chicken-flavoured-(snek-mee-berperisa-ayam).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-639",
      "name": "Sotong Sambal",
      "aliases": [
        "sotong sambal",
        "sotong",
        "Sotong kecil sambal",
        "Cuttlefish, small, fried in chilli (Sotong kecil sambal)",
        "Sotong Sambal"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 158.0,
        "potassium": 81.0,
        "phosphorus": 181.0,
        "protein": 13.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223007",
        "url": "https://web.archive.org/web/20210425084400/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/639-cuttlefish,-small,-fried-in-chilli-(sotong-kecil-sambal).html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "susu-coklat",
      "name": "Susu Coklat (Chocolate Milk)",
      "aliases": [
        "susu coklat",
        "chocolate milk"
      ],
      "type": "drink",
      "serving": "1 cup (250 g)",
      "values": {
        "sodium": 150.0,
        "potassium": 417.5,
        "phosphorus": 252.5,
        "protein": 7.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "170879",
        "url": "https://fdc.nal.usda.gov/food-details/170879/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Milk, chocolate, fluid, commercial, whole, with added vitamin A and vitamin D; 1 cup (250 g) from SR Legacy; values per 100 g: sodium 60.0 mg, potassium 167.0 mg, phosphorus 101.0 mg, protein 3.17 g"
      }
    },
    {
      "id": "susu-lembu",
      "name": "Susu Lembu (Whole Milk)",
      "aliases": [
        "susu",
        "susu lembu",
        "whole milk",
        "milk"
      ],
      "type": "drink",
      "serving": "1 cup (244 g)",
      "values": {
        "sodium": 104.9,
        "potassium": 322.1,
        "phosphorus": 205.0,
        "protein": 7.7
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171265",
        "url": "https://fdc.nal.usda.gov/food-details/171265/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Milk, whole, 3.25% milkfat, with added vitamin D; 1 cup (244 g) from SR Legacy; values per 100 g: sodium 43.0 mg, potassium 132.0 mg, phosphorus 84.0 mg, protein 3.15 g"
      }
    },
    {
      "id": "susu-soya",
      "name": "Susu Soya (Sweetened Soy Milk)",
      "aliases": [
        "susu soya",
        "susu kacang soya",
        "soy milk",
        "soya milk"
      ],
      "type": "drink",
      "serving": "1 cup (244 g)",
      "values": {
        "sodium": 80.5,
        "potassium": 370.9,
        "phosphorus": 161.0,
        "protein": 8.3
      },
      "source": {
        "name": "USDA FoodData Central (FNDDS)",
        "foodId": "2705404",
        "url": "https://fdc.nal.usda.gov/food-details/2705404/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Soy milk, sweetened; 1 cup (244 g) from FNDDS; values per 100 g: sodium 33.0 mg, potassium 152.0 mg, phosphorus 66.0 mg, protein 3.41 g"
      }
    },
    {
      "id": "susu-soya-tanpa-gula",
      "name": "Susu Soya Tanpa Gula",
      "aliases": [
        "susu soya tanpa gula",
        "unsweetened soy milk"
      ],
      "type": "drink",
      "serving": "1 cup (244 g)",
      "values": {
        "sodium": 83.0,
        "potassium": 385.5,
        "phosphorus": 168.4,
        "protein": 8.7
      },
      "source": {
        "name": "USDA FoodData Central (FNDDS)",
        "foodId": "2705405",
        "url": "https://fdc.nal.usda.gov/food-details/2705405/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Soy milk, unsweetened; 1 cup (244 g) from FNDDS; values per 100 g: sodium 34.0 mg, potassium 158.0 mg, phosphorus 69.0 mg, protein 3.55 g"
      }
    },
    {
      "id": "myfcd-79",
      "name": "Tang Hoon",
      "aliases": [
        "Tang-hoon",
        "Sago noodles (Tang-hoon)",
        "Tang Hoon"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 13.0,
        "potassium": 4.0,
        "phosphorus": 17.1,
        "protein": 0.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "102006",
        "url": "https://web.archive.org/web/20210424040844/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/79-sago-noodles-(tang-hoon).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "teh-o",
      "name": "Teh O (Black Tea)",
      "aliases": [
        "teh",
        "teh o",
        "black tea",
        "hot tea"
      ],
      "type": "drink",
      "serving": "1 small cup (360 g)",
      "values": {
        "sodium": 10.8,
        "potassium": 133.2,
        "phosphorus": 3.6,
        "protein": 0.0
      },
      "source": {
        "name": "USDA FoodData Central (FNDDS)",
        "foodId": "2710488",
        "url": "https://fdc.nal.usda.gov/food-details/2710488/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Tea, hot, leaf, black; 1 small cup (360 g) from FNDDS; values per 100 g: sodium 3.0 mg, potassium 37.0 mg, phosphorus 1.0 mg, protein 0.0 g"
      }
    },
    {
      "id": "teh-tarik",
      "name": "Teh Tarik (Tea with Milk)",
      "aliases": [
        "teh tarik",
        "teh",
        "tea",
        "tea with milk",
        "hot tea with milk",
        "pulled tea"
      ],
      "type": "drink",
      "serving": "1 small cup (360 g)",
      "values": {
        "sodium": 72.0,
        "potassium": 327.6,
        "phosphorus": 176.4,
        "protein": 5.7
      },
      "source": {
        "name": "USDA FoodData Central (FNDDS)",
        "foodId": "2710506",
        "url": "https://fdc.nal.usda.gov/food-details/2710506/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Tea, hot, with milk; 1 small cup (360 g) from FNDDS; values per 100 g: sodium 20.0 mg, potassium 91.0 mg, phosphorus 49.0 mg, protein 1.58 g"
      }
    },
    {
      "id": "myfcd-750",
      "name": "Ubi Kentang Lenyek",
      "aliases": [
        "ubi kentang lenyek",
        "mashed potato",
        "Ubi kentang, lenyek",
        "Mashed potatoes (Ubi kentang, lenyek)",
        "Ubi Kentang Lenyek"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 290.0,
        "potassium": 170.0,
        "phosphorus": 50.0,
        "protein": 2.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "231003",
        "url": "https://web.archive.org/web/20181005201552/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/750-mashed-potatoes-ubi-kentang-lenyek",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-649",
      "name": "Udang Sambal",
      "aliases": [
        "udang sambal",
        "udang",
        "shrimp sambal",
        "Udang kecil sambal",
        "Shrimp, small, cooked in chilli (Udang kecil sambal)",
        "Udang Sambal"
      ],
      "type": "food",
      "serving": "100 g",
      "values": {
        "sodium": 320.0,
        "potassium": 473.0,
        "phosphorus": 684.0,
        "protein": 16.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "223017",
        "url": "https://web.archive.org/web/20180521153049/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/649-shrimp,-small,-cooked-in-chilli-(udang-kecil-sambal)",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-717",
      "name": "Yau Char Kue",
      "aliases": [
        "yau char kue",
        "yau char kway",
        "kuih",
        "Yau-car-kue",
        "Yau Char Kue"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 284.0,
        "potassium": 30.0,
        "phosphorus": 169.0,
        "protein": 8.0
      },
      "source": {
        "name": "MyFCD",
        "foodId": "212024",
        "url": "https://web.archive.org/web/20210425151857/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/717-yau-car-kue.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-53",
      "name": "Biskut Lemon Puff (Lemon Puff Biscuits)",
      "aliases": [
        "biskut lemon puff",
        "lemon puff",
        "biscuit lemon puff"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 140,
        "potassium": 51,
        "phosphorus": 70,
        "protein": 4.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101043",
        "url": "https://web.archive.org/web/20210423210239/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/53-biscuit%2c-lemon-puff-(biskut-_lemon-puff_).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-57",
      "name": "Biskut Savoury (Savoury Biscuits)",
      "aliases": [
        "biskut savoury",
        "savoury biscuits",
        "biskut masin"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 260,
        "potassium": 140,
        "phosphorus": 78,
        "protein": 5.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101047",
        "url": "https://web.archive.org/web/20210423210252/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/57-biscuit%2c-savoury-(biskut-_savoury_).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-58",
      "name": "Biskut Sultana (Sultana Biscuits)",
      "aliases": [
        "biskut sultana",
        "sultana biscuits",
        "biskut kismis"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 190,
        "potassium": 30,
        "phosphorus": 68,
        "protein": 6.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101048",
        "url": "https://web.archive.org/web/20210423210300/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/58-biscuit%2c-sultana-(biskut-sultana).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-103",
      "name": "Ngor Hiang (Spiced Bean Curd Roll)",
      "aliases": [
        "ngor hiang",
        "ngoh hiang",
        "spiced bean curd",
        "tau kua"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 193,
        "potassium": 60,
        "phosphorus": 186,
        "protein": 14.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "103018",
        "url": "https://web.archive.org/web/20200423140229/http://myfcd.moh.gov.my:80/index.php/1997-food-compositon-database/103-soya-bean-curd,-spiced-(ngor-hiong-tau-kua).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-721",
      "name": "Cokodok Pisang (Banana Fritters)",
      "aliases": [
        "cokodok pisang",
        "banana fritters",
        "cokodok",
        "pisang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 75,
        "potassium": 162,
        "phosphorus": 45,
        "protein": 3.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213003",
        "url": "https://web.archive.org/web/20210425151910/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/721-cokodok-pisang.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-722",
      "name": "Cucur Badak",
      "aliases": [
        "cucur badak",
        "cucur",
        "fritters"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 369,
        "potassium": 289,
        "phosphorus": 59,
        "protein": 5.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213004",
        "url": "https://web.archive.org/web/20210425151914/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/722-cucur-badak.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-725",
      "name": "Kerepek Ubi Kayu (Cassava Chips)",
      "aliases": [
        "kerepek ubi kayu",
        "cassava chips",
        "kerepek",
        "ubi kayu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 50,
        "potassium": 288,
        "phosphorus": 44,
        "protein": 2.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213007",
        "url": "https://web.archive.org/web/20210425151928/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/725-kerepek-ubi-kayu.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-726",
      "name": "Kuih Bangkit (Tapioca Cookies)",
      "aliases": [
        "kuih bangkit",
        "tapioca cookies",
        "kuih",
        "bangkit"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 280,
        "potassium": 80,
        "phosphorus": 26,
        "protein": 0.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213008",
        "url": "https://web.archive.org/web/20210425151932/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/726-kuih-bangkit.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-727",
      "name": "Kuih Bangkit Sagu (Sago Cookies)",
      "aliases": [
        "kuih bangkit sagu",
        "sago cookies",
        "kuih",
        "bangkit sagu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 104,
        "potassium": 84,
        "phosphorus": 110,
        "protein": 2.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213009",
        "url": "https://web.archive.org/web/20210425151936/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/727-kuih-bangkit-sagu.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-728",
      "name": "Kuih Kacang",
      "aliases": [
        "kuih kacang",
        "kuih",
        "peanut kuih"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 110,
        "potassium": 84,
        "phosphorus": 121,
        "protein": 8.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213010",
        "url": "https://web.archive.org/web/20210425151940/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/728-kuih-kacang.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-729",
      "name": "Kuih Kastard Jagung (Corn Custard Kuih)",
      "aliases": [
        "kuih kastard jagung",
        "corn custard",
        "kuih",
        "kastard jagung"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 46,
        "potassium": 35,
        "phosphorus": 13,
        "protein": 0.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213011",
        "url": "https://web.archive.org/web/20210425151945/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/729-kuih-kastard-jagung.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-730",
      "name": "Kuih Kasturi",
      "aliases": [
        "kuih kasturi",
        "kuih",
        "kasturi"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 95,
        "potassium": 185,
        "phosphorus": 110,
        "protein": 6.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213012",
        "url": "https://web.archive.org/web/20210425151950/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/730-kuih-kasturi.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-731",
      "name": "Kuih Sagu (Sago Kuih)",
      "aliases": [
        "kuih sagu",
        "sago kuih",
        "kuih",
        "sagu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 20,
        "potassium": 19,
        "phosphorus": 8,
        "protein": 0.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213013",
        "url": "https://web.archive.org/web/20210425151955/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/731-kuih-sagu.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-732",
      "name": "Kuih Talam Ubi Kayu (Cassava Layer Kuih)",
      "aliases": [
        "kuih talam ubi kayu",
        "kuih talam",
        "kuih",
        "ubi kayu"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 16,
        "potassium": 17,
        "phosphorus": 14,
        "protein": 1.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213014",
        "url": "https://web.archive.org/web/20210425152000/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/732-kuih-talam-ubi-kayu.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-733",
      "name": "Kuih Telur Labah",
      "aliases": [
        "kuih telur labah",
        "kuih",
        "telur labah"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 70,
        "potassium": 60,
        "phosphorus": 21,
        "protein": 2.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213015",
        "url": "https://web.archive.org/web/20210425152005/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/733-kuih-telur-labah.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-735",
      "name": "Lengat Pisang",
      "aliases": [
        "lengat pisang",
        "lengat",
        "pisang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 343,
        "potassium": 168,
        "phosphorus": 43,
        "protein": 3.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213017",
        "url": "https://web.archive.org/web/20210425152013/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/735-lengat-pisang.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-736",
      "name": "Lepat Pisang (Banana Glutinous Rice)",
      "aliases": [
        "lepat pisang",
        "lepat",
        "pisang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 72,
        "potassium": 1,
        "phosphorus": 30,
        "protein": 2.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213018",
        "url": "https://web.archive.org/web/20210425152017/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/736-lepat-pisang.html.tmp",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-741",
      "name": "Pisang Goreng (Fried Banana)",
      "aliases": [
        "pisang goreng",
        "fried banana",
        "banana fritters",
        "pisang",
        "goreng pisang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 83,
        "potassium": 185,
        "phosphorus": 32,
        "protein": 2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213023",
        "url": "https://web.archive.org/web/20210425152044/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/741-pisang-goreng.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-743",
      "name": "Putu Kacang",
      "aliases": [
        "putu kacang",
        "putu",
        "kacang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 26,
        "potassium": 434,
        "phosphorus": 181,
        "protein": 16.9
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213025",
        "url": "https://web.archive.org/web/20210425152052/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/743-putu-kacang.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-745",
      "name": "Popia Goreng (Fried Spring Roll)",
      "aliases": [
        "popia goreng",
        "fried spring roll",
        "popia",
        "spring roll"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 389,
        "potassium": 154,
        "phosphorus": 58,
        "protein": 3.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213027",
        "url": "https://web.archive.org/web/20210425152100/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/745-spring-roll-fried-popia-goreng.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-746",
      "name": "Vadai Kacang Dal Kuning (Yellow Lentil Fritters)",
      "aliases": [
        "vadai kacang dal kuning",
        "vadai",
        "yellow lentil fritters",
        "kacang dal"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 450,
        "potassium": 31,
        "phosphorus": 302,
        "protein": 13.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213028",
        "url": "https://web.archive.org/web/20210425152105/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/746-vadai-kacang-dal-kuning.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-747",
      "name": "Vadai Kacang Hitam (Black Gram Fritters)",
      "aliases": [
        "vadai kacang hitam",
        "vadai",
        "black gram fritters",
        "kacang hitam"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 324,
        "potassium": 28,
        "phosphorus": 205,
        "protein": 10.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "213029",
        "url": "https://web.archive.org/web/20210425152109/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/747-vadai-kacang-hitam.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "usda-168849",
      "name": "Kerepek Pisang (Banana Chips)",
      "aliases": [
        "kerepek pisang",
        "banana chips",
        "kerepek",
        "pisang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 6,
        "potassium": 536,
        "phosphorus": 56,
        "protein": 2.3
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "168849",
        "url": "https://fdc.nal.usda.gov/food-details/168849/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, banana chips; 100 g from SR Legacy; values per 100 g: sodium 6 mg, potassium 536 mg, phosphorus 56 mg, protein 2.3 g"
      }
    },
    {
      "id": "usda-173142",
      "name": "Kerepek Pisang Raja (Plantain Chips)",
      "aliases": [
        "kerepek plantain",
        "plantain chips",
        "kerepek",
        "pisang raja"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 202,
        "potassium": 786,
        "phosphorus": 78,
        "protein": 2.28
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "173142",
        "url": "https://fdc.nal.usda.gov/food-details/173142/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, plantain chips, salted; 100 g from SR Legacy; values per 100 g: sodium 202 mg, potassium 786 mg, phosphorus 78 mg, protein 2.28 g"
      }
    },
    {
      "id": "usda-173160",
      "name": "Keropok Udang (Shrimp Crackers)",
      "aliases": [
        "keropok udang",
        "shrimp cracker",
        "prawn crackers",
        "keropok",
        "udang",
        "kerepek"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 571,
        "potassium": 193,
        "phosphorus": 191,
        "protein": 7.14
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "173160",
        "url": "https://fdc.nal.usda.gov/food-details/173160/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, shrimp cracker; 100 g from SR Legacy; values per 100 g: sodium 571 mg, potassium 193 mg, phosphorus 191 mg, protein 7.14 g"
      }
    },
    {
      "id": "usda-170246",
      "name": "Popcorn Tawar (Air-popped Popcorn)",
      "aliases": [
        "popcorn",
        "pop corn",
        "popcorn tawar",
        "air popped popcorn"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 4,
        "potassium": 301,
        "phosphorus": 300,
        "protein": 12
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "170246",
        "url": "https://fdc.nal.usda.gov/food-details/170246/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, popcorn, air-popped (Unsalted); 100 g from SR Legacy; values per 100 g: sodium 4 mg, potassium 301 mg, phosphorus 300 mg, protein 12 g"
      }
    },
    {
      "id": "usda-168865",
      "name": "Kerepek Keladi (Taro Chips)",
      "aliases": [
        "kerepek keladi",
        "taro chips",
        "kerepek",
        "keladi"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 342,
        "potassium": 755,
        "phosphorus": 131,
        "protein": 2.3
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "168865",
        "url": "https://fdc.nal.usda.gov/food-details/168865/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, taro chips; 100 g from SR Legacy; values per 100 g: sodium 342 mg, potassium 755 mg, phosphorus 131 mg, protein 2.3 g"
      }
    },
    {
      "id": "usda-174783",
      "name": "Kerepek Ubi Keledek (Sweet Potato Chips)",
      "aliases": [
        "kerepek ubi keledek",
        "sweet potato chips",
        "kerepek",
        "ubi keledek"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 35,
        "potassium": 925,
        "phosphorus": 145,
        "protein": 2.94
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174783",
        "url": "https://fdc.nal.usda.gov/food-details/174783/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, sweet potato chips, unsalted; 100 g from SR Legacy; values per 100 g: sodium 35 mg, potassium 925 mg, phosphorus 145 mg, protein 2.94 g"
      }
    },
    {
      "id": "usda-167950",
      "name": "Kacang Jagung (Corn Nuts)",
      "aliases": [
        "kacang jagung",
        "cornnuts",
        "corn nuts",
        "kacang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 564,
        "potassium": 278,
        "phosphorus": 275,
        "protein": 8.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "167950",
        "url": "https://fdc.nal.usda.gov/food-details/167950/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "Snacks, KRAFT, CORNNUTS, plain; 100 g from SR Legacy; values per 100 g: sodium 564 mg, potassium 278 mg, phosphorus 275 mg, protein 8.5 g"
      }
    },
    {
      "id": "usda-167966",
      "name": "Kerepek Beras (Rice Crackers)",
      "aliases": [
        "kerepek beras",
        "rice crackers",
        "rice cracker",
        "kerepek",
        "beras"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 166,
        "potassium": 290,
        "phosphorus": 360,
        "protein": 8.2
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "167966",
        "url": "https://fdc.nal.usda.gov/food-details/167966/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Snacks, rice cracker brown rice, plain; 100 g from SR Legacy; values per 100 g: sodium 166 mg, potassium 290 mg, phosphorus 360 mg, protein 8.2 g"
      }
    },
    {
      "id": "usda-174984",
      "name": "Biskut Kraker Mentega Kacang (Peanut Butter Sandwich Crackers)",
      "aliases": [
        "peanut butter crackers",
        "peanut butter cracker",
        "biskut mentega kacang",
        "cracker"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 801,
        "potassium": 215,
        "phosphorus": 274,
        "protein": 11.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174984",
        "url": "https://fdc.nal.usda.gov/food-details/174984/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Crackers, standard snack-type, sandwich, with peanut butter filling; 100 g from SR Legacy; values per 100 g: sodium 801 mg, potassium 215 mg, phosphorus 274 mg, protein 11.5 g"
      }
    },
    {
      "id": "usda-174983",
      "name": "Biskut Kraker Keju (Cheese Sandwich Crackers)",
      "aliases": [
        "cheese crackers",
        "cheese cracker",
        "biskut keju",
        "cracker"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 978,
        "potassium": 429,
        "phosphorus": 406,
        "protein": 9.3
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174983",
        "url": "https://fdc.nal.usda.gov/food-details/174983/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Crackers, standard snack-type, sandwich, with cheese filling; 100 g from SR Legacy; values per 100 g: sodium 978 mg, potassium 429 mg, phosphorus 406 mg, protein 9.3 g"
      }
    },
    {
      "id": "usda-171867",
      "name": "Biskut Marie (Marie Biscuits)",
      "aliases": [
        "biskut marie",
        "marie biscuit",
        "marie",
        "biskut manis"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 370,
        "potassium": 307,
        "phosphorus": 193,
        "protein": 7.05
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171867",
        "url": "https://fdc.nal.usda.gov/food-details/171867/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, Marie biscuit; 100 g from SR Legacy; values per 100 g: sodium 370 mg, potassium 307 mg, phosphorus 193 mg, protein 7.05 g"
      }
    },
    {
      "id": "usda-174973",
      "name": "Wafer Vanila (Vanilla Wafers)",
      "aliases": [
        "wafer",
        "vanilla wafers",
        "wafer vanila",
        "biskut wafer"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 388,
        "potassium": 97,
        "phosphorus": 104,
        "protein": 5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174973",
        "url": "https://fdc.nal.usda.gov/food-details/174973/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, vanilla wafers, lower fat; 100 g from SR Legacy; values per 100 g: sodium 388 mg, potassium 97 mg, phosphorus 104 mg, protein 5 g"
      }
    },
    {
      "id": "usda-172714",
      "name": "Wafer Coklat (Chocolate Wafers)",
      "aliases": [
        "wafer coklat",
        "chocolate wafers",
        "wafer",
        "coklat"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 580,
        "potassium": 210,
        "phosphorus": 132,
        "protein": 6.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "172714",
        "url": "https://fdc.nal.usda.gov/food-details/172714/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, chocolate wafers; 100 g from SR Legacy; values per 100 g: sodium 580 mg, potassium 210 mg, phosphorus 132 mg, protein 6.6 g"
      }
    },
    {
      "id": "usda-167587",
      "name": "Coklat Susu (Milk Chocolate)",
      "aliases": [
        "coklat susu",
        "milk chocolate",
        "coklat",
        "chocolate"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 79,
        "potassium": 372,
        "phosphorus": 208,
        "protein": 7.65
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "167587",
        "url": "https://fdc.nal.usda.gov/food-details/167587/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Candies, milk chocolate; 100 g from SR Legacy; values per 100 g: sodium 79 mg, potassium 372 mg, phosphorus 208 mg, protein 7.65 g"
      }
    },
    {
      "id": "usda-174261",
      "name": "Kacang Tanah Goreng (Oil-roasted Peanuts)",
      "aliases": [
        "kacang tanah goreng",
        "kacang tanah",
        "oil roasted peanuts",
        "peanuts",
        "kacang"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 320,
        "potassium": 726,
        "phosphorus": 397,
        "protein": 28
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174261",
        "url": "https://fdc.nal.usda.gov/food-details/174261/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Peanuts, all types, oil-roasted, with salt; 100 g from SR Legacy; values per 100 g: sodium 320 mg, potassium 726 mg, phosphorus 397 mg, protein 28 g"
      }
    },
    {
      "id": "usda-174957",
      "name": "Biskut Graham (Graham Crackers)",
      "aliases": [
        "biskut graham",
        "graham crackers",
        "graham",
        "cracker"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 516,
        "potassium": 170,
        "phosphorus": 185,
        "protein": 6.69
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174957",
        "url": "https://fdc.nal.usda.gov/food-details/174957/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, graham crackers, plain or honey (includes cinnamon); 100 g from SR Legacy; values per 100 g: sodium 516 mg, potassium 170 mg, phosphorus 185 mg, protein 6.69 g"
      }
    },
    {
      "id": "usda-168014",
      "name": "Biskut Haiwan (Animal Crackers)",
      "aliases": [
        "biskut haiwan",
        "animal crackers",
        "animal cracker",
        "biskut"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 335,
        "potassium": 100,
        "phosphorus": 114,
        "protein": 6.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "168014",
        "url": "https://fdc.nal.usda.gov/food-details/168014/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, animal crackers (includes arrowroot, tea biscuits); 100 g from SR Legacy; values per 100 g: sodium 335 mg, potassium 100 mg, phosphorus 114 mg, protein 6.9 g"
      }
    },
    {
      "id": "usda-174956",
      "name": "Biskut Halia (Ginger Snaps)",
      "aliases": [
        "biskut halia",
        "ginger snaps",
        "ginger biscuits",
        "biskut"
      ],
      "type": "snack",
      "serving": "100 g",
      "values": {
        "sodium": 555,
        "potassium": 346,
        "phosphorus": 83,
        "protein": 5.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174956",
        "url": "https://fdc.nal.usda.gov/food-details/174956/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Cookies, gingersnaps; 100 g from SR Legacy; values per 100 g: sodium 555 mg, potassium 346 mg, phosphorus 83 mg, protein 5.6 g"
      }
    },
    {
      "id": "myfcd-225",
      "name": "Bayam (Spinach)",
      "aliases": [
        "bayam",
        "spinach",
        "por-coy"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 25,
        "potassium": 722,
        "phosphorus": 48,
        "protein": 2.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105088",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/225-spinach-(por-coy)-;-spinacia-oleracea.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-168",
      "name": "Timun (Cucumber)",
      "aliases": [
        "timun",
        "cucumber",
        "ketimun"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 13,
        "potassium": 76,
        "phosphorus": 21,
        "protein": 0.5
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105031",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/168-cucumber-(timun)-;-cucumis-sativus.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-76",
      "name": "Ubi Kentang (Potato)",
      "aliases": [
        "ubi kentang",
        "potato",
        "kentang",
        "ubi"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 33,
        "potassium": 203,
        "phosphorus": 74,
        "protein": 1.7
      },
      "source": {
        "name": "MyFCD",
        "foodId": "102003",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/76-potato-(ubi-kentang)-;-solanum-tuberosum.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-235",
      "name": "Tomato",
      "aliases": [
        "tomato",
        "tomat",
        "sayur tomato"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 16,
        "potassium": 129,
        "phosphorus": 28,
        "protein": 1.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105098",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/235-tomato-(tomato)-;-lycopersicum-esculentum.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-199",
      "name": "Sawi (Mustard Greens)",
      "aliases": [
        "sawi",
        "mustard greens",
        "kai-coy",
        "mustard leaves",
        "sawi hijau"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 7,
        "potassium": 341,
        "phosphorus": 21,
        "protein": 1.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105062",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/199-mustard-leaves,-indian-(kai-coy)-;-brassica-juncea.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-154",
      "name": "Kubis (Cabbage)",
      "aliases": [
        "kubis",
        "cabbage",
        "kobis",
        "kubis bulat"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 16,
        "potassium": 103,
        "phosphorus": 9,
        "protein": 1.6
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105017",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/154-cabbage,-common-(kobis)-;-brassica-oleracea.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-155",
      "name": "Lobak Merah (Carrot)",
      "aliases": [
        "lobak merah",
        "carrot",
        "lobak",
        "wortel"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 119,
        "potassium": 136,
        "phosphorus": 27,
        "protein": 1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105018",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/155-carrot-(lobak-merah)-;-daucas-carota.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-146",
      "name": "Kacang Panjang (Long Beans)",
      "aliases": [
        "kacang panjang",
        "long beans",
        "string beans"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 5,
        "potassium": 53,
        "phosphorus": 33,
        "protein": 2.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105009",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/146-bean,-string-(kacang-panjang)-;-vigna-sinensis.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-149",
      "name": "Brokoli (Broccoli)",
      "aliases": [
        "brokoli",
        "broccoli"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 12,
        "potassium": 226,
        "phosphorus": 66,
        "protein": 4.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105012",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/149-broccoli-(brokoli)-;-brassica-oleracea.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-202",
      "name": "Bawang (Onion)",
      "aliases": [
        "bawang",
        "onion",
        "bawang besar",
        "bawang bombay"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 14,
        "potassium": 11,
        "phosphorus": 51,
        "protein": 1.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105065",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/202-onion,-large-(bawang-besar)-;-allium-cepa.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-255",
      "name": "Pisang Embun (Banana)",
      "aliases": [
        "pisang",
        "banana",
        "pisang embun"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 13,
        "potassium": 332,
        "phosphorus": 4,
        "protein": 1.4
      },
      "source": {
        "name": "MyFCD",
        "foodId": "106008",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/255-banana-(pisang-embun).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-249",
      "name": "Epal (Apple)",
      "aliases": [
        "epal",
        "apple",
        "epal merah",
        "red apple"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 3,
        "potassium": 83,
        "phosphorus": 9,
        "protein": 0.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "106002",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/249-apple,-red-(epal-merah)--;-pyrus-malus.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-125",
      "name": "Kelapa (Coconut)",
      "aliases": [
        "kelapa",
        "coconut",
        "isi kelapa",
        "coconut flesh",
        "kelapa tua"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 3,
        "potassium": 285,
        "phosphorus": 102,
        "protein": 6.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "104009",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/125-coconut-flesh,-old-(isi-kelapa-tua).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-104",
      "name": "Tauhu (Tofu)",
      "aliases": [
        "tauhu",
        "tofu",
        "tau hoo",
        "soya bean curd",
        "tahu"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 27.9,
        "potassium": 120,
        "phosphorus": 96.8,
        "protein": 7.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "103019",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/104-soya-bean-curd-(tau-hoo).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-27",
      "name": "Beras (Rice, Uncooked)",
      "aliases": [
        "beras",
        "rice",
        "uncooked rice",
        "raw rice",
        "beras kilang",
        "polished rice"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 22,
        "potassium": 31,
        "phosphorus": 118,
        "protein": 7.1
      },
      "source": {
        "name": "MyFCD",
        "foodId": "101017",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/27-rice,-polished-(beras-kilang).html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-95",
      "name": "Kacang Dal (Lentils)",
      "aliases": [
        "kacang dal",
        "lentils",
        "lentil",
        "dal",
        "dhal"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 30,
        "potassium": 415,
        "phosphorus": 230,
        "protein": 19.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "103010",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/95-lentil-(lentil)-;-lens-esculenta.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-157",
      "name": "Bunga Kobis (Cauliflower)",
      "aliases": [
        "bunga kobis",
        "cauliflower",
        "bunga kubis"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 57,
        "potassium": 214,
        "phosphorus": 52,
        "protein": 3.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105020",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/157-cauliflower-(bunga-kobis)-;-brassica-oleracea.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-80",
      "name": "Ubi Keledek (Sweet Potato)",
      "aliases": [
        "ubi keledek",
        "sweet potato",
        "keledek",
        "ubi"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 36,
        "potassium": 210,
        "phosphorus": 32,
        "protein": 2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "102007",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/80-sweet-potato-(ubi-keledek)-;-ipomoea-batatas.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-145",
      "name": "Kacang Buncis (Green Beans)",
      "aliases": [
        "kacang buncis",
        "green beans",
        "french beans",
        "buncis"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 34,
        "potassium": 75,
        "phosphorus": 6,
        "protein": 2.3
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105008",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/145-bean,-french-(kacang-buncis)-;-phaseolus-vulgaris.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-183",
      "name": "Kai-lan (Chinese Kale)",
      "aliases": [
        "kai-lan",
        "kai lan",
        "chinese kale",
        "kailan"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 19,
        "potassium": 378,
        "phosphorus": 5,
        "protein": 2.8
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105046",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/183-kale,-chinese-(kai-lan-coy)-;-brassica-alboglabra.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "myfcd-144",
      "name": "Kacang Botol (Winged Bean)",
      "aliases": [
        "kacang botol",
        "winged bean",
        "kacang botor",
        "four-angled bean"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 2,
        "potassium": 91,
        "phosphorus": 31,
        "protein": 2.2
      },
      "source": {
        "name": "MyFCD",
        "foodId": "105007",
        "url": "https://web.archive.org/web/20210428133635/https://myfcd.moh.gov.my/index.php/1997-food-compositon-database/144-bean,-four-angled-(kacang-botor)-;-psophocarpus-tetragonolobus.html",
        "officialUrl": "https://myfcd.moh.gov.my/",
        "note": "100 g edible portion"
      }
    },
    {
      "id": "usda-169301",
      "name": "Kangkung (Water Spinach)",
      "aliases": [
        "kangkung",
        "water spinach",
        "water convolvulus",
        "kangkong"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 113,
        "potassium": 312,
        "phosphorus": 39,
        "protein": 2.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169301",
        "url": "https://fdc.nal.usda.gov/food-details/169301/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Water convolvulus,raw; 100 g from SR Legacy; values per 100 g: sodium 113 mg, potassium 312 mg, phosphorus 39 mg, protein 2.6 g"
      }
    },
    {
      "id": "usda-169260",
      "name": "Bendi (Okra)",
      "aliases": [
        "bendi",
        "okra",
        "lady's fingers",
        "ladies fingers",
        "kacang bendi"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 7,
        "potassium": 299,
        "phosphorus": 61,
        "protein": 1.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169260",
        "url": "https://fdc.nal.usda.gov/food-details/169260/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Okra, raw; 100 g from SR Legacy; values per 100 g: sodium 7 mg, potassium 299 mg, phosphorus 61 mg, protein 1.9 g"
      }
    },
    {
      "id": "usda-169097",
      "name": "Oren (Orange)",
      "aliases": [
        "oren",
        "orange",
        "limau",
        "limau manis"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 0,
        "potassium": 181,
        "phosphorus": 14,
        "protein": 0.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169097",
        "url": "https://fdc.nal.usda.gov/food-details/169097/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Oranges, raw, all commercial varieties; 100 g from SR Legacy; values per 100 g: sodium 0 mg, potassium 181 mg, phosphorus 14 mg, protein 0.9 g"
      }
    },
    {
      "id": "usda-169926",
      "name": "Betik (Papaya)",
      "aliases": [
        "betik",
        "papaya",
        "pawpaw"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 8,
        "potassium": 182,
        "phosphorus": 10,
        "protein": 0.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169926",
        "url": "https://fdc.nal.usda.gov/food-details/169926/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Papayas, raw; 100 g from SR Legacy; values per 100 g: sodium 8 mg, potassium 182 mg, phosphorus 10 mg, protein 0.5 g"
      }
    },
    {
      "id": "usda-167765",
      "name": "Tembikai (Watermelon)",
      "aliases": [
        "tembikai",
        "watermelon",
        "tembikai merah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 1,
        "potassium": 112,
        "phosphorus": 11,
        "protein": 0.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "167765",
        "url": "https://fdc.nal.usda.gov/food-details/167765/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Watermelon, raw; 100 g from SR Legacy; values per 100 g: sodium 1 mg, potassium 112 mg, phosphorus 11 mg, protein 0.6 g"
      }
    },
    {
      "id": "usda-169124",
      "name": "Nanas (Pineapple)",
      "aliases": [
        "nanas",
        "pineapple"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 1,
        "potassium": 109,
        "phosphorus": 8,
        "protein": 0.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169124",
        "url": "https://fdc.nal.usda.gov/food-details/169124/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Pineapple, raw, all varieties; 100 g from SR Legacy; values per 100 g: sodium 1 mg, potassium 109 mg, phosphorus 8 mg, protein 0.5 g"
      }
    },
    {
      "id": "usda-168192",
      "name": "Durian",
      "aliases": [
        "durian",
        "raja buah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 2,
        "potassium": 436,
        "phosphorus": 39,
        "protein": 1.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "168192",
        "url": "https://fdc.nal.usda.gov/food-details/168192/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Durian, raw or frozen; 100 g from SR Legacy; values per 100 g: sodium 2 mg, potassium 436 mg, phosphorus 39 mg, protein 1.5 g"
      }
    },
    {
      "id": "usda-169910",
      "name": "Mangga (Mango)",
      "aliases": [
        "mangga",
        "mango",
        "mempela"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 1,
        "potassium": 168,
        "phosphorus": 14,
        "protein": 0.8
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169910",
        "url": "https://fdc.nal.usda.gov/food-details/169910/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Mangos, raw; 100 g from SR Legacy; values per 100 g: sodium 1 mg, potassium 168 mg, phosphorus 14 mg, protein 0.8 g"
      }
    },
    {
      "id": "usda-171077",
      "name": "Ayam (Chicken Breast)",
      "aliases": [
        "ayam",
        "chicken",
        "chicken breast",
        "dada ayam",
        "raw chicken",
        "ayam mentah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 45,
        "potassium": 334,
        "phosphorus": 213,
        "protein": 22.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171077",
        "url": "https://fdc.nal.usda.gov/food-details/171077/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw; 100 g from SR Legacy; values per 100 g: sodium 45 mg, potassium 334 mg, phosphorus 213 mg, protein 22.5 g"
      }
    },
    {
      "id": "usda-171796",
      "name": "Daging Lembu (Beef)",
      "aliases": [
        "daging lembu",
        "beef",
        "daging",
        "raw beef",
        "daging lembu mentah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 66,
        "potassium": 295,
        "phosphorus": 171,
        "protein": 18.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171796",
        "url": "https://fdc.nal.usda.gov/food-details/171796/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beef, ground, 85% lean meat / 15% fat, raw (Includes foods for USDA's Food Distribution Program); 100 g from SR Legacy; values per 100 g: sodium 66 mg, potassium 295 mg, phosphorus 171 mg, protein 18.6 g"
      }
    },
    {
      "id": "usda-172560",
      "name": "Kambing (Mutton)",
      "aliases": [
        "kambing",
        "mutton",
        "lamb",
        "daging kambing",
        "raw mutton"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 41,
        "potassium": 160,
        "phosphorus": 189,
        "protein": 18.8
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "172560",
        "url": "https://fdc.nal.usda.gov/food-details/172560/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Lamb, New Zealand, imported, frozen, leg, whole (shank and sirloin), separable lean and fat, trimmed to 1/8\" fat, raw; 100 g from SR Legacy; values per 100 g: sodium 41 mg, potassium 160 mg, phosphorus 189 mg, protein 18.8 g"
      }
    },
    {
      "id": "usda-173672",
      "name": "Ikan Kembung (Mackerel)",
      "aliases": [
        "ikan kembung",
        "kembung",
        "mackerel",
        "ikan kembong",
        "indian mackerel"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 86,
        "potassium": 406,
        "phosphorus": 125,
        "protein": 20.1
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "173672",
        "url": "https://fdc.nal.usda.gov/food-details/173672/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Fish, mackerel, Pacific and jack, mixed species, raw; 100 g from SR Legacy; values per 100 g: sodium 86 mg, potassium 406 mg, phosphorus 125 mg, protein 20.1 g"
      }
    },
    {
      "id": "usda-174182",
      "name": "Ikan Bilis (Anchovies)",
      "aliases": [
        "ikan bilis",
        "bilis",
        "anchovies",
        "anchovy"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 104,
        "potassium": 383,
        "phosphorus": 174,
        "protein": 20.4
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174182",
        "url": "https://fdc.nal.usda.gov/food-details/174182/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Fish, anchovy, european, raw; 100 g from SR Legacy; values per 100 g: sodium 104 mg, potassium 383 mg, phosphorus 174 mg, protein 20.4 g"
      }
    },
    {
      "id": "usda-175179",
      "name": "Udang (Prawn)",
      "aliases": [
        "udang",
        "prawn",
        "shrimp",
        "udang mentah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 119,
        "potassium": 264,
        "phosphorus": 214,
        "protein": 20.1
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "175179",
        "url": "https://fdc.nal.usda.gov/food-details/175179/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Crustaceans, shrimp, raw; 100 g from SR Legacy; values per 100 g: sodium 119 mg, potassium 264 mg, phosphorus 214 mg, protein 20.1 g"
      }
    },
    {
      "id": "usda-174223",
      "name": "Sotong (Squid)",
      "aliases": [
        "sotong",
        "squid",
        "sotong mentah"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 44,
        "potassium": 246,
        "phosphorus": 221,
        "protein": 15.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174223",
        "url": "https://fdc.nal.usda.gov/food-details/174223/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Mollusks, squid, mixed species, raw; 100 g from SR Legacy; values per 100 g: sodium 44 mg, potassium 246 mg, phosphorus 221 mg, protein 15.6 g"
      }
    },
    {
      "id": "usda-171287",
      "name": "Telur Ayam (Chicken Egg)",
      "aliases": [
        "telur ayam",
        "telur",
        "chicken egg",
        "egg",
        "raw egg"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 142,
        "potassium": 138,
        "phosphorus": 198,
        "protein": 12.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "171287",
        "url": "https://fdc.nal.usda.gov/food-details/171287/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Egg, whole, raw, fresh; 100 g from SR Legacy; values per 100 g: sodium 142 mg, potassium 138 mg, phosphorus 198 mg, protein 12.6 g"
      }
    },
    {
      "id": "usda-169228",
      "name": "Terung (Brinjal)",
      "aliases": [
        "terung",
        "brinjal",
        "eggplant",
        "aubergine",
        "terung ungu"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 2,
        "potassium": 229,
        "phosphorus": 24,
        "protein": 1
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "169228",
        "url": "https://fdc.nal.usda.gov/food-details/169228/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Eggplant, raw; 100 g from SR Legacy; values per 100 g: sodium 2 mg, potassium 229 mg, phosphorus 24 mg, protein 1 g"
      }
    },
    {
      "id": "usda-174256",
      "name": "Kacang Hijau (Mung Beans)",
      "aliases": [
        "kacang hijau",
        "mung beans",
        "mung bean",
        "green gram"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 15,
        "potassium": 1246,
        "phosphorus": 367,
        "protein": 23.9
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174256",
        "url": "https://fdc.nal.usda.gov/food-details/174256/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Mung beans, mature seeds, raw; 100 g from SR Legacy; values per 100 g: sodium 15 mg, potassium 1246 mg, phosphorus 367 mg, protein 23.9 g"
      }
    },
    {
      "id": "usda-175193",
      "name": "Kacang Merah (Red Beans)",
      "aliases": [
        "kacang merah",
        "red beans",
        "red kidney beans",
        "kidney beans"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 24,
        "potassium": 1406,
        "phosphorus": 407,
        "protein": 23.6
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "175193",
        "url": "https://fdc.nal.usda.gov/food-details/175193/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Beans, kidney, all types, mature seeds, raw; 100 g from SR Legacy; values per 100 g: sodium 24 mg, potassium 1406 mg, phosphorus 407 mg, protein 23.6 g"
      }
    },
    {
      "id": "usda-173756",
      "name": "Kacang Kuda (Chickpeas)",
      "aliases": [
        "kacang kuda",
        "chickpeas",
        "chickpea",
        "garbanzo beans",
        "common gram"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 24,
        "potassium": 718,
        "phosphorus": 252,
        "protein": 20.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "173756",
        "url": "https://fdc.nal.usda.gov/food-details/173756/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Chickpeas (garbanzo beans, bengal gram), mature seeds, raw; 100 g from SR Legacy; values per 100 g: sodium 24 mg, potassium 718 mg, phosphorus 252 mg, protein 20.5 g"
      }
    },
    {
      "id": "usda-174270",
      "name": "Kacang Soya (Soybeans)",
      "aliases": [
        "kacang soya",
        "soybeans",
        "soybean",
        "soya beans",
        "kacang soya putih"
      ],
      "type": "raw",
      "serving": "100 g",
      "values": {
        "sodium": 2,
        "potassium": 1797,
        "phosphorus": 704,
        "protein": 36.5
      },
      "source": {
        "name": "USDA FoodData Central (SR Legacy)",
        "foodId": "174270",
        "url": "https://fdc.nal.usda.gov/food-details/174270/nutrients",
        "officialUrl": "https://fdc.nal.usda.gov/",
        "note": "generic Soybeans, mature seeds, raw; 100 g from SR Legacy; values per 100 g: sodium 2 mg, potassium 1797 mg, phosphorus 704 mg, protein 36.5 g"
      }
    }
  ]
};
  if (typeof module !== 'undefined' && module.exports) module.exports = Data;
  else root.KidneyData = Data;
})(typeof window !== 'undefined' ? window : globalThis);
