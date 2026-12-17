/* Odd Pickle Out prompt bank. Each prompt: id (stable, used as the database key), tag, q, gold (the hidden Golden Gherkin),
   a: [answer, starter weight, "alias|alias"]. The starter weight is our rough guess of how often fans name it first; it only
   shapes the labelled "Early split" until 30 real answers come in, then real answers alone decide. */
var OP_CINEMA = [
 { id: "rajamouli", q: "Name a film directed by S. S. Rajamouli", gold: "Sye", a: [
  ["Baahubali 2: The Conclusion", 30, "bahubali 2|baahubali 2|bahubali the conclusion"], ["Baahubali: The Beginning", 26, "baahubali|bahubali|baahubali 1|bahubali 1"],
  ["RRR", 30, "rrr|rise roar revolt|roudram ranam rudhiram"], ["Magadheera", 16, "magadhira"], ["Eega", 12, "makkhi|naan ee"], ["Vikramarkudu", 5, ""],
  ["Chatrapathi", 4, "chathrapathi|chhatrapati"], ["Yamadonga", 4, ""], ["Simhadri", 4, ""], ["Maryada Ramanna", 3, ""], ["Student No. 1", 2, "student number 1|student no 1"], ["Sye", 1, "sai"]] },
 { id: "prabhas", q: "Name a movie with Prabhas in the lead", gold: "Raghavendra", a: [
  ["Baahubali: The Beginning", 22, "baahubali|bahubali|baahubali 1"], ["Baahubali 2: The Conclusion", 20, "baahubali 2|bahubali 2"], ["Salaar", 16, "salaar part 1|salaar ceasefire"],
  ["Kalki 2898 AD", 14, "kalki"], ["Saaho", 8, "saho"], ["Mirchi", 6, ""], ["Darling", 6, ""], ["Mr. Perfect", 5, "mr perfect"], ["Chatrapathi", 5, "chathrapathi"],
  ["Varsham", 5, ""], ["Adipurush", 5, ""], ["Radhe Shyam", 4, "radheshyam"], ["Billa", 3, ""], ["Rebel", 2, ""], ["Bujjigadu", 2, ""], ["Ek Niranjan", 2, ""],
  ["Yogi", 1, ""], ["Munna", 1, ""], ["Pournami", 1, ""], ["Chakram", 1, ""], ["Adavi Ramudu", 1, ""], ["Eeswar", 1, "eshwar"], ["Raghavendra", 1, ""], ["The Raja Saab", 3, "raja saab|rajasaab"]] },
 { id: "allu-arjun", q: "Name an Allu Arjun movie", gold: "Happy", a: [
  ["Pushpa: The Rise", 24, "pushpa|pushpa 1|pushpa the rise"], ["Pushpa 2: The Rule", 22, "pushpa 2|pushpa the rule"], ["Ala Vaikunthapurramuloo", 14, "ala vaikunthapuramlo|ala vaikuntapuramulo|avpl"],
  ["Arya", 8, "aarya"], ["Arya 2", 5, "aarya 2"], ["Race Gurram", 6, ""], ["Sarrainodu", 5, "sarainodu"], ["Duvvada Jagannadham", 4, "dj|dj duvvada jagannadham"],
  ["Julayi", 4, "jalayi"], ["Desamuduru", 3, ""], ["Bunny", 3, ""], ["Parugu", 2, ""], ["S/O Satyamurthy", 2, "son of satyamurthy|so satyamurthy|s o satyamurthy"],
  ["Naa Peru Surya", 2, "na peru surya|naa peru surya naa illu india"], ["Iddarammayilatho", 2, "iddarammayilatho"], ["Gangotri", 2, ""], ["Badrinath", 1, ""], ["Vedam", 1, ""],
  ["Varudu", 1, ""], ["Rudhramadevi", 1, "rudramadevi"], ["Yevadu", 1, ""], ["Happy", 1, ""]] },
 { id: "mahesh", q: "Name a Mahesh Babu movie", gold: "Takkari Donga", a: [
  ["Pokiri", 18, ""], ["Okkadu", 12, ""], ["Athadu", 10, "atadu"], ["Dookudu", 10, ""], ["Srimanthudu", 8, "srimantudu"], ["Guntur Kaaram", 8, "guntur karam"],
  ["Bharat Ane Nenu", 6, "bharath ane nenu"], ["Sarileru Neekevvaru", 6, ""], ["Maharshi", 5, "maharishi"], ["Sarkaru Vaari Paata", 5, "sarkaru vari pata|svp"],
  ["Businessman", 4, "business man"], ["Seethamma Vakitlo Sirimalle Chettu", 4, "svsc"], ["1: Nenokkadine", 3, "1 nenokkadine|nenokkadine|one nenokkadine"], ["Khaleja", 4, "mahesh khaleja"],
  ["Spyder", 2, "spider"], ["Murari", 3, ""], ["Arjun", 1, ""], ["Athidhi", 1, "athithi"], ["Aagadu", 1, ""], ["Brahmotsavam", 1, ""], ["Nijam", 1, ""],
  ["Rajakumarudu", 1, ""], ["Yuvaraju", 1, ""], ["Vamsi", 1, ""], ["Bobby", 1, ""], ["Naani", 1, ""], ["Sainikudu", 1, ""], ["Takkari Donga", 1, ""]] },
 { id: "ntr-jr", q: "Name a Jr NTR movie", gold: "Naaga", a: [
  ["RRR", 22, ""], ["Devara: Part 1", 12, "devara|devara part 1"], ["Temper", 10, ""], ["Simhadri", 8, ""], ["Janatha Garage", 7, "janata garage"],
  ["Aravinda Sametha Veera Raghava", 6, "aravinda sametha"], ["Yamadonga", 5, ""], ["Adhurs", 4, "adurs"], ["Nannaku Prematho", 5, "nanaku prematho"], ["Jai Lava Kusa", 5, ""],
  ["Aadi", 3, "adi"], ["Student No. 1", 3, "student number 1|student no 1"], ["Baadshah", 3, "badshah"], ["Brindavanam", 3, "brindavanam"], ["Rakhi", 2, ""], ["Oosaravelli", 2, ""],
  ["Dammu", 1, ""], ["Shakti", 1, "sakthi"], ["Kantri", 1, ""], ["Ashok", 1, ""], ["Samba", 1, ""], ["Andhrawala", 1, "andhra wala"], ["Allari Ramudu", 1, ""], ["Subbu", 1, ""],
  ["Naa Alludu", 1, "na alludu"], ["Narasimhudu", 1, ""], ["Ninnu Choodalani", 1, ""], ["Ramayya Vasthavayya", 1, ""], ["Rabhasa", 1, "rabasa"], ["War 2", 3, ""], ["Naaga", 1, "naga"]] },
 { id: "ram-charan", q: "Name a Ram Charan movie", gold: "Zanjeer", a: [
  ["RRR", 26, ""], ["Magadheera", 22, "magadhira"], ["Rangasthalam", 16, ""], ["Game Changer", 8, ""], ["Dhruva", 6, ""], ["Orange", 5, ""], ["Chirutha", 4, "chirutha"],
  ["Racha", 3, "rachcha"], ["Naayak", 3, "nayak"], ["Yevadu", 3, ""], ["Acharya", 3, ""], ["Govindudu Andarivadele", 2, ""], ["Bruce Lee: The Fighter", 2, "bruce lee"],
  ["Vinaya Vidheya Rama", 2, "vvr"], ["Peddi", 2, ""], ["Zanjeer", 1, "thoofan|toofan"]] },
 { id: "pawan", q: "Name a Pawan Kalyan movie", gold: "Johnny", a: [
  ["Gabbar Singh", 18, ""], ["Attarintiki Daredi", 14, ""], ["Kushi", 12, "khushi"], ["Tholi Prema", 8, "toli prema"], ["They Call Him OG", 10, "og"], ["Jalsa", 6, ""],
  ["Badri", 5, ""], ["Thammudu", 4, "tammudu"], ["Bheemla Nayak", 5, ""], ["Vakeel Saab", 4, "vakil saab"], ["Hari Hara Veera Mallu", 3, "hhvm"], ["Bro", 2, ""],
  ["Gopala Gopala", 2, ""], ["Sardaar Gabbar Singh", 2, "sardar gabbar singh"], ["Agnyaathavaasi", 2, "agnathavasi|agnyathavasi"], ["Katamarayudu", 2, ""], ["Panjaa", 1, "panja"],
  ["Cameraman Gangatho Rambabu", 1, ""], ["Teen Maar", 1, "teenmaar"], ["Komaram Puli", 1, "puli"], ["Annavaram", 1, ""], ["Bangaram", 1, ""], ["Balu", 1, ""], ["Gudumba Shankar", 1, ""],
  ["Suswagatham", 1, ""], ["Gokulamlo Seetha", 1, ""], ["Akkada Ammayi Ikkada Abbayi", 1, ""], ["Johnny", 1, "jhonny"]] },
 { id: "chiranjeevi", q: "Name a Chiranjeevi movie", gold: "Rudraveena", a: [
  ["Indra", 14, ""], ["Gharana Mogudu", 10, ""], ["Khaidi", 8, ""], ["Gang Leader", 8, ""], ["Tagore", 6, ""], ["Shankar Dada MBBS", 6, "shankar dada"],
  ["Jagadeka Veerudu Athiloka Sundari", 6, "jvas"], ["Khaidi No. 150", 6, "khaidi number 150|khaidi no 150"], ["Sye Raa Narasimha Reddy", 5, "sye raa|syeraa"], ["Waltair Veerayya", 5, "waltair veeraya"],
  ["Stalin", 3, ""], ["Godfather", 3, "god father"], ["Choodalani Vundi", 3, ""], ["Hitler", 2, ""], ["Master", 2, ""], ["Annayya", 2, ""], ["Kondaveeti Donga", 2, ""],
  ["Rowdy Alludu", 2, ""], ["Challenge", 2, ""], ["Swayamkrushi", 1, ""], ["Mutamestri", 1, ""], ["Yamudiki Mogudu", 1, ""], ["Pasivadi Pranam", 1, ""], ["Mrugaraju", 1, ""],
  ["Daddy", 1, ""], ["Bavagaru Bagunnara", 1, ""], ["Mechanic Alludu", 1, ""], ["Acharya", 2, ""], ["Bhola Shankar", 2, ""], ["Shankar Dada Zindabad", 1, ""], ["Abhilasha", 1, ""],
  ["Vijetha", 1, ""], ["Donga", 1, ""], ["Pratibandh", 1, ""], ["Aaj Ka Goonda Raaj", 1, ""], ["Rudraveena", 1, "rudra veena"]] },
 { id: "nani", q: "Name a movie with Nani in the lead", gold: "Ride", a: [
  ["Jersey", 16, ""], ["Eega", 12, "makkhi|naan ee"], ["Dasara", 12, ""], ["Hi Nanna", 10, ""], ["Saripodhaa Sanivaaram", 6, "saripoda sanivaram|surya's saturday"],
  ["Bhale Bhale Magadivoy", 6, ""], ["Shyam Singha Roy", 6, ""], ["Ninnu Kori", 5, ""], ["Ashta Chamma", 4, ""], ["Nenu Local", 4, ""], ["MCA", 3, "middle class abbayi"],
  ["Ante Sundaraniki", 3, ""], ["HIT: The Third Case", 4, "hit 3|hit the third case"], ["Gentleman", 2, ""], ["Krishnarjuna Yuddham", 2, ""], ["Devadas", 2, ""], ["V", 2, ""],
  ["Tuck Jagadish", 2, ""], ["Gang Leader", 2, "nani's gang leader"], ["Yevade Subramanyam", 2, ""], ["Ala Modalaindi", 2, "alaa modalaindi"], ["Krishna Gaadi Veera Prema Gaadha", 1, "kvpg"],
  ["Majnu", 1, ""], ["Yeto Vellipoyindhi Manasu", 1, ""], ["Bheemili Kabaddi Jattu", 1, ""], ["Paisa", 1, ""], ["Aaha Kalyanam", 1, ""], ["Ride", 1, ""]] },
 { id: "rajini", q: "Name a Rajinikanth movie", gold: "Mullum Malarum", a: [
  ["Enthiran", 14, "robot|endhiran"], ["Baasha", 14, "basha"], ["Jailer", 12, ""], ["Sivaji", 10, "sivaji the boss"], ["Padayappa", 8, "narasimha"], ["Muthu", 6, ""],
  ["Kabali", 6, ""], ["2.0", 6, "2 point 0|robot 2|two point o"], ["Chandramukhi", 5, ""], ["Thalapathi", 5, "dalapathi"], ["Annamalai", 3, ""], ["Coolie", 5, ""], ["Petta", 3, "petta"],
  ["Kaala", 2, ""], ["Darbar", 2, ""], ["Lingaa", 2, "linga"], ["Vettaiyan", 3, ""], ["Arunachalam", 2, ""], ["Baba", 2, ""], ["Annaatthe", 1, "annatthe"], ["Kuselan", 1, "kathanayakudu"],
  ["Mannan", 1, ""], ["Billa", 1, ""], ["Murattu Kaalai", 1, ""], ["Moondru Mudichu", 1, ""], ["Apoorva Raagangal", 1, ""], ["Thillu Mullu", 1, ""], ["Andhaa Kaanoon", 1, "andha kanoon"],
  ["Mullum Malarum", 1, ""]] },
 { id: "kamal", q: "Name a Kamal Haasan movie", gold: "Pushpak", a: [
  ["Vikram", 16, ""], ["Nayakan", 10, "nayagan"], ["Indian", 10, "bharateeyudu|hindustani"], ["Dasavathaaram", 8, "dasavatharam|dashavatar"], ["Vishwaroopam", 8, "vishwaroop"],
  ["Anbe Sivam", 6, ""], ["Thevar Magan", 4, ""], ["Michael Madana Kama Rajan", 4, "mmkr"], ["Sagara Sangamam", 4, "salangai oli"], ["Swathi Muthyam", 3, "swati mutyam"],
  ["Ek Duuje Ke Liye", 3, "ek duje ke liye"], ["Chachi 420", 3, "avvai shanmughi|avvai shanmugi"], ["Apoorva Sagodharargal", 3, "appu raja|vichitra sodarulu"], ["Indian 2", 2, ""],
  ["Thug Life", 2, ""], ["Kalki 2898 AD", 2, "kalki"], ["Papanasam", 2, ""], ["Hey Ram", 2, ""], ["Panchathantiram", 2, "panchatantiram"], ["Vettaiyaadu Vilaiyaadu", 1, ""],
  ["Unnaipol Oruvan", 1, ""], ["Uttama Villain", 1, ""], ["Guna", 2, ""], ["Moondram Pirai", 1, "sadma"], ["Mahanadhi", 1, "mahanadi"], ["Kuruthipunal", 1, ""],
  ["Vasool Raja MBBS", 1, ""], ["Thenali", 1, ""], ["Manmadhan Ambu", 1, ""], ["Thoongaavanam", 1, "cheekati rajyam"], ["16 Vayathinile", 1, "pathinaaru vayathinile"], ["Pushpak", 1, "pushpaka vimana|pushpaka vimanam"]] },
 { id: "srk", q: "Name a Shah Rukh Khan movie", gold: "Chamatkar", a: [
  ["Dilwale Dulhania Le Jayenge", 16, "ddlj"], ["Kuch Kuch Hota Hai", 10, "kkhh"], ["Pathaan", 10, "pathan"], ["Jawan", 10, ""], ["Kabhi Khushi Kabhie Gham", 6, "k3g|kabhi khushi kabhi gham"],
  ["Chak De! India", 6, "chak de india"], ["Om Shanti Om", 5, ""], ["Devdas", 4, ""], ["My Name Is Khan", 4, "mnik"], ["Kal Ho Naa Ho", 4, "kal ho na ho"], ["Swades", 4, ""],
  ["Don", 3, ""], ["Baazigar", 3, "bazigar"], ["Darr", 2, ""], ["Chennai Express", 3, ""], ["Main Hoon Na", 3, ""], ["Veer-Zaara", 2, "veer zaara"], ["Dunki", 2, ""],
  ["Rab Ne Bana Di Jodi", 2, ""], ["Dil To Pagal Hai", 2, ""], ["Mohabbatein", 2, ""], ["Dil Se", 2, ""], ["Karan Arjun", 2, ""], ["Raees", 1, ""], ["Ra.One", 1, "ra one|raone"],
  ["Don 2", 1, ""], ["Jab Tak Hai Jaan", 1, ""], ["Happy New Year", 1, ""], ["Dilwale", 1, ""], ["Fan", 1, ""], ["Zero", 1, ""], ["Dear Zindagi", 1, ""], ["Jab Harry Met Sejal", 1, ""],
  ["Kabhi Alvida Naa Kehna", 1, "kank"], ["Paheli", 1, ""], ["Asoka", 1, "ashoka"], ["Deewana", 1, ""], ["Anjaam", 1, ""], ["Kabhi Haan Kabhi Naa", 1, ""], ["Yes Boss", 1, ""],
  ["Pardes", 1, ""], ["Duplicate", 1, ""], ["Baadshah", 1, "badshah"], ["Raju Ban Gaya Gentleman", 1, ""], ["Dil Aashna Hai", 1, ""], ["King", 1, ""], ["Chamatkar", 1, ""]] },
 { id: "salman", q: "Name a Salman Khan movie", gold: "Garv", a: [
  ["Bajrangi Bhaijaan", 14, ""], ["Hum Aapke Hain Koun..!", 10, "hum aapke hain kaun|hahk"], ["Dabangg", 10, "dabang"], ["Maine Pyar Kiya", 8, ""], ["Sultan", 6, ""], ["Tere Naam", 5, ""],
  ["Ek Tha Tiger", 5, ""], ["Tiger Zinda Hai", 4, ""], ["Wanted", 4, ""], ["Bodyguard", 4, ""], ["Hum Dil De Chuke Sanam", 4, ""], ["Kick", 3, ""], ["Karan Arjun", 3, ""],
  ["Andaz Apna Apna", 3, "andaaz apna apna"], ["Judwaa", 2, "judwa"], ["Prem Ratan Dhan Payo", 2, ""], ["Tiger 3", 2, ""], ["Sikandar", 2, ""], ["Partner", 2, ""], ["No Entry", 1, ""],
  ["Ready", 1, ""], ["Dabangg 2", 1, ""], ["Dabangg 3", 1, ""], ["Jai Ho", 1, ""], ["Race 3", 1, ""], ["Bharat", 1, ""], ["Radhe", 1, ""], ["Tubelight", 1, ""], ["Kisi Ka Bhai Kisi Ki Jaan", 1, ""],
  ["Saajan", 1, ""], ["Biwi No. 1", 1, "biwi number 1|biwi no 1"], ["Hum Saath-Saath Hain", 1, "hum saath saath hain"], ["Mujhse Shaadi Karogi", 1, ""], ["Pyar Kiya To Darna Kya", 1, ""],
  ["Baaghi", 1, ""], ["Jaanam Samjha Karo", 1, ""], ["Chal Mere Bhai", 1, ""], ["Maine Pyaar Kyun Kiya", 1, ""], ["Veer", 1, ""], ["Kyon Ki", 1, ""], ["Antim", 1, ""],
  ["Lucky: No Time for Love", 1, "lucky"], ["Garv", 1, "garv pride and honour"]] },
 { id: "ranbir", q: "Name a Ranbir Kapoor movie", gold: "Besharam", a: [
  ["Animal", 18, ""], ["Yeh Jawaani Hai Deewani", 14, "yjhd"], ["Rockstar", 10, ""], ["Barfi!", 8, "barfi"], ["Sanju", 8, ""], ["Brahmastra", 6, "brahmastra part one"],
  ["Tamasha", 5, ""], ["Ae Dil Hai Mushkil", 4, "adhm"], ["Wake Up Sid", 4, ""], ["Ajab Prem Ki Ghazab Kahani", 3, ""], ["Tu Jhoothi Main Makkaar", 2, "tjmm"], ["Rocket Singh", 1, "rocket singh salesman of the year"],
  ["Bachna Ae Haseeno", 2, ""], ["Saawariya", 1, "saawariya"], ["Raajneeti", 1, "rajneeti"], ["Anjaana Anjaani", 1, ""], ["Jagga Jasoos", 1, ""], ["Bombay Velvet", 1, ""], ["Roy", 1, ""],
  ["Shamshera", 1, ""], ["Besharam", 1, ""]] },
 { id: "rahman", q: "Name a film with music by A. R. Rahman", gold: "Thiruda Thiruda", a: [
  ["Roja", 12, ""], ["Slumdog Millionaire", 10, ""], ["Dil Se", 6, ""], ["Bombay", 6, ""], ["Lagaan", 6, ""], ["Rang De Basanti", 6, ""], ["Rockstar", 5, ""],
  ["Jodhaa Akbar", 3, "jodha akbar"], ["Taal", 3, ""], ["Delhi-6", 2, "delhi 6"], ["Swades", 3, ""], ["Guru", 2, ""], ["Raanjhanaa", 2, "ranjhana"], ["Sivaji", 2, "sivaji the boss"],
  ["Enthiran", 2, "robot|endhiran"], ["2.0", 1, "robot 2"], ["Ponniyin Selvan", 3, "ponniyin selvan part 1|ps1|ps 1"], ["Muthu", 1, ""], ["Kadhalan", 1, "premikudu|humse hai muqabla"],
  ["Gentleman", 1, ""], ["Indian", 1, "bharateeyudu"], ["Jeans", 1, ""], ["Padayappa", 1, ""], ["Alaipayuthey", 1, "sakhi"], ["Minsaara Kanavu", 1, "merupu kalalu|sapnay"],
  ["Rangeela", 2, ""], ["Yuva", 1, "aayutha ezhuthu"], ["Highway", 1, ""], ["Tamasha", 1, ""], ["Mersal", 1, ""], ["Bigil", 1, ""], ["Vinnaithaandi Varuvaayaa", 1, "ye maaya chesave|vtv"],
  ["127 Hours", 1, ""], ["Atrangi Re", 1, ""], ["Mimi", 1, ""], ["Amar Singh Chamkila", 1, "chamkila"], ["OK Kanmani", 1, "ok bangaram|ok jaanu"], ["Kannathil Muthamittal", 1, "amrutha"],
  ["Rhythm", 1, ""], ["Mohenjo Daro", 1, ""], ["Kaatru Veliyidai", 1, "cheliyaa"], ["Thiruda Thiruda", 1, "donga donga"]] },
 { id: "dsp", q: "Name a film with music by Devi Sri Prasad", gold: "Kumari 21F", a: [
  ["Pushpa: The Rise", 18, "pushpa|pushpa 1"], ["Pushpa 2: The Rule", 12, "pushpa 2"], ["Arya", 8, "aarya"], ["Gabbar Singh", 8, ""], ["Rangasthalam", 8, ""], ["Attarintiki Daredi", 6, ""],
  ["Jalsa", 5, ""], ["Arya 2", 4, ""], ["Varsham", 4, ""], ["Bommarillu", 4, ""], ["Srimanthudu", 4, "srimantudu"], ["Sarileru Neekevvaru", 3, ""], ["Uppena", 3, ""], ["Mirchi", 3, ""],
  ["Julayi", 3, ""], ["Ready", 2, ""], ["Bhadra", 2, ""], ["Venky", 2, ""], ["Manmadhudu", 2, ""], ["Nuvvostanante Nenoddantana", 2, "nuvvostanante nenoddantana|nnn"],
  ["Shankar Dada MBBS", 1, ""], ["Bharat Ane Nenu", 2, ""], ["Maharshi", 2, ""], ["Waltair Veerayya", 2, ""], ["Khaidi No. 150", 1, "khaidi number 150"], ["Janatha Garage", 2, ""],
  ["Nannaku Prematho", 1, ""], ["Jai Lava Kusa", 1, ""], ["1: Nenokkadine", 1, "nenokkadine|1 nenokkadine"], ["100% Love", 1, "100 percent love|hundred percent love"], ["Mr. Perfect", 1, "mr perfect"],
  ["Jagadam", 1, ""], ["Iddarammayilatho", 1, ""], ["Singam", 1, ""], ["Villu", 1, ""], ["Sachein", 1, ""], ["Anandam", 1, ""], ["Kanguva", 1, ""], ["Thandel", 1, ""], ["King", 1, ""],
  ["Bunny", 1, ""], ["Kumari 21F", 1, "kumari 21 f"]] },
 { id: "trivikram", q: "Name a film directed by Trivikram Srinivas", gold: "Nuvve Nuvve", a: [
  ["Ala Vaikunthapurramuloo", 22, "ala vaikunthapuramlo|avpl"], ["Athadu", 16, "atadu"], ["Attarintiki Daredi", 14, ""], ["Guntur Kaaram", 10, "guntur karam"], ["Julayi", 8, ""],
  ["Jalsa", 7, ""], ["Khaleja", 6, "mahesh khaleja"], ["Aravinda Sametha Veera Raghava", 5, "aravinda sametha"], ["S/O Satyamurthy", 3, "son of satyamurthy|so satyamurthy"],
  ["A Aa", 3, "a aa"], ["Agnyaathavaasi", 3, "agnathavasi|agnyathavasi"], ["Nuvve Nuvve", 1, ""]] },
 { id: "sukumar", q: "Name a film directed by Sukumar", gold: "Jagadam", a: [
  ["Pushpa: The Rise", 26, "pushpa|pushpa 1"], ["Pushpa 2: The Rule", 22, "pushpa 2"], ["Rangasthalam", 18, ""], ["Arya", 14, "aarya"], ["Arya 2", 6, "aarya 2"],
  ["1: Nenokkadine", 5, "nenokkadine|1 nenokkadine"], ["Nannaku Prematho", 5, ""], ["100% Love", 3, "100 percent love|hundred percent love"], ["Jagadam", 1, ""]] }
];
var OP_CRICKET = [
 { id: "ipl-teams", q: "Name an IPL team, past or present", gold: "Kochi Tuskers Kerala", a: [
  ["Chennai Super Kings", 24, "csk|chennai"], ["Mumbai Indians", 22, "mi|mumbai"], ["Royal Challengers Bengaluru", 20, "rcb|royal challengers bangalore|bangalore|bengaluru"],
  ["Kolkata Knight Riders", 12, "kkr|kolkata"], ["Sunrisers Hyderabad", 8, "srh|sunrisers|hyderabad"], ["Rajasthan Royals", 5, "rr|rajasthan"], ["Delhi Capitals", 4, "dc|delhi daredevils|dd|delhi"],
  ["Punjab Kings", 4, "pbks|kings xi punjab|kxip|punjab"], ["Gujarat Titans", 3, "gt|gujarat"], ["Lucknow Super Giants", 3, "lsg|lucknow"], ["Deccan Chargers", 2, "deccan"],
  ["Pune Warriors India", 1, "pune warriors|pwi"], ["Rising Pune Supergiant", 1, "rising pune supergiants|rps|pune supergiant"], ["Gujarat Lions", 1, "gl"], ["Kochi Tuskers Kerala", 1, "kochi tuskers|kochi|ktk"]] },
 { id: "ipl-champs", q: "Name a team that won an IPL title from 2008 to 2025", gold: "Deccan Chargers", a: [
  ["Chennai Super Kings", 30, "csk|chennai"], ["Mumbai Indians", 28, "mi|mumbai"], ["Kolkata Knight Riders", 14, "kkr|kolkata"], ["Royal Challengers Bengaluru", 12, "rcb|royal challengers bangalore|bangalore|bengaluru"],
  ["Gujarat Titans", 6, "gt|gujarat"], ["Sunrisers Hyderabad", 5, "srh|sunrisers"], ["Rajasthan Royals", 4, "rr|rajasthan"], ["Deccan Chargers", 1, "deccan"]] },
 { id: "wc-2011", q: "Name a player in India's 2011 World Cup winning squad", gold: "Munaf Patel", a: [
  ["MS Dhoni", 20, "dhoni|mahendra singh dhoni|ms"], ["Sachin Tendulkar", 18, "sachin|tendulkar"], ["Yuvraj Singh", 12, "yuvraj|yuvi"], ["Virat Kohli", 10, "kohli|virat"],
  ["Gautam Gambhir", 8, "gambhir"], ["Virender Sehwag", 8, "sehwag|viru"], ["Zaheer Khan", 6, "zaheer|zak"], ["Harbhajan Singh", 5, "harbhajan|bhajji"], ["Suresh Raina", 4, "raina"],
  ["Yusuf Pathan", 2, "yusuf"], ["Ashish Nehra", 2, "nehra"], ["R Ashwin", 2, "ashwin|ravichandran ashwin"], ["Sreesanth", 1, "s sreesanth|shanthakumaran sreesanth"],
  ["Piyush Chawla", 1, "chawla"], ["Munaf Patel", 1, "munaf"]] },
 { id: "t20wc-2007", q: "Name a player in India's 2007 T20 World Cup winning squad", gold: "Piyush Chawla", a: [
  ["MS Dhoni", 20, "dhoni|mahendra singh dhoni"], ["Yuvraj Singh", 18, "yuvraj|yuvi"], ["Gautam Gambhir", 10, "gambhir"], ["Rohit Sharma", 8, "rohit"], ["Joginder Sharma", 8, "joginder"],
  ["Irfan Pathan", 7, "irfan"], ["Sreesanth", 6, "s sreesanth"], ["Robin Uthappa", 5, "uthappa"], ["Virender Sehwag", 5, "sehwag"], ["Harbhajan Singh", 4, "harbhajan|bhajji"],
  ["RP Singh", 4, "r p singh|rudra pratap singh"], ["Yusuf Pathan", 3, "yusuf"], ["Dinesh Karthik", 2, "dk|karthik"], ["Ajit Agarkar", 2, "agarkar"], ["Piyush Chawla", 1, "chawla"]] },
 { id: "wc-1983", q: "Name a player in India's 1983 World Cup winning squad", gold: "Sunil Valson", a: [
  ["Kapil Dev", 30, "kapil"], ["Sunil Gavaskar", 14, "gavaskar|sunny"], ["Mohinder Amarnath", 10, "amarnath|jimmy"], ["Krishnamachari Srikkanth", 8, "srikkanth|srikanth|k srikkanth|cheeka"],
  ["Madan Lal", 6, "madanlal"], ["Roger Binny", 6, "binny"], ["Syed Kirmani", 5, "kirmani"], ["Kirti Azad", 4, "azad"], ["Ravi Shastri", 4, "shastri"], ["Yashpal Sharma", 4, "yashpal"],
  ["Sandeep Patil", 3, "patil"], ["Dilip Vengsarkar", 3, "vengsarkar"], ["Balwinder Sandhu", 3, "sandhu"], ["Sunil Valson", 1, "valson"]] },
 { id: "t20wc-2024", q: "Name a player in India's 2024 T20 World Cup winning squad", gold: "Yuzvendra Chahal", a: [
  ["Rohit Sharma", 18, "rohit|hitman"], ["Virat Kohli", 16, "kohli|virat"], ["Jasprit Bumrah", 14, "bumrah"], ["Hardik Pandya", 10, "hardik"], ["Suryakumar Yadav", 8, "sky|surya|suryakumar"],
  ["Rishabh Pant", 6, "pant"], ["Ravindra Jadeja", 5, "jadeja|jaddu"], ["Axar Patel", 5, "axar|akshar patel"], ["Arshdeep Singh", 4, "arshdeep"], ["Kuldeep Yadav", 4, "kuldeep"],
  ["Shivam Dube", 3, "dube"], ["Yashasvi Jaiswal", 2, "jaiswal|yashasvi"], ["Sanju Samson", 2, "samson|sanju"], ["Mohammed Siraj", 2, "siraj"], ["Yuzvendra Chahal", 1, "chahal|yuzi"]] },
 { id: "test-captains", q: "Name a player who has captained India in a men's Test", gold: "Ghulam Ahmed", a: [
  ["MS Dhoni", 14, "dhoni"], ["Virat Kohli", 14, "kohli|virat"], ["Sourav Ganguly", 12, "ganguly|dada"], ["Rohit Sharma", 10, "rohit"], ["Sachin Tendulkar", 6, "sachin|tendulkar"],
  ["Rahul Dravid", 6, "dravid"], ["Kapil Dev", 6, "kapil"], ["Sunil Gavaskar", 5, "gavaskar"], ["Shubman Gill", 5, "gill|shubman"], ["Mohammad Azharuddin", 4, "azharuddin|azhar"],
  ["Anil Kumble", 3, "kumble"], ["Ajinkya Rahane", 3, "rahane|jinks"], ["Mansur Ali Khan Pataudi", 3, "tiger pataudi|mak pataudi|pataudi|mansoor ali khan pataudi"], ["Jasprit Bumrah", 2, "bumrah"],
  ["KL Rahul", 2, "k l rahul|lokesh rahul"], ["Virender Sehwag", 1, "sehwag"], ["Ajit Wadekar", 1, "wadekar"], ["Bishan Singh Bedi", 1, "bedi|bishan bedi"], ["Ravi Shastri", 1, "shastri"],
  ["Dilip Vengsarkar", 1, "vengsarkar"], ["Krishnamachari Srikkanth", 1, "srikkanth|srikanth"], ["Gundappa Viswanath", 1, "viswanath|gr viswanath"], ["Srinivas Venkataraghavan", 1, "venkataraghavan|venkat"],
  ["CK Nayudu", 1, "nayudu|c k nayudu"], ["Lala Amarnath", 1, ""], ["Vijay Hazare", 1, "hazare"], ["Vinoo Mankad", 1, "mankad"], ["Polly Umrigar", 1, "umrigar"], ["Nari Contractor", 1, "contractor"],
  ["Chandu Borde", 1, "borde"], ["Hemu Adhikari", 1, "adhikari"], ["Datta Gaekwad", 1, "gaekwad"], ["Pankaj Roy", 1, ""], ["Gulabrai Ramchand", 1, "ramchand|g s ramchand"],
  ["Iftikhar Ali Khan Pataudi", 1, "nawab of pataudi senior|iftikhar pataudi"], ["Maharajkumar of Vizianagram", 1, "vizzy|vizianagram"], ["Rishabh Pant", 1, "pant"], ["Ghulam Ahmed", 1, ""]] },
 { id: "test-keepers", q: "Name a wicketkeeper who kept for India in a men's Test", gold: "Naren Tamhane", a: [
  ["MS Dhoni", 30, "dhoni"], ["Rishabh Pant", 22, "pant"], ["Wriddhiman Saha", 8, "saha"], ["Syed Kirmani", 6, "kirmani"], ["Dinesh Karthik", 5, "dk|karthik"], ["Parthiv Patel", 5, "parthiv"],
  ["Nayan Mongia", 4, "mongia"], ["Kiran More", 4, "more"], ["Dhruv Jurel", 3, "jurel"], ["KS Bharat", 2, "bharat|srikar bharat|k s bharat"], ["Farokh Engineer", 3, "engineer"],
  ["Saba Karim", 1, "karim"], ["MSK Prasad", 1, "prasad"], ["Ajay Ratra", 1, "ratra"], ["Deep Dasgupta", 1, "dasgupta"], ["Sameer Dighe", 1, "dighe"], ["Vijay Yadav", 1, ""],
  ["Chandrakant Pandit", 1, "pandit"], ["Sadanand Viswanath", 1, ""], ["Budhi Kunderan", 1, "kunderan"], ["Probir Sen", 1, ""], ["Bharath Reddy", 1, ""], ["Naren Tamhane", 1, "tamhane"]] },
 { id: "odi-10k", q: "Name an Indian with 10,000+ men's ODI runs", gold: "MS Dhoni", a: [
  ["Sachin Tendulkar", 30, "sachin|tendulkar"], ["Virat Kohli", 28, "kohli|virat"], ["Rohit Sharma", 16, "rohit"], ["Sourav Ganguly", 12, "ganguly|dada"], ["Rahul Dravid", 10, "dravid"],
  ["MS Dhoni", 4, "dhoni"]] },
 { id: "spin-200", q: "Name an Indian spinner with 200+ Test wickets", gold: "B. S. Chandrasekhar", a: [
  ["Anil Kumble", 30, "kumble"], ["R Ashwin", 26, "ashwin|ravichandran ashwin"], ["Harbhajan Singh", 18, "harbhajan|bhajji"], ["Ravindra Jadeja", 14, "jadeja|jaddu"],
  ["Bishan Singh Bedi", 3, "bedi|bishan bedi"], ["B. S. Chandrasekhar", 1, "chandrasekhar|bhagwath chandrasekhar|chandra"]] },
 { id: "ct-2025", q: "Name a player in India's 2025 Champions Trophy winning squad", gold: "Harshit Rana", a: [
  ["Rohit Sharma", 18, "rohit"], ["Virat Kohli", 18, "kohli|virat"], ["Shubman Gill", 10, "gill|shubman"], ["Shreyas Iyer", 8, "shreyas|iyer"], ["KL Rahul", 6, "rahul|k l rahul"],
  ["Hardik Pandya", 6, "hardik"], ["Ravindra Jadeja", 5, "jadeja"], ["Varun Chakaravarthy", 5, "varun|chakravarthy|varun chakravarthy"], ["Mohammed Shami", 5, "shami"],
  ["Kuldeep Yadav", 4, "kuldeep"], ["Axar Patel", 4, "axar"], ["Rishabh Pant", 3, "pant"], ["Arshdeep Singh", 2, "arshdeep"], ["Washington Sundar", 2, "washington|sundar"], ["Harshit Rana", 1, "harshit"]] },
 { id: "test-300", q: "Name an Indian bowler with 300+ Test wickets", gold: "Ishant Sharma", a: [
  ["Anil Kumble", 28, "kumble"], ["R Ashwin", 24, "ashwin|ravichandran ashwin"], ["Kapil Dev", 18, "kapil"], ["Harbhajan Singh", 12, "harbhajan|bhajji"], ["Ravindra Jadeja", 8, "jadeja|jaddu"],
  ["Zaheer Khan", 6, "zaheer|zak"], ["Ishant Sharma", 2, "ishant"]] }
];
