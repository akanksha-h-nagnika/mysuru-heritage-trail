// Mysuru's Heritage Trail - Master Data File
// Array of 10 iconic heritage places in Mysuru

var places = [
  {
    id: "mysore-palace",
    name: "Mysore Palace",
    lat: 12.3051, // VERIFY
    lng: 76.6551, // VERIFY
    shortTagline: "The Crown Jewel of the Wadiyars",
    cardSummary: "Designed by Henry Irwin and completed in 1912, Amba Vilas Palace blends Indo-Saracenic domes, carved colonnades, and the royal Durbar Hall as the historic seat of the Wadiyars.",
    description: "Commissioned after the old wooden palace was destroyed by fire during a royal wedding in 1897, the current Amba Vilas Palace was designed by British architect Henry Irwin. Completed in 1912 for Maharaja Krishnaraja Wadiyar IV, it stands as an enduring masterpiece of Indo-Saracenic architecture, seamlessly harmonizing Hindu, Mughal, Rajput, and Gothic architectural traditions. For generations, this palace served as the sovereign seat of the Wadiyar dynasty that ruled the Kingdom of Mysore.",
    facts: [
      "Illuminated by nearly 100,000 incandescent bulbs on Sundays, state holidays, and during the Dasara festival.",
      "Houses the ceremonial Golden Throne (Chinnada Simhasana), assembled exclusively during Dasara celebrations.",
      "Features a majestic octagonal Gombe Thotti (Dolls' Pavilion) and a grand public Durbar Hall with ornate turquoise colonnades."
    ],
    visitingTips: [
      "Timings: 10:00 AM to 5:30 PM daily; illumination occurs on Sundays and public holidays from 7:00 PM to 7:45 PM.",
      "Best time: Late afternoon around 4:30 PM to tour the royal interiors before watching the twilight illumination."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mysore+Palace+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "Which British architect designed the current stone structure of Mysore Palace?",
        options: ["Henry Irwin", "Edwin Lutyens", "Robert Chisholm", "Herbert Baker"],
        correctIndex: 0,
        explanation: "Henry Irwin designed the palace in the Indo-Saracenic style after the 1897 fire destroyed the wooden structure."
      },
      {
        question: "In which year was the construction of the present Mysore Palace formally completed?",
        options: ["1912", "1897", "1947", "1881"],
        correctIndex: 0,
        explanation: "Construction commenced in 1897 and was finished in 1912 under Maharaja Krishnaraja Wadiyar IV."
      },
      {
        question: "Which ruling dynasty had its official sovereign seat at the Mysore Palace?",
        options: ["Wadiyar Dynasty", "Hoysala Dynasty", "Chalukya Dynasty", "Kadamba Dynasty"],
        correctIndex: 0,
        explanation: "The Wadiyar dynasty founded the Kingdom of Mysore in 1399 and ruled until Indian independence."
      }
    ]
  },
  {
    id: "jaganmohan-palace",
    name: "Jaganmohan Palace",
    lat: 12.3077, // VERIFY
    lng: 76.6500, // VERIFY
    shortTagline: "Royal Pavilion & Treasury of Classical Indian Art",
    cardSummary: "Built in 1861 and opened as a public gallery in 1915, Jaganmohan Palace houses Raja Ravi Varma oils, S.L. Haldankar's Glow of Hope, and early Mysore assembly halls.",
    description: "Constructed in 1861 under Maharaja Mummadi Krishnaraja Wadiyar III, Jaganmohan Palace originally served as the alternate private residence for the royal family while the main palace was being rebuilt. In 1915, during the reign of Krishnaraja Wadiyar IV, this exquisite palace was converted into the Sri Jayachamarajendra Art Gallery. Beyond its regal residential history, the palace's grand central hall famously hosted the early legislative assembly sessions of Mysore, marking a milestone in Karnataka's democratic history.",
    facts: [
      "Houses one of the world's most significant original collections of oil paintings by celebrated royal artist Raja Ravi Varma.",
      "Exhibits S.L. Haldankar's famous watercolour masterpiece 'Glow of Hope' (often celebrated as 'Lady with the Lamp').",
      "Preserves a rare French musical clock that chimes every hour with mechanical soldier figurines."
    ],
    visitingTips: [
      "Timings: 8:30 AM to 5:30 PM daily (ticket counter closes at 5:00 PM).",
      "Best time: Morning hours between 9:00 AM and 11:30 AM when natural gallery lighting illuminates the artwork."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Jaganmohan+Palace+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "In what year was Jaganmohan Palace converted into a public royal art gallery?",
        options: ["1915", "1861", "1947", "1902"],
        correctIndex: 0,
        explanation: "Maharaja Krishnaraja Wadiyar IV opened the palace as an art gallery to the public in 1915."
      },
      {
        question: "Which celebrated painting by S.L. Haldankar is famously exhibited in Jaganmohan Palace?",
        options: ["Glow of Hope (Lady with the Lamp)", "Hamsa Damayanti", "Shakuntala", "The Bharat Mata"],
        correctIndex: 0,
        explanation: "The translucent watercolour 'Glow of Hope' by S.L. Haldankar is one of the gallery's prized possessions."
      },
      {
        question: "Which pioneer of modern Indian art has a dedicated collection of original canvases here?",
        options: ["Raja Ravi Varma", "M.F. Husain", "Amrita Sher-Gil", "Nandalal Bose"],
        correctIndex: 0,
        explanation: "Jaganmohan Palace houses extensive original oil paintings by Travancore royal artist Raja Ravi Varma."
      }
    ]
  },
  {
    id: "st-philomenas-church",
    name: "St. Philomena's Church",
    lat: 12.3210, // VERIFY
    lng: 76.6584, // VERIFY
    shortTagline: "Neo-Gothic Majesty with Twin Soaring Spires",
    cardSummary: "Commissioned in 1936 and inspired by Germany's Cologne Cathedral, this Neo-Gothic church rises with 175-foot twin spires, French stained glass, and a subterranean crypt.",
    description: "Designed by French architect Franz Jansen, St. Philomena's Cathedral was commissioned in 1936 under the progressive patronage of Maharaja Krishnaraja Wadiyar IV for Mysore's Christian community. Drawing direct inspiration from the Cologne Cathedral in Germany, its majestic twin spires soar 175 feet high, dominating the city skyline. Below the main altar lies a sacred subterranean catacomb preserving a third-century relic of Saint Philomena, making it one of Asia's largest and most reverent cathedrals.",
    facts: [
      "The twin Gothic spires rise to a height of 175 feet (approximately 53 meters).",
      "The floor plan is sculpted in the shape of a Latin cross, accommodating hundreds of worshippers.",
      "Features stained-glass windows imported from France illustrating the Annunciation, the Last Supper, and the Crucifixion."
    ],
    visitingTips: [
      "Timings: 5:00 AM to 6:00 PM daily for prayer and visitation.",
      "Best time: Midday when bright sunlight streams through the French stained-glass windows inside the nave."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=St.+Philomena%27s+Church+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "The architectural design of St. Philomena's Church was modeled after which European landmark?",
        options: ["Cologne Cathedral in Germany", "Notre-Dame de Paris", "St. Paul's Cathedral in London", "Milan Cathedral in Italy"],
        correctIndex: 0,
        explanation: "French architect Franz Jansen modeled the cathedral on Germany's famed Gothic Cologne Cathedral."
      },
      {
        question: "What is the height of the twin Gothic spires of St. Philomena's Church?",
        options: ["175 feet", "120 feet", "250 feet", "95 feet"],
        correctIndex: 0,
        explanation: "The twin spires stand at 175 feet (53 meters), making it one of the tallest churches in Asia."
      },
      {
        question: "Which sacred artifact is enshrined in the catacomb beneath the cathedral's altar?",
        options: ["A 3rd-century relic of Saint Philomena", "A fragment of the True Cross", "The Holy Grail replica", "A relic of Saint Thomas"],
        correctIndex: 0,
        explanation: "A third-century relic of Roman martyr Saint Philomena is preserved in the subterranean crypt."
      }
    ]
  },
  {
    id: "devaraja-market",
    name: "Devaraja Market",
    lat: 12.3106, // VERIFY
    lng: 76.6524, // VERIFY
    shortTagline: "Centuries-Old Living Heritage Bazaar of Mysuru",
    cardSummary: "Established in the late nineteenth century along Sayyaji Rao Road, Devaraja Market spans timber-roofed arcades brimming with Mysore Mallige jasmine, spices, kumkuma, and sandalwood.",
    description: "Established during the reign of Maharaja Chamaraja Wadiyar IX in the late nineteenth century, Devaraja Market is Mysuru's oldest and most vibrant municipal trading bazaar. Built with traditional open courtyard architecture, timber rafters, and covered arcades, this bustling marketplace continues to be the aromatic heartbeat of the city. For over a century, local vendors have gathered here to trade indigenous produce, traditional Mysore betel leaves, fragrances, and heritage handicrafts.",
    facts: [
      "Sprawls over 3 acres with more than 800 individual heritage stalls arranged in specialized rows.",
      "Renowned for pyramids of vibrant vermilion and kumkuma powders, sandalwood essential oils, and aromatic Mysore Mallige (jasmine).",
      "Features distinctive conical heritage clock towers and classical arched colonial entryways along Sayyaji Rao Road."
    ],
    visitingTips: [
      "Timings: 6:00 AM to 9:30 PM daily.",
      "Best time: Morning between 7:00 AM and 9:30 AM when fresh flowers, jasmine garlands, and seasonal fruits arrive."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Devaraja+Market+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "During the reign of which Wadiyar monarch was Devaraja Market originally established?",
        options: ["Chamaraja Wadiyar IX", "Krishnaraja Wadiyar IV", "Jayachamarajendra Wadiyar", "Ranadheera Kanteerava"],
        correctIndex: 0,
        explanation: "Devaraja Market was established in the late 19th century during the rule of Chamaraja Wadiyar IX."
      },
      {
        question: "Along which historic arterial road of Mysuru is the primary entrance of Devaraja Market located?",
        options: ["Sayyaji Rao Road", "Ashoka Road", "Albert Victor Road", "Jhansi Lakshmibai Road"],
        correctIndex: 0,
        explanation: "The historic market's main entrance gates face Sayyaji Rao Road."
      },
      {
        question: "Which geographical indication (GI) floral specialty is famously traded in abundance here?",
        options: ["Mysore Mallige (Jasmine)", "Bangalore Blue Rose", "Coorg Orchid", "Nanjangud Marigold"],
        correctIndex: 0,
        explanation: "Mysore Mallige, celebrated for its unique sweet fragrance, is traded fresh every morning here."
      }
    ]
  },
  {
    id: "karanji-lake",
    name: "Karanji Lake",
    lat: 12.2995, // VERIFY
    lng: 76.6736, // VERIFY
    shortTagline: "Nature Sanctuary & Royal Aviary",
    cardSummary: "Created beneath Chamundi Hills by Maharaja Chamaraja Wadiyar, this ninety-acre urban wetland now shelters a landscaped butterfly park and India's largest walk-through aviary.",
    description: "Constructed in the early twentieth century by Maharaja Chamaraja Wadiyar as a vital percolation lake for water management, Karanji Lake spans over ninety acres at the foot of Chamundi Hills. Flanked by the stately Lalitha Mahal Palace, it was transformed into a serene ecological sanctuary featuring landscaped butterfly parks and India's largest walk-through aviary. Today, it stands as an enduring testament to the Wadiyars' visionary urban wetlands and environmental foresight.",
    facts: [
      "Houses India's largest walk-through aviary, measuring 60 meters long, 40 meters wide, and 20 meters high.",
      "Attracts over 147 recorded species of resident and migratory waterbirds, including painted storks, pelicans, and herons.",
      "Features a dedicated butterfly park cultivating over 45 species of nectar-rich host plants."
    ],
    visitingTips: [
      "Timings: 8:30 AM to 5:30 PM (Closed on Tuesdays).",
      "Best time: Early morning around 9:00 AM or late afternoon for birdwatching and tranquil pedal-boating."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Karanji+Lake+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "What standout zoological feature is Karanji Lake renowned for possessing in India?",
        options: ["India's largest walk-through aviary", "India's first crocodile sanctuary", "India's largest floating musical fountain", "India's deepest freshwater tunnel"],
        correctIndex: 0,
        explanation: "Karanji Lake houses India's largest walk-through aviary with a massive netted canopy."
      },
      {
        question: "On which day of the week is Karanji Lake closed to public visitors?",
        options: ["Tuesday", "Monday", "Wednesday", "Thursday"],
        correctIndex: 0,
        explanation: "Karanji Lake Nature Park remains closed on Tuesdays for maintenance and conservation."
      },
      {
        question: "Which royal family commissioned Karanji Lake as a water replenishment reservoir?",
        options: ["The Wadiyars of Mysore", "The Nayakas of Keladi", "The Nawabs of Arcot", "The Nizams of Hyderabad"],
        correctIndex: 0,
        explanation: "The lake was constructed by the Wadiyar dynasty to support urban water tables and horticulture."
      }
    ]
  },
  {
    id: "mysore-zoo",
    name: "Mysore Zoo",
    lat: 12.3022, // VERIFY
    lng: 76.6641, // VERIFY
    shortTagline: "One of the Oldest and Most Acclaimed Zoos in Asia",
    cardSummary: "Founded in 1892 as a royal menagerie and opened to visitors in 1902, Sri Chamarajendra Zoological Gardens spans 157 acres known for naturalistic habitats and wildlife conservation.",
    description: "Created in 1892 by Maharaja Chamaraja Wadiyar X, the Sri Chamarajendra Zoological Gardens ranks among the oldest and most pioneering zoological gardens in the world. Originally envisioned as a private royal menagerie on ten acres of the summer palace grounds, it was expanded by German landscaper G.H. Krumbeigel. Opened to the general public in 1902, the zoo achieved global acclaim for masterminding ethical naturalized enclosures, conservation breeding, and animal adoption initiatives.",
    facts: [
      "Sprawls across 157 acres featuring lush heritage botanic flora alongside animal habitats.",
      "One of the few zoos in India to successfully house and breed African elephants, white rhinos, giraffes, and gorillas.",
      "Pioneered the 'Adoption of Animals' program in India, allowing citizens and organizations to sponsor wildlife care."
    ],
    visitingTips: [
      "Timings: 8:30 AM to 5:30 PM (Closed on Tuesdays).",
      "Best time: Morning at 8:45 AM when animals are most active and temperatures are mild; battery cars are available for seniors."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mysore+Zoo+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "In what year was Mysore Zoo originally founded by Maharaja Chamaraja Wadiyar?",
        options: ["1892", "1912", "1947", "1857"],
        correctIndex: 0,
        explanation: "The zoo was founded as the Palace Menagerie in 1892, making it one of the oldest in the world."
      },
      {
        question: "What is the formal registered name of the Mysore Zoo?",
        options: ["Sri Chamarajendra Zoological Gardens", "Krishnaraja Safari Park", "Mysore Royal Reserve", "Wadiyar National Sanctuary"],
        correctIndex: 0,
        explanation: "The zoo was renamed Sri Chamarajendra Zoological Gardens in honour of its royal founder."
      },
      {
        question: "Which wildlife management initiative was pioneered nationally by Mysore Zoo in India?",
        options: ["Animal Adoption Scheme", "Project Tiger", "Crocodile Bank", "Elephant Whisperer Training"],
        correctIndex: 0,
        explanation: "Mysore Zoo pioneered the Animal Adoption Scheme, which has since been adopted across India."
      }
    ]
  },
  {
    id: "railway-museum",
    name: "Railway Museum",
    lat: 12.3168, // VERIFY
    lng: 76.6435, // VERIFY
    shortTagline: "Steam Heritage & Vintage Royal Saloons",
    cardSummary: "Inaugurated in 1979 beside Mysuru Junction, India's second rail museum preserves vintage Mysore State Railway locomotives alongside the opulent 1899 Royal Dining Saloon.",
    description: "Inaugurated in 1979 by Indian Railways, the Mysuru Railway Museum was the second such rail museum established in the nation after New Delhi. Situated adjacent to Mysuru Junction railway station, this outdoor museum pays tribute to Karnataka's historic rail development under the Mysore State Railway. Its crown jewel is the 1899 Royal Dining Saloon of the Maharaja of Mysore, complete with vintage mahogany woodwork, royal crests, and century-old narrow-gauge steam locomotives.",
    facts: [
      "Houses the opulent 1899 Maharani's Saloon carriage with a Victorian kitchen and original telephone system.",
      "Displays the Austin Railway Car, an unconventional 1925 vintage Austin motorcar retrofitted to run on steel train tracks.",
      "Features the classic E-class steam locomotive ES 506 and an interactive operating mini-train ride for visitors."
    ],
    visitingTips: [
      "Timings: 10:00 AM to 5:30 PM (Closed on Tuesdays).",
      "Best time: Late afternoon around 3:30 PM, especially delightful for families and vintage mechanical engineering enthusiasts."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Railway+Museum+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "The Mysuru Railway Museum was the second railway museum in India following which city's museum?",
        options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"],
        correctIndex: 0,
        explanation: "The National Rail Museum in New Delhi was established first; Mysuru's opened in 1979 as the second."
      },
      {
        question: "What rare luxury railway artifact belonging to the Wadiyars is preserved here?",
        options: ["1899 Royal Saloon Carriage", "Bullet train simulator", "First diesel motor coach", "Armored war wagon"],
        correctIndex: 0,
        explanation: "The 1899 Maharani Saloon carriage with Victorian fittings and royal dining quarters is displayed here."
      },
      {
        question: "What road vehicle retrofitted to operate on rail tracks is exhibited at the museum?",
        options: ["An Austin motorcar", "A Ford Model T", "A Rolls-Royce Phantom", "A vintage Morris Minor"],
        correctIndex: 0,
        explanation: "The Austin rail-car was converted by railway engineers to inspect remote track sections efficiently."
      }
    ]
  },
  {
    id: "lalitha-mahal-palace",
    name: "Lalitha Mahal Palace",
    lat: 12.2974, // VERIFY
    lng: 76.6924, // VERIFY
    shortTagline: "Italianate Renaissance Masterpiece Beneath the Hills",
    cardSummary: "Built in 1921 by architect E.W. Fritchley to host royal guests, this pure white palace pairs a St. Paul's-inspired central dome with sweeping Italian marble staircases.",
    description: "Commissioned in 1921 by Maharaja Krishnaraja Wadiyar IV, Lalitha Mahal was erected as an opulent guest palace for the Viceroy of India and esteemed royal visitors. Designed by Bombay architect E.W. Fritchley, its architecture is modeled after St. Paul's Cathedral in London, distinguished by a gleaming central dome and Italian marble colonnades. Situated on an elevated ridge near Chamundi Hills, this pure white palace now operates as an iconic heritage hotel.",
    facts: [
      "Designed with a monumental central cupola dome directly inspired by Sir Christopher Wren's St. Paul's Cathedral.",
      "Features a sweeping Belgian crystal-chandelier ballroom and a grand double-flight Italian marble staircase.",
      "Operates the historic vintage Otis wire-rope birdcage elevator, meticulously maintained and functioning since the 1920s."
    ],
    visitingTips: [
      "Timings: Open for dining guests and visitors; heritage tea service from 4:00 PM to 6:30 PM.",
      "Best time: Sunset tea on the terrace overlooking panoramic views of Chamundi Hills and the city basin."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Lalitha+Mahal+Palace+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "The central dome of Lalitha Mahal Palace was modeled after which famous European monument?",
        options: ["St. Paul's Cathedral (London)", "The Pantheon (Rome)", "St. Peter's Basilica (Vatican)", "The Louvre (Paris)"],
        correctIndex: 0,
        explanation: "Architect E.W. Fritchley drew direct architectural inspiration from St. Paul's Cathedral in London."
      },
      {
        question: "For what primary purpose was Lalitha Mahal Palace constructed in 1921?",
        options: ["To host the Viceroy of India and royal guests", "As a private royal hospital", "As an astronomical observatory", "To house the state royal treasury"],
        correctIndex: 0,
        explanation: "It was built exclusively as a state guest residence for the Viceroy of India and high-ranking dignitaries."
      },
      {
        question: "Which architect designed the Italianate Renaissance plans for Lalitha Mahal?",
        options: ["E.W. Fritchley", "Henry Irwin", "Franz Jansen", "Edwin Lutyens"],
        correctIndex: 0,
        explanation: "Bombay-based architect E.W. Fritchley designed the palace in the 1920s."
      }
    ]
  },
  {
    id: "chamundi-hills",
    name: "Chamundi Hills",
    lat: 12.2725, // VERIFY
    lng: 76.6708, // VERIFY
    shortTagline: "Sacred Peak and Spiritual Sentinel of Mysuru",
    cardSummary: "Crowned by the Sri Chamundeshwari Temple over a thousand meters up, Chamundi Hills leads climbers past 1,008 stone steps and the carved monolithic Nandi bull.",
    description: "Rising over a thousand meters above sea level, Chamundi Hills is crowned by the ancient Sri Chamundeshwari Temple. Dedicated to the warrior goddess Durga who slew the demon Mahishasura, this sacred summit gave the city its original name, Mahishooru. In 1659, Maharaja Dodda Devaraja Wadiyar commissioned 1,008 stone steps scaling the hillside. Halfway along this climb rests the legendary monolithic Nandi bull, carved from a single black granite boulder.",
    facts: [
      "The monolithic Nandi statue sits at the 700th step, measuring over 15 feet high and 24 feet long.",
      "The temple's seven-tier Rajagopuram tower was constructed by Maharaja Krishnaraja Wadiyar III in 1827.",
      "Features the colorful landmark statue of the demon Mahishasura brandishing a sword and cobra at the hill's entrance."
    ],
    visitingTips: [
      "Timings: Temple open 7:30 AM to 2:00 PM, 3:30 PM to 6:00 PM, and 7:30 PM to 9:00 PM.",
      "Best time: Early morning before 8:00 AM for stair climbing, or sunset at 6:00 PM to view the glittering city illumination below."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Chamundi+Hills+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "How many historic stone steps lead up Chamundi Hills from the base?",
        options: ["1,008 steps", "500 steps", "2,000 steps", "750 steps"],
        correctIndex: 0,
        explanation: "Dodda Devaraja Wadiyar commissioned exactly 1,008 stone steps in 1659."
      },
      {
        question: "What monolithic granite sculpture sits halfway up the steps of Chamundi Hills?",
        options: ["Monolithic Nandi Bull", "Gommateshwara Idol", "Garuda Pillar", "Mahavira Statue"],
        correctIndex: 0,
        explanation: "The 15-foot monolithic Nandi carved in 1659 greets climbers halfway up the hill."
      },
      {
        question: "Which mythical demon's defeat by Goddess Chamundeshwari gave Mysuru its historical name?",
        options: ["Mahishasura", "Bhasmasura", "Narakasura", "Bakasura"],
        correctIndex: 0,
        explanation: "Mysuru derives from Mahishooru ('Mahisha's town'), celebrating the demon Mahishasura's defeat."
      }
    ]
  },
  {
    id: "brindavan-gardens",
    name: "Brindavan Gardens",
    lat: 12.4216, // VERIFY
    lng: 76.5728, // VERIFY
    shortTagline: "Terraced Botanical Eden & Dancing Musical Fountains",
    cardSummary: "Opened in 1932 below Sir M. Visvesvaraya's KRS Dam, sixty terraced garden acres stretch along the Kaveri River with illuminated cascades and musical fountains.",
    description: "Conceived in 1927 and formally opened in 1932 by Sir Mirza Ismail, the visionary Dewan of Mysore, Brindavan Gardens adjoins the monumental Krishnaraja Sagara (KRS) Dam. Engineered across the sacred Kaveri River by legendary statesman Bharat Ratna Sir M. Visvesvaraya, the complex blends engineering with aesthetic marvel. Modeled on Kashmir's Mughal Shalimar Gardens, its sixty terraced acres feature cascading waterways, lush horticultural parterres, and illuminated musical dancing fountains synchronized to classical melodies.",
    facts: [
      "Spans 60 acres across three tiered terraces right beneath the 2-kilometer-wide KRS Dam.",
      "Pioneered India's first synchronized musical dancing fountain shows in the early 1970s.",
      "Has served as an iconic filming backdrop for hundreds of classic Indian cinema musical sequences."
    ],
    visitingTips: [
      "Timings: 6:30 AM to 9:00 PM; musical fountain show from 6:30 PM to 7:30 PM (till 8:30 PM on weekends).",
      "Best time: Arrive around 5:30 PM to experience the garden terraces in daylight, take a Kaveri boat ride, and stay for the night illumination."
    ],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Brindavan+Gardens+Mysuru",
    reviews: [
      // Shape: { author: string, rating: number, text: string }
    ],
    quiz: [
      {
        question: "Who was the chief engineer responsible for constructing the KRS Dam adjoining Brindavan Gardens?",
        options: ["Sir M. Visvesvaraya", "Sir Mirza Ismail", "Henry Irwin", "E.W. Fritchley"],
        correctIndex: 0,
        explanation: "Bharat Ratna Sir M. Visvesvaraya engineered the monumental Krishnaraja Sagara Dam across the Kaveri."
      },
      {
        question: "Brindavan Gardens was inspired by which famous historical garden design?",
        options: ["Shalimar Gardens in Kashmir", "Gardens of Versailles in France", "Kew Gardens in London", "Babur's Gardens in Kabul"],
        correctIndex: 0,
        explanation: "Dewan Sir Mirza Ismail designed the terraced cascades inspired by the Mughal Shalimar Gardens in Kashmir."
      },
      {
        question: "Across which sacred South Indian river is the KRS dam constructed?",
        options: ["Kaveri River", "Krishna River", "Tungabhadra River", "Godavari River"],
        correctIndex: 0,
        explanation: "The KRS Dam impounds the waters of the sacred Kaveri (Cauvery) River."
      }
    ]
  }
];

// Classic script support for file:// and HTTP
var trailData = places;
if (typeof window !== 'undefined') {
  window.places = places;
  window.trailData = places;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { places: places, trailData: places };
}
