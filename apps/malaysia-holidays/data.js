// Malaysia public holidays for 2026 and 2027, copied from the official
// federal and state tables published by Bahagian Kabinet, Perlembagaan
// dan Perhubungan Antara Kerajaan, Jabatan Perdana Menteri.
// checked: the date these tables were read. t: tentative (moon sighting or
// an official asterisk). s: "all" or the state ids where the day applies.
(function (root) {
  'use strict';
  var Data = {
    source: 'https://www.kabinet.gov.my/hari-kelepasan-am/',
    checked: '2026-12-15',
    files: [
      { year: 2026, url: 'https://www.kabinet.gov.my/storage/2025/08/HKA-2026.pdf' },
      { year: 2027, url: 'https://www.kabinet.gov.my/storage/2026/08/HKA_2027.pdf' }
    ],
    // School holidays, copied from the official KPM academic calendars
    // (Lampiran A and B). checked: the date the MOE page and PDFs were read.
    // The 2026 and 2027 KPM tables put Kedah, Kelantan and Terengganu in
    // Kumpulan A and Johor in Kumpulan B. The app's switch follows the
    // approved request: A = Johor, Kedah, Kelantan, Terengganu; B = the rest.
    school: {
      source: 'https://www.moe.gov.my/kalendar-akademik-semasa',
      checked: '2026-12-15',
      files: [
        { year: 2026, url: 'https://www.moe.gov.my/storage/files/shares/Takwim/Takwim%20Persekolahan/Kalendar%20Akademik%202026.pdf' },
        { year: 2027, url: 'https://www.moe.gov.my/storage/files/shares/Takwim/Takwim%20Persekolahan/Kalendar%20Akademik%20Tahun%202027.pdf' }
      ],
      groups: {
        A: ['jhr', 'kdh', 'ktn', 'trg'],
        B: ['mlk', 'nsn', 'phg', 'png', 'prk', 'pls', 'sbh', 'swk', 'sgr', 'kul', 'lbn', 'pjy']
      },
      // 2028: no KPM calendar on the source page when checked.
      years: {
        2026: {
          A: [
            { n: 'Term 1 break', s: '2026-03-20', e: '2026-03-28' },
            { n: 'Mid-year break', s: '2026-05-22', e: '2026-06-06' },
            { n: 'Term 2 break', s: '2026-08-28', e: '2026-09-05' },
            { n: 'Year-end break', s: '2026-12-04', e: '2026-12-31' }
          ],
          B: [
            { n: 'Term 1 break', s: '2026-03-21', e: '2026-03-29' },
            { n: 'Mid-year break', s: '2026-05-23', e: '2026-06-07' },
            { n: 'Term 2 break', s: '2026-08-29', e: '2026-09-06' },
            { n: 'Year-end break', s: '2026-12-05', e: '2026-12-31' }
          ]
        },
        2027: {
          A: [
            { n: 'Term 1 break', s: '2027-03-05', e: '2027-03-13' },
            { n: 'Mid-year break', s: '2027-05-21', e: '2027-06-05' },
            { n: 'Term 2 break', s: '2027-08-27', e: '2027-09-04' },
            { n: 'Year-end break', s: '2027-12-03', e: '2027-12-31' }
          ],
          B: [
            { n: 'Term 1 break', s: '2027-03-06', e: '2027-03-14' },
            { n: 'Mid-year break', s: '2027-05-22', e: '2027-06-06' },
            { n: 'Term 2 break', s: '2027-08-28', e: '2027-09-05' },
            { n: 'Year-end break', s: '2027-12-04', e: '2027-12-31' }
          ]
        },
        2028: null
      }
    },
    // Lunar festivals from the Chinese calendar. Solar terms are fixed dates
    // for 2026-2028, read from the sources below (Malaysia dates).
    lunarFestivals: [
      { m: 1, d: 1, n: 'Chinese New Year' },
      { m: 1, d: 15, n: 'Chap Goh Mei' },
      { m: 5, d: 5, n: 'Dragon Boat Festival' },
      { m: 7, d: 15, n: 'Hungry Ghost Festival' },
      { m: 8, d: 15, n: 'Mid-Autumn Festival' }
    ],
    solarTerms: {
      checked: '2026-12-15',
      sources: [
        'https://www.timeanddate.com/holidays/china/qing-ming-jie',
        'https://www.timeanddate.com/holidays/china/2028',
        'https://www.timeanddate.com/calendar/winter-solstice.html',
        'https://calendarhours.com/winter-2027/',
        'https://calendarhours.com/winter-2028/'
      ],
      dates: {
        2026: [
          { d: '2026-04-05', n: 'Qingming' },
          { d: '2026-12-22', n: 'Dongzhi' }
        ],
        2027: [
          { d: '2027-04-05', n: 'Qingming' },
          { d: '2027-12-22', n: 'Dongzhi' }
        ],
        2028: [
          { d: '2028-04-04', n: 'Qingming' },
          { d: '2028-12-21', n: 'Dongzhi' }
        ]
      }
    },
    states: [{"id":"jhr","name":"Johor","weekend":[0,6]},{"id":"kdh","name":"Kedah","weekend":[5,6]},{"id":"ktn","name":"Kelantan","weekend":[5,6]},{"id":"mlk","name":"Melaka","weekend":[0,6]},{"id":"nsn","name":"Negeri Sembilan","weekend":[0,6]},{"id":"phg","name":"Pahang","weekend":[0,6]},{"id":"png","name":"Pulau Pinang","weekend":[0,6]},{"id":"prk","name":"Perak","weekend":[0,6]},{"id":"pls","name":"Perlis","weekend":[0,6]},{"id":"sbh","name":"Sabah","weekend":[0,6]},{"id":"swk","name":"Sarawak","weekend":[0,6]},{"id":"sgr","name":"Selangor","weekend":[0,6]},{"id":"trg","name":"Terengganu","weekend":[5,6]},{"id":"kul","name":"Kuala Lumpur","weekend":[0,6]},{"id":"lbn","name":"Labuan","weekend":[0,6]},{"id":"pjy","name":"Putrajaya","weekend":[0,6]}],
    holidays: [
      { d: '2026-01-01', n: "New Year", s: "all", t: false },
      { d: '2026-01-14', n: "Negeri Sembilan Yang di-Pertuan Besar's Birthday", s: ["nsn"], t: false },
      { d: '2026-01-17', n: "Israk and Mikraj", s: ["kdh","nsn","pls","trg"], t: true },
      { d: '2026-02-01', n: "Federal Territory Day", s: ["kul","lbn","pjy"], t: false },
      { d: '2026-02-01', n: "Thaipusam", s: ["kul","pjy","jhr","nsn","prk","png","sgr"], t: false },
      { d: '2026-02-17', n: "Chinese New Year", s: "all", t: false },
      { d: '2026-02-18', n: "Chinese New Year (Day 2)", s: "all", t: false },
      { d: '2026-02-19', n: "First Day of Ramadan", s: ["jhr","kdh"], t: true },
      { d: '2026-02-20', n: "Independence Declaration Day", s: ["mlk"], t: false },
      { d: '2026-03-04', n: "Anniversary of the Installation of the Sultan of Terengganu", s: ["trg"], t: false },
      { d: '2026-03-07', n: "Nuzul Al-Quran", s: ["kul","lbn","pjy","ktn","phg","prk","pls","png","sgr","trg"], t: true },
      { d: '2026-03-21', n: "Hari Raya Aidilfitri", s: "all", t: true },
      { d: '2026-03-22', n: "Hari Raya Aidilfitri (Day 2)", s: "all", t: true },
      { d: '2026-03-23', n: "Hari Raya Aidilfitri (Day 3)", s: ["mlk"], t: true },
      { d: '2026-03-23', n: "Sultan of Johor's Birthday", s: ["jhr"], t: false },
      { d: '2026-03-30', n: "Sabah Governor's Birthday", s: ["sbh"], t: false },
      { d: '2026-04-03', n: "Good Friday", s: ["sbh","swk"], t: false },
      { d: '2026-04-26', n: "Sultan of Terengganu's Birthday", s: ["trg"], t: false },
      { d: '2026-05-01', n: "Labour Day", s: "all", t: false },
      { d: '2026-05-17', n: "Raja of Perlis's Birthday", s: ["pls"], t: false },
      { d: '2026-05-22', n: "Pahang Sultan Ahmad Shah Memorial Day", s: ["phg"], t: false },
      { d: '2026-05-26', n: "Arafat Day (Hari Arafah)", s: ["ktn","trg"], t: true },
      { d: '2026-05-27', n: "Hari Raya Haji", s: "all", t: true },
      { d: '2026-05-28', n: "Hari Raya Haji (Day 2)", s: ["kdh","ktn","pls","trg"], t: true },
      { d: '2026-05-30', n: "Kaamatan Festival", s: ["lbn","sbh"], t: false },
      { d: '2026-05-31', n: "Kaamatan Festival", s: ["lbn","sbh"], t: false },
      { d: '2026-05-31', n: "Wesak Day", s: "all", t: false },
      { d: '2026-06-01', n: "Gawai Dayak", s: ["swk"], t: false },
      { d: '2026-06-01', n: "Yang di-Pertuan Agong's Birthday", s: "all", t: false },
      { d: '2026-06-02', n: "Gawai Dayak", s: ["swk"], t: false },
      { d: '2026-06-17', n: "Awal Muharram (Maal Hijrah)", s: "all", t: true },
      { d: '2026-06-21', n: "Sultan of Kedah's Birthday", s: ["kdh"], t: false },
      { d: '2026-07-07', n: "George Town World Heritage City Day", s: ["png"], t: false },
      { d: '2026-07-11', n: "Penang Governor's Birthday", s: ["png"], t: false },
      { d: '2026-07-21', n: "Johor Sultan Iskandar Memorial Day", s: ["jhr"], t: false },
      { d: '2026-07-22', n: "Sarawak Independence Day", s: ["swk"], t: false },
      { d: '2026-07-31', n: "Sultan of Pahang's Birthday", s: ["phg"], t: false },
      { d: '2026-08-24', n: "Melaka Governor's Birthday", s: ["mlk"], t: false },
      { d: '2026-08-25', n: "Maulidur Rasul", s: "all", t: true },
      { d: '2026-08-31', n: "National Day", s: "all", t: false },
      { d: '2026-09-16', n: "Malaysia Day", s: "all", t: false },
      { d: '2026-09-29', n: "Sultan of Kelantan's Birthday", s: ["ktn"], t: false },
      { d: '2026-09-30', n: "Sultan of Kelantan's Birthday", s: ["ktn"], t: false },
      { d: '2026-10-10', n: "Sarawak Governor's Birthday", s: ["swk"], t: false },
      { d: '2026-11-06', n: "Sultan of Perak's Birthday", s: ["prk"], t: false },
      { d: '2026-11-08', n: "Deepavali", s: ["kul","lbn","pjy","jhr","kdh","ktn","mlk","nsn","phg","prk","pls","png","sbh","sgr","trg"], t: true },
      { d: '2026-12-11', n: "Sultan of Selangor's Birthday", s: ["sgr"], t: false },
      { d: '2026-12-24', n: "Christmas Eve", s: ["sbh"], t: false },
      { d: '2026-12-25', n: "Christmas Day", s: "all", t: false },
      { d: '2027-01-01', n: "New Year", s: "all", t: false },
      { d: '2027-01-06', n: "Israk and Mikraj", s: ["kdh","nsn","pls","trg"], t: true },
      { d: '2027-01-14', n: "Negeri Sembilan Yang di-Pertuan Besar's Birthday", s: ["nsn"], t: false },
      { d: '2027-01-22', n: "Thaipusam", s: ["kul","pjy","jhr","nsn","prk","png","sgr"], t: false },
      { d: '2027-02-01', n: "Federal Territory Day", s: ["kul","lbn","pjy"], t: false },
      { d: '2027-02-06', n: "Chinese New Year", s: "all", t: false },
      { d: '2027-02-07', n: "Chinese New Year (Day 2)", s: "all", t: false },
      { d: '2027-02-08', n: "First Day of Ramadan", s: ["jhr","kdh"], t: true },
      { d: '2027-02-20', n: "Independence Declaration Day", s: ["mlk"], t: false },
      { d: '2027-02-24', n: "Nuzul Al-Quran", s: ["kul","lbn","pjy","ktn","phg","prk","pls","png","sgr","trg"], t: true },
      { d: '2027-03-04', n: "Anniversary of the Installation of the Sultan of Terengganu", s: ["trg"], t: false },
      { d: '2027-03-10', n: "Hari Raya Aidilfitri", s: "all", t: true },
      { d: '2027-03-11', n: "Hari Raya Aidilfitri (Day 2)", s: "all", t: true },
      { d: '2027-03-12', n: "Hari Raya Aidilfitri (Day 3)", s: ["mlk"], t: true },
      { d: '2027-03-23', n: "Sultan of Johor's Birthday", s: ["jhr"], t: false },
      { d: '2027-03-26', n: "Good Friday", s: ["sbh","swk"], t: false },
      { d: '2027-03-30', n: "Sabah Governor's Birthday", s: ["sbh"], t: false },
      { d: '2027-04-26', n: "Sultan of Terengganu's Birthday", s: ["trg"], t: false },
      { d: '2027-05-01', n: "Labour Day", s: "all", t: false },
      { d: '2027-05-16', n: "Arafat Day (Hari Arafah)", s: ["ktn","trg"], t: true },
      { d: '2027-05-17', n: "Hari Raya Haji", s: "all", t: true },
      { d: '2027-05-17', n: "Raja of Perlis's Birthday", s: ["pls"], t: false },
      { d: '2027-05-18', n: "Hari Raya Haji (Day 2)", s: ["kdh","ktn","pls","trg"], t: true },
      { d: '2027-05-20', n: "Wesak Day", s: "all", t: false },
      { d: '2027-05-22', n: "Pahang Sultan Ahmad Shah Memorial Day", s: ["phg"], t: false },
      { d: '2027-05-30', n: "Kaamatan Festival", s: ["lbn","sbh"], t: false },
      { d: '2027-05-31', n: "Kaamatan Festival", s: ["lbn","sbh"], t: false },
      { d: '2027-06-01', n: "Gawai Dayak", s: ["swk"], t: false },
      { d: '2027-06-02', n: "Gawai Dayak", s: ["swk"], t: false },
      { d: '2027-06-06', n: "Awal Muharram (Maal Hijrah)", s: "all", t: true },
      { d: '2027-06-07', n: "Yang di-Pertuan Agong's Birthday", s: "all", t: false },
      { d: '2027-06-20', n: "Sultan of Kedah's Birthday", s: ["kdh"], t: false },
      { d: '2027-07-07', n: "George Town World Heritage City Day", s: ["png"], t: false },
      { d: '2027-07-10', n: "Penang Governor's Birthday", s: ["png"], t: false },
      { d: '2027-07-11', n: "Johor Sultan Iskandar Memorial Day", s: ["jhr"], t: false },
      { d: '2027-07-22', n: "Sarawak Independence Day", s: ["swk"], t: false },
      { d: '2027-07-30', n: "Sultan of Pahang's Birthday", s: ["phg"], t: false },
      { d: '2027-08-15', n: "Maulidur Rasul", s: "all", t: true },
      { d: '2027-08-24', n: "Melaka Governor's Birthday", s: ["mlk"], t: false },
      { d: '2027-08-31', n: "National Day", s: "all", t: false },
      { d: '2027-09-16', n: "Malaysia Day", s: "all", t: false },
      { d: '2027-09-29', n: "Sultan of Kelantan's Birthday", s: ["ktn"], t: false },
      { d: '2027-09-30', n: "Sultan of Kelantan's Birthday", s: ["ktn"], t: false },
      { d: '2027-10-09', n: "Sarawak Governor's Birthday", s: ["swk"], t: false },
      { d: '2027-10-28', n: "Deepavali", s: ["kul","lbn","pjy","jhr","kdh","ktn","mlk","nsn","phg","prk","pls","png","sbh","sgr","trg"], t: true },
      { d: '2027-11-05', n: "Sultan of Perak's Birthday", s: ["prk"], t: false },
      { d: '2027-12-11', n: "Sultan of Selangor's Birthday", s: ["sgr"], t: false },
      { d: '2027-12-24', n: "Christmas Eve", s: ["sbh"], t: false },
      { d: '2027-12-25', n: "Christmas Day", s: "all", t: false },
      { d: '2027-12-26', n: "Israk and Mikraj", s: ["kdh","nsn","pls","trg"], t: true }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Data;
  else root.HolidayData = Data;
})(typeof window !== 'undefined' ? window : globalThis);
