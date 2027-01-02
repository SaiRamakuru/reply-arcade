// Jan 2 additions: 18 cinema + 12 cricket, so the pool runs 12 drops (6 days) before a prompt comes back.
OP_CINEMA.push(
 { id: "vijay", q: "Name a Vijay (Thalapathy) movie", gold: "Kadhalukku Mariyadhai", a: [
  ["Ghilli", 14, "gilli"], ["Leo", 12, ""], ["Master", 10, ""], ["Thuppakki", 8, "thupakki"], ["Mersal", 8, ""], ["Bigil", 7, ""], ["Theri", 7, ""], ["Kaththi", 6, "kathi"],
  ["Pokkiri", 5, "pokiri"], ["Sarkar", 5, ""], ["Beast", 4, ""], ["Varisu", 4, "varasudu"], ["The Greatest of All Time", 4, "goat|the goat"], ["Thirumalai", 2, ""], ["Nanban", 3, ""],
  ["Jilla", 2, ""], ["Kaavalan", 2, "kavalan"], ["Kushi", 2, "khushi"], ["Sachein", 1, "sachin"], ["Sivakasi", 1, ""], ["Villu", 1, ""], ["Vettaikaaran", 1, ""],
  ["Velayudham", 1, ""], ["Thalaivaa", 1, "thalaiva"], ["Puli", 1, ""], ["Bairavaa", 1, "bhairava"], ["Friends", 1, ""], ["Poove Unakkaga", 1, ""], ["Thullatha Manamum Thullum", 1, ""],
  ["Jana Nayagan", 1, ""], ["Kadhalukku Mariyadhai", 1, "kadhalukku mariyathai"]] },
 { id: "aamir", q: "Name an Aamir Khan movie", gold: "Raakh", a: [
  ["3 Idiots", 18, "three idiots"], ["Dangal", 14, ""], ["Lagaan", 12, ""], ["PK", 10, "p k"], ["Dil Chahta Hai", 6, "dch"], ["Taare Zameen Par", 6, "tzp"], ["Rang De Basanti", 6, "rdb"],
  ["Ghajini", 6, ""], ["Andaz Apna Apna", 4, "andaaz apna apna"], ["Qayamat Se Qayamat Tak", 3, "qsqt"], ["Dhoom 3", 3, ""], ["Raja Hindustani", 3, ""], ["Sarfarosh", 3, ""],
  ["Rangeela", 2, ""], ["Dil", 2, ""], ["Secret Superstar", 2, ""], ["Laal Singh Chaddha", 2, "lal singh chaddha"], ["Jo Jeeta Wohi Sikandar", 2, ""], ["Fanaa", 2, "fana"],
  ["Ghulam", 1, ""], ["Talaash", 1, ""], ["Thugs of Hindostan", 1, "thugs of hindustan"], ["Mangal Pandey: The Rising", 1, "mangal pandey"], ["Hum Hain Rahi Pyar Ke", 1, ""],
  ["Dil Hai Ki Manta Nahin", 1, ""], ["Ishq", 1, ""], ["Mann", 1, ""], ["Earth", 1, "1947 earth"], ["Sitaare Zameen Par", 2, ""], ["Raakh", 1, ""]] },
 { id: "venkatesh", q: "Name a Venkatesh movie", gold: "Swarnakamalam", a: [
  ["Sankranthiki Vasthunam", 12, "sankranthiki vasthunnam"], ["F2: Fun and Frustration", 10, "f2"], ["Drushyam", 8, "drishyam"], ["Nuvvu Naaku Nachav", 8, "nuvvu naku nachav"],
  ["Seethamma Vakitlo Sirimalle Chettu", 6, "svsc"], ["Malliswari", 6, ""], ["Aadavari Matalaku Ardhalu Verule", 5, "adavari matalaku"], ["Bobbili Raja", 4, ""], ["Chanti", 3, ""],
  ["Preminchukundam Raa", 3, ""], ["Kalisundam Raa", 3, ""], ["Gharshana", 3, ""], ["F3: Fun and Frustration", 3, "f3"], ["Narappa", 2, ""], ["Venky Mama", 2, ""], ["Gopala Gopala", 2, ""],
  ["Sankranthi", 2, ""], ["Vasu", 1, ""], ["Tulasi", 1, ""], ["Bodyguard", 1, ""], ["Guru", 1, ""], ["Saindhav", 1, ""], ["Raja", 1, ""], ["Suryavamsam", 1, ""], ["Premante Idera", 1, ""],
  ["Jayam Manade Ra", 1, ""], ["Ganesh", 1, ""], ["Chinnabbayi", 1, ""], ["Pavitra Bandham", 1, ""], ["Dharma Chakram", 1, ""], ["Laxmi", 1, "lakshmi"], ["Swarnakamalam", 1, "swarna kamalam"]] },
 { id: "nagarjuna", q: "Name a Nagarjuna movie", gold: "Aakhari Poratam", a: [
  ["Shiva", 14, "siva"], ["Manmadhudu", 10, ""], ["Ninne Pelladata", 8, ""], ["Manam", 8, ""], ["Geethanjali", 6, "gitanjali"], ["Soggade Chinni Nayana", 6, ""], ["Annamayya", 6, ""],
  ["Santosham", 4, "santhosham"], ["Mass", 4, ""], ["King", 4, ""], ["Oopiri", 4, "thozha"], ["Hello Brother", 4, ""], ["Bangarraju", 2, ""], ["Naa Saami Ranga", 2, "na sami ranga"],
  ["Kuberaa", 3, "kubera"], ["Don", 1, ""], ["Ragada", 1, ""], ["Nirnayam", 1, ""], ["Criminal", 1, ""], ["Janaki Ramudu", 1, ""], ["Gharana Bullodu", 1, ""], ["Allari Alludu", 1, ""],
  ["Sri Ramadasu", 2, ""], ["Shirdi Sai", 1, ""], ["Om Namo Venkatesaya", 1, ""], ["Greeku Veerudu", 1, ""], ["Damarukam", 1, ""], ["The Ghost", 1, ""], ["Ninne Premistha", 1, ""],
  ["Azad", 1, ""], ["Nuvvu Vastavani", 1, ""], ["Coolie", 1, ""], ["Aakhari Poratam", 1, ""]] },
 { id: "thaman", q: "Name a film with music by S. Thaman", gold: "Kick", a: [
  ["Ala Vaikunthapurramuloo", 18, "ala vaikunthapuramlo|avpl"], ["Akhanda", 10, ""], ["They Call Him OG", 10, "og"], ["Guntur Kaaram", 8, "guntur karam"], ["Dookudu", 8, ""],
  ["Bheemla Nayak", 6, ""], ["Vakeel Saab", 5, "vakil saab"], ["Race Gurram", 5, ""], ["Sarrainodu", 5, "sarainodu"], ["Aravinda Sametha Veera Raghava", 4, "aravinda sametha"],
  ["Businessman", 4, "business man"], ["Sarkaru Vaari Paata", 4, "svp"], ["Krack", 3, ""], ["Varisu", 3, "varasudu"], ["Game Changer", 3, ""], ["Bhagavanth Kesari", 2, ""],
  ["Veera Simha Reddy", 2, ""], ["Daaku Maharaaj", 2, "daku maharaj"], ["Baadshah", 2, "badshah"], ["Brindavanam", 1, ""], ["Mirapakay", 1, ""], ["Naayak", 1, "nayak"], ["Aagadu", 1, ""],
  ["Balupu", 1, ""], ["Tholi Prema", 1, "toli prema"], ["Prati Roju Pandage", 1, ""], ["Venky Mama", 1, ""], ["Mahanubhavudu", 1, ""], ["Kick", 1, ""]] },
 { id: "keeravani", q: "Name a film with music by M. M. Keeravani", gold: "Kshana Kshanam", a: [
  ["RRR", 22, ""], ["Baahubali: The Beginning", 16, "baahubali|bahubali"], ["Baahubali 2: The Conclusion", 14, "baahubali 2|bahubali 2"], ["Magadheera", 8, "magadhira"], ["Eega", 6, "makkhi"],
  ["Annamayya", 5, ""], ["Student No. 1", 2, "student number 1|student no 1"], ["Simhadri", 3, ""], ["Sye", 2, ""], ["Chatrapathi", 3, "chathrapathi"], ["Vikramarkudu", 3, ""],
  ["Yamadonga", 2, ""], ["Maryada Ramanna", 2, ""], ["Sri Ramadasu", 2, ""], ["Pelli Sandadi", 2, ""], ["Criminal", 2, ""], ["Gharana Mogudu", 2, ""], ["Allari Priyudu", 1, ""],
  ["Sundarakanda", 1, ""], ["Jism", 2, ""], ["Paheli", 1, ""], ["Special 26", 1, ""], ["Baby", 1, ""], ["Kshana Kshanam", 1, ""]] },
 { id: "puri", q: "Name a film directed by Puri Jagannadh", gold: "Itlu Sravani Subramanyam", a: [
  ["Pokiri", 22, ""], ["Temper", 12, ""], ["iSmart Shankar", 10, "ismart shankar|smart shankar"], ["Idiot", 8, ""], ["Businessman", 6, "business man"], ["Badri", 5, ""], ["Liger", 5, ""],
  ["Desamuduru", 4, ""], ["Chirutha", 4, ""], ["Double iSmart", 3, "double ismart"], ["Amma Nanna O Tamila Ammayi", 3, ""], ["Iddarammayilatho", 2, ""], ["Bujjigadu", 2, ""],
  ["Neninthe", 1, ""], ["Ek Niranjan", 1, ""], ["Golimaar", 1, ""], ["Shivamani", 1, ""], ["Cameraman Gangatho Rambabu", 1, ""], ["Heart Attack", 1, ""], ["Loafer", 1, ""],
  ["Mehbooba", 1, ""], ["Paisa Vasool", 1, ""], ["Rogue", 1, ""], ["Nenu Naa Rakshasi", 1, ""], ["Bbuddah... Hoga Terra Baap", 1, "buddha hoga tera baap|bbuddah hoga terra baap"], ["Itlu Sravani Subramanyam", 1, ""]] },
 { id: "samantha", q: "Name a Samantha Ruth Prabhu movie", gold: "Neethane En Ponvasantham", a: [
  ["Ye Maaya Chesave", 14, "ye maya chesave"], ["Eega", 10, "makkhi|naan ee"], ["Rangasthalam", 8, ""], ["Oh! Baby", 6, "oh baby"], ["Majili", 6, ""], ["Theri", 5, ""], ["Mersal", 5, ""],
  ["Kaththi", 4, "kathi"], ["Dookudu", 5, ""], ["Attarintiki Daredi", 5, ""], ["Manam", 4, ""], ["Mahanati", 3, ""], ["Yashoda", 3, ""], ["Shaakuntalam", 3, "shakuntalam"], ["Kushi", 3, ""],
  ["Seethamma Vakitlo Sirimalle Chettu", 2, "svsc"], ["Super Deluxe", 2, ""], ["Jaanu", 2, ""], ["U Turn", 2, ""], ["Janatha Garage", 2, ""], ["24", 2, ""], ["A Aa", 2, ""],
  ["S/O Satyamurthy", 1, "son of satyamurthy"], ["Brindavanam", 1, ""], ["Alludu Seenu", 1, ""], ["Rabhasa", 1, ""], ["Ramayya Vasthavayya", 1, ""], ["Autonagar Surya", 1, ""],
  ["Kaathuvaakula Rendu Kaadhal", 1, "krk"], ["Neethane En Ponvasantham", 1, "nep"]] },
 { id: "deepika", q: "Name a Deepika Padukone movie", gold: "Aishwarya", a: [
  ["Om Shanti Om", 14, ""], ["Padmaavat", 10, "padmavat|padmavati"], ["Chennai Express", 10, ""], ["Pathaan", 8, "pathan"], ["Yeh Jawaani Hai Deewani", 8, "yjhd"], ["Bajirao Mastani", 8, ""],
  ["Jawan", 5, ""], ["Piku", 4, ""], ["Cocktail", 4, ""], ["Goliyon Ki Raasleela Ram-Leela", 4, "ram leela|ramleela"], ["Fighter", 3, ""], ["Kalki 2898 AD", 3, "kalki"], ["Happy New Year", 2, ""],
  ["Tamasha", 2, ""], ["Love Aaj Kal", 2, ""], ["83", 2, "eighty three"], ["Chhapaak", 2, "chhapak"], ["Gehraiyaan", 2, ""], ["Bachna Ae Haseeno", 1, ""], ["Race 2", 1, ""], ["Housefull", 1, ""],
  ["Finding Fanny", 1, ""], ["Break Ke Baad", 1, ""], ["Desi Boyz", 1, ""], ["Aarakshan", 1, ""], ["Chandni Chowk to China", 1, ""], ["Lafangey Parindey", 1, ""], ["Karthik Calling Karthik", 1, ""],
  ["xXx: Return of Xander Cage", 1, "xxx|xxx return of xander cage"], ["Singham Again", 1, ""], ["Aishwarya", 1, ""]] },
 { id: "ilaiyaraaja", q: "Name a film with music by Ilaiyaraaja", gold: "Annakili", a: [
  ["Thalapathi", 10, "dalapathi"], ["Nayakan", 8, "nayagan"], ["Mouna Ragam", 8, "mounaragam"], ["Geethanjali", 6, "idhayathai thirudathe"], ["Sagara Sangamam", 6, "salangai oli"],
  ["Rudraveena", 4, ""], ["Swathi Muthyam", 4, "swati mutyam"], ["Agni Natchathiram", 4, "gharshana"], ["Guna", 4, ""], ["Thevar Magan", 3, ""], ["Cheeni Kum", 3, ""], ["Paa", 3, ""],
  ["Anjali", 3, ""], ["Punnagai Mannan", 2, ""], ["Michael Madana Kama Rajan", 2, "mmkr"], ["Moondram Pirai", 2, "vasantha kokila"], ["Sadma", 2, ""], ["16 Vayathinile", 2, ""],
  ["Mullum Malarum", 1, ""], ["Apoorva Sagodharargal", 2, "appu raja|vichitra sodarulu"], ["Chinna Thambi", 2, ""], ["Jagadeka Veerudu Athiloka Sundari", 2, "jvas"], ["Shiva", 2, "siva"],
  ["Abhinandana", 1, ""], ["Kadhalukku Mariyadhai", 1, ""], ["Viduthalai Part 1", 1, "viduthalai"], ["Annakili", 1, ""]] },
 { id: "mani-ratnam", q: "Name a film directed by Mani Ratnam", gold: "Pallavi Anu Pallavi", a: [
  ["Roja", 14, ""], ["Bombay", 10, ""], ["Ponniyin Selvan: I", 10, "ponniyin selvan|ps1|ps 1|ponniyin selvan part 1"], ["Nayakan", 8, "nayagan"], ["Dil Se", 6, ""], ["Thalapathi", 6, "dalapathi"],
  ["Mouna Ragam", 5, "mounaragam"], ["Guru", 5, ""], ["Alaipayuthey", 4, "sakhi"], ["OK Kanmani", 4, "ok bangaram"], ["Ponniyin Selvan: II", 4, "ponniyin selvan 2|ps2|ps 2"], ["Yuva", 3, ""],
  ["Aayutha Ezhuthu", 2, ""], ["Kannathil Muthamittal", 3, "amrutha"], ["Iruvar", 3, ""], ["Anjali", 2, ""], ["Agni Natchathiram", 2, "gharshana"], ["Raavan", 2, ""], ["Raavanan", 1, "villain"],
  ["Thug Life", 2, ""], ["Kadal", 1, ""], ["Kaatru Veliyidai", 1, "cheliyaa"], ["Chekka Chivantha Vaanam", 1, "nawab"], ["Geethanjali", 1, "idhayathai thirudathe"], ["Idaya Kovil", 1, ""],
  ["Pallavi Anu Pallavi", 1, ""]] },
 { id: "shankar", q: "Name a film directed by Shankar", gold: "Boys", a: [
  ["Enthiran", 18, "robot|endhiran"], ["Sivaji", 12, "sivaji the boss"], ["Anniyan", 10, "aparichitudu"], ["Indian", 10, "bharateeyudu|hindustani"], ["2.0", 8, "robot 2|two point o"],
  ["Nanban", 5, "snehithudu"], ["Mudhalvan", 5, "oke okkadu"], ["Gentleman", 5, ""], ["Kadhalan", 5, "premikudu|humse hai muqabla"], ["Jeans", 4, ""], ["I", 4, "ai"], ["Nayak", 3, "nayak the real hero"],
  ["Game Changer", 3, ""], ["Indian 2", 3, ""], ["Boys", 1, ""]] },
 { id: "ravi-teja", q: "Name a Ravi Teja movie", gold: "Nee Kosam", a: [
  ["Vikramarkudu", 14, ""], ["Kick", 12, ""], ["Idiot", 10, ""], ["Krack", 8, ""], ["Dhamaka", 8, ""], ["Bhadra", 5, ""], ["Venky", 5, ""], ["Mirapakay", 4, ""], ["Balupu", 4, ""],
  ["Waltair Veerayya", 4, ""], ["Raja the Great", 3, ""], ["Amma Nanna O Tamila Ammayi", 3, ""], ["Don Seenu", 2, ""], ["Khadgam", 2, ""], ["Dubai Seenu", 2, ""], ["Neninthe", 2, ""],
  ["Tiger Nageswara Rao", 2, ""], ["Eagle", 2, ""], ["Mr. Bachchan", 1, "mr bachchan"], ["Power", 1, ""], ["Bengal Tiger", 1, ""], ["Krishna", 1, ""], ["Shock", 1, ""], ["Dongodu", 1, ""],
  ["Veera", 1, ""], ["Nippu", 1, ""], ["Kick 2", 1, ""], ["Touch Chesi Chudu", 1, ""], ["Disco Raja", 1, ""], ["Khiladi", 1, ""], ["Ramarao on Duty", 1, ""], ["Ravanasura", 1, ""],
  ["Itlu Sravani Subramanyam", 1, ""], ["Shambho Shiva Shambho", 1, ""], ["Anjaneyulu", 1, ""], ["Baladur", 1, ""], ["Mass Jathara", 1, ""], ["Nee Kosam", 1, ""]] },
 { id: "vijay-deverakonda", q: "Name a Vijay Deverakonda movie", gold: "Dwaraka", a: [
  ["Arjun Reddy", 26, ""], ["Geetha Govindam", 20, "geetha govindham"], ["Pelli Choopulu", 10, "pelli chupulu"], ["Liger", 8, ""], ["Kushi", 6, ""], ["Dear Comrade", 6, ""], ["Taxiwaala", 5, "taxiwala"],
  ["Kingdom", 4, ""], ["The Family Star", 3, "family star"], ["World Famous Lover", 3, ""], ["Mahanati", 2, ""], ["NOTA", 2, "nota"], ["Yevade Subramanyam", 1, ""], ["Dwaraka", 1, ""]] },
 { id: "hrithik", q: "Name a Hrithik Roshan movie", gold: "Na Tum Jaano Na Hum", a: [
  ["Kaho Naa... Pyaar Hai", 12, "kaho naa pyaar hai|kaho na pyar hai|knph"], ["Koi... Mil Gaya", 10, "koi mil gaya"], ["Krrish", 10, "krish"], ["Zindagi Na Milegi Dobara", 10, "znmd"], ["War", 8, ""],
  ["Dhoom 2", 6, ""], ["Jodhaa Akbar", 5, "jodha akbar"], ["Super 30", 5, ""], ["Agneepath", 4, ""], ["Krrish 3", 3, "krish 3"], ["Kabhi Khushi Kabhie Gham", 3, "k3g"], ["Fighter", 3, ""],
  ["Vikram Vedha", 2, ""], ["Bang Bang!", 2, "bang bang"], ["Kaabil", 2, ""], ["Lakshya", 2, ""], ["Guzaarish", 1, ""], ["Mohenjo Daro", 1, ""], ["Fiza", 1, ""], ["Mission Kashmir", 1, ""],
  ["Kites", 1, ""], ["Mujhse Dosti Karoge!", 1, "mujhse dosti karoge"], ["Yaadein", 1, ""], ["Aap Mujhe Achche Lagne Lage", 1, ""], ["Main Prem Ki Diwani Hoon", 1, ""], ["War 2", 2, ""],
  ["Na Tum Jaano Na Hum", 1, ""]] },
 { id: "dhanush", q: "Name a Dhanush movie", gold: "Thiruda Thirudi", a: [
  ["Raanjhanaa", 10, "ranjhana"], ["Asuran", 10, ""], ["Velaiilla Pattadhari", 8, "vip|raghuvaran btech"], ["Maari", 7, "maari 1"], ["Vada Chennai", 6, ""], ["Thiruchitrambalam", 6, ""],
  ["3", 5, "three|moonu"], ["Aadukalam", 5, ""], ["Karnan", 4, ""], ["Sir", 4, "vaathi"], ["Kuberaa", 4, "kubera"], ["Captain Miller", 3, ""], ["Raayan", 3, ""], ["Maari 2", 3, ""],
  ["Atrangi Re", 2, ""], ["Kaadhal Kondein", 2, ""], ["Pudhupettai", 2, ""], ["Polladhavan", 2, ""], ["Yaaradi Nee Mohini", 1, ""], ["Mayakkam Enna", 1, ""], ["Anegan", 1, ""],
  ["Jagame Thandhiram", 1, ""], ["Maaran", 1, ""], ["The Gray Man", 1, "gray man"], ["Shamitabh", 1, ""], ["Kodi", 1, ""], ["Pattas", 1, ""], ["Idli Kadai", 1, ""], ["Tere Ishk Mein", 1, ""],
  ["Thiruda Thirudi", 1, ""]] },
 { id: "yash", q: "Name a Yash movie", gold: "Moggina Manasu", a: [
  ["KGF: Chapter 1", 30, "kgf|kgf 1|kgf chapter 1"], ["KGF: Chapter 2", 30, "kgf 2|kgf chapter 2"], ["Mr. and Mrs. Ramachari", 6, "mr and mrs ramachari|ramachari"], ["Googly", 5, ""],
  ["Toxic", 4, ""], ["Raja Huli", 3, ""], ["Kirataka", 2, ""], ["Drama", 2, ""], ["Santhu Straight Forward", 2, ""], ["Masterpiece", 2, ""], ["Gajakesari", 2, ""], ["Lucky", 1, ""],
  ["Rocky", 1, ""], ["Modalasala", 1, ""], ["Jaanu", 1, ""], ["Kallara Santhe", 1, ""], ["Moggina Manasu", 1, ""]] },
 { id: "nayanthara", q: "Name a Nayanthara movie", gold: "Manassinakkare", a: [
  ["Jawan", 12, ""], ["Chandramukhi", 8, ""], ["Raja Rani", 8, ""], ["Naanum Rowdy Dhaan", 8, "nanum rowdy dhaan|nenu rowdy ne"], ["Billa", 6, ""], ["Bigil", 5, ""], ["Aramm", 5, "aram|karthavyam"],
  ["Viswasam", 4, ""], ["Kolamaavu Kokila", 4, "coco|kolamavu kokila"], ["Sri Rama Rajyam", 4, ""], ["Yaaradi Nee Mohini", 3, ""], ["Simha", 3, ""], ["Mookuthi Amman", 2, ""],
  ["Darbar", 2, ""], ["Netrikann", 1, ""], ["Annapoorani", 1, ""], ["Ghajini", 2, ""], ["Boss Engira Bhaskaran", 2, "boss engira baskaran"], ["Adhurs", 2, "adurs"], ["Dubai Seenu", 1, ""],
  ["Tulasi", 1, ""], ["Yogi", 1, ""], ["Lakshmi", 1, ""], ["Boss", 1, ""], ["Sye Raa Narasimha Reddy", 1, "sye raa"], ["Godfather", 1, ""], ["Thani Oruvan", 2, ""], ["Maya", 1, ""],
  ["Iru Mugan", 1, "irumugan"], ["Imaikkaa Nodigal", 1, ""], ["Airaa", 1, ""], ["Kaathuvaakula Rendu Kaadhal", 1, "krk"], ["Manassinakkare", 1, ""]] }
);
OP_CRICKET.push(
 { id: "odi-200", q: "Name an Indian with a men's ODI double century", gold: "Ishan Kishan", a: [
  ["Rohit Sharma", 30, "rohit|hitman"], ["Sachin Tendulkar", 26, "sachin|tendulkar"], ["Virender Sehwag", 20, "sehwag|viru"], ["Shubman Gill", 10, "gill|shubman"], ["Ishan Kishan", 1, "ishan|kishan"]] },
 { id: "test-100", q: "Name an Indian who played 100+ men's Tests", gold: "Dilip Vengsarkar", a: [
  ["Sachin Tendulkar", 24, "sachin|tendulkar"], ["Virat Kohli", 16, "kohli|virat"], ["Rahul Dravid", 14, "dravid"], ["VVS Laxman", 8, "laxman|v v s laxman"], ["Sourav Ganguly", 8, "ganguly|dada"],
  ["Anil Kumble", 7, "kumble"], ["Sunil Gavaskar", 7, "gavaskar"], ["Kapil Dev", 6, "kapil"], ["R Ashwin", 5, "ashwin|ravichandran ashwin"], ["Virender Sehwag", 4, "sehwag"],
  ["Cheteshwar Pujara", 4, "pujara"], ["Harbhajan Singh", 3, "harbhajan|bhajji"], ["Ishant Sharma", 2, "ishant"], ["Dilip Vengsarkar", 1, "vengsarkar"]] },
 { id: "odi-captains", q: "Name a player who has captained India in a men's ODI", gold: "Ajay Jadeja", a: [
  ["MS Dhoni", 20, "dhoni"], ["Virat Kohli", 14, "kohli|virat"], ["Rohit Sharma", 12, "rohit"], ["Sourav Ganguly", 10, "ganguly|dada"], ["Mohammad Azharuddin", 6, "azharuddin|azhar"],
  ["Kapil Dev", 6, "kapil"], ["Rahul Dravid", 5, "dravid"], ["Sachin Tendulkar", 5, "sachin|tendulkar"], ["Shubman Gill", 4, "gill|shubman"], ["KL Rahul", 3, "k l rahul|lokesh rahul"],
  ["Sunil Gavaskar", 3, "gavaskar"], ["Hardik Pandya", 2, "hardik"], ["Shikhar Dhawan", 2, "dhawan|gabbar"], ["Virender Sehwag", 2, "sehwag"], ["Suresh Raina", 2, "raina"],
  ["Gautam Gambhir", 2, "gambhir"], ["Ajinkya Rahane", 1, "rahane"], ["Ravi Shastri", 1, "shastri"], ["Dilip Vengsarkar", 1, "vengsarkar"], ["Krishnamachari Srikkanth", 1, "srikkanth|srikanth"],
  ["Ajit Wadekar", 1, "wadekar"], ["Srinivas Venkataraghavan", 1, "venkataraghavan|venkat"], ["Bishan Singh Bedi", 1, "bedi|bishan bedi"], ["Anil Kumble", 1, "kumble"], ["Ajay Jadeja", 1, ""]] },
 { id: "t20i-captains", q: "Name a player who has captained India in a men's T20I", gold: "Ruturaj Gaikwad", a: [
  ["MS Dhoni", 22, "dhoni"], ["Rohit Sharma", 18, "rohit"], ["Virat Kohli", 14, "kohli|virat"], ["Suryakumar Yadav", 12, "sky|surya|suryakumar"], ["Hardik Pandya", 10, "hardik"],
  ["Shubman Gill", 4, "gill|shubman"], ["Rishabh Pant", 3, "pant"], ["Jasprit Bumrah", 3, "bumrah"], ["Shikhar Dhawan", 2, "dhawan|gabbar"], ["Suresh Raina", 2, "raina"],
  ["Ajinkya Rahane", 2, "rahane"], ["Virender Sehwag", 1, "sehwag"], ["Ruturaj Gaikwad", 1, "ruturaj|gaikwad"]] },
 { id: "women-india", q: "Name a woman who has played cricket for India", gold: "Diana Edulji", a: [
  ["Mithali Raj", 18, "mithali"], ["Smriti Mandhana", 18, "smriti|mandhana"], ["Harmanpreet Kaur", 16, "harmanpreet"], ["Jhulan Goswami", 10, "jhulan"], ["Shafali Verma", 6, "shafali"],
  ["Deepti Sharma", 6, "deepti"], ["Jemimah Rodrigues", 5, "jemimah|jemi"], ["Richa Ghosh", 4, "richa"], ["Renuka Singh", 2, "renuka|renuka singh thakur"], ["Poonam Yadav", 2, ""],
  ["Veda Krishnamurthy", 2, "veda"], ["Shikha Pandey", 1, ""], ["Rajeshwari Gayakwad", 1, ""], ["Pooja Vastrakar", 1, ""], ["Radha Yadav", 1, ""], ["Sneh Rana", 1, ""], ["Punam Raut", 1, ""],
  ["Anjum Chopra", 1, ""], ["Shantha Rangaswamy", 1, ""], ["Neetu David", 1, ""], ["Yastika Bhatia", 1, ""], ["Taniya Bhatia", 1, ""], ["Amanjot Kaur", 1, ""], ["Pratika Rawal", 1, ""],
  ["Harleen Deol", 1, ""], ["Arundhati Reddy", 1, ""], ["Shree Charani", 1, "n shree charani"], ["Kranti Goud", 1, ""], ["Diana Edulji", 1, "edulji"]] },
 { id: "odi-hattrick", q: "Name an Indian bowler with a men's ODI hat-trick", gold: "Chetan Sharma", a: [
  ["Mohammed Shami", 30, "shami"], ["Kuldeep Yadav", 26, "kuldeep"], ["Kapil Dev", 18, "kapil"], ["Chetan Sharma", 1, ""]] },
 { id: "odi-wc-winners", q: "Name a country that has won the men's ODI World Cup", gold: "Sri Lanka", a: [
  ["India", 30, ""], ["Australia", 28, "aus"], ["West Indies", 12, "windies|wi"], ["England", 8, "eng"], ["Pakistan", 8, "pak"], ["Sri Lanka", 1, "srilanka|sl"]] },
 { id: "t20-wc-winners", q: "Name a country that won the men's T20 World Cup from 2007 to 2024", gold: "Sri Lanka", a: [
  ["India", 30, ""], ["West Indies", 14, "windies|wi"], ["England", 12, "eng"], ["Australia", 10, "aus"], ["Pakistan", 8, "pak"], ["Sri Lanka", 1, "srilanka|sl"]] },
 { id: "wc-2003", q: "Name a player in India's 2003 World Cup squad", gold: "Sanjay Bangar", a: [
  ["Sachin Tendulkar", 22, "sachin|tendulkar"], ["Sourav Ganguly", 16, "ganguly|dada"], ["Rahul Dravid", 10, "dravid"], ["Virender Sehwag", 8, "sehwag"], ["Yuvraj Singh", 6, "yuvraj|yuvi"],
  ["Zaheer Khan", 6, "zaheer|zak"], ["Javagal Srinath", 5, "srinath"], ["Ashish Nehra", 5, "nehra"], ["Mohammad Kaif", 5, "kaif"], ["Harbhajan Singh", 4, "harbhajan|bhajji"],
  ["Anil Kumble", 3, "kumble"], ["Ajit Agarkar", 2, "agarkar"], ["Dinesh Mongia", 1, "mongia"], ["Parthiv Patel", 1, "parthiv"], ["Sanjay Bangar", 1, "bangar"]] },
 { id: "ct-2013", q: "Name a player in India's 2013 Champions Trophy winning squad", gold: "Vinay Kumar", a: [
  ["MS Dhoni", 20, "dhoni"], ["Shikhar Dhawan", 14, "dhawan|gabbar"], ["Virat Kohli", 12, "kohli|virat"], ["Rohit Sharma", 10, "rohit"], ["Ravindra Jadeja", 10, "jadeja|jaddu"],
  ["Suresh Raina", 5, "raina"], ["R Ashwin", 5, "ashwin"], ["Bhuvneshwar Kumar", 5, "bhuvi|bhuvneshwar"], ["Ishant Sharma", 4, "ishant"], ["Dinesh Karthik", 3, "dk|karthik"],
  ["Umesh Yadav", 3, "umesh"], ["Irfan Pathan", 2, "irfan"], ["Murali Vijay", 2, "vijay|m vijay"], ["Amit Mishra", 1, "mishra"], ["Vinay Kumar", 1, "r vinay kumar"]] },
 { id: "india-coaches", q: "Name someone who has coached India's men's team", gold: "Anshuman Gaekwad", a: [
  ["Rahul Dravid", 20, "dravid"], ["Ravi Shastri", 16, "shastri"], ["Gautam Gambhir", 14, "gambhir|gauti"], ["Gary Kirsten", 12, "kirsten"], ["Greg Chappell", 10, "chappell"],
  ["Anil Kumble", 8, "kumble"], ["John Wright", 6, "wright"], ["Duncan Fletcher", 4, "fletcher"], ["Kapil Dev", 3, "kapil"], ["Madan Lal", 1, "madanlal"], ["Sandeep Patil", 1, "patil"],
  ["Anshuman Gaekwad", 1, "gaekwad"]] },
 { id: "wpl-teams", q: "Name a Women's Premier League team", gold: "UP Warriorz", a: [
  ["Mumbai Indians", 30, "mi|mumbai"], ["Royal Challengers Bengaluru", 26, "rcb|royal challengers bangalore|bangalore"], ["Delhi Capitals", 14, "dc|delhi"],
  ["Gujarat Giants", 8, "gg|gujarat"], ["UP Warriorz", 1, "up warriors|upw|up"]] }
);
