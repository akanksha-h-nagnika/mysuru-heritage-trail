// Mysuru's Heritage Trail - Eateries Guide Data
// Classic script for direct file:// and HTTP compatibility

function buildMapsUrl(name) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' Mysuru');
}

var eateries = [
  {
    id: 'mysore-mylari',
    name: 'Mysore Mylari',
    category: 'Local Classics',
    knownFor: 'Benne dosa (Mylari dosa)',
    description: 'The famous home of the buttery Mylari dosa, a must-try breakfast in Mysuru.',
    image: 'images/eateries/mysore-mylari.jpg',
    mapsUrl: buildMapsUrl('Mysore Mylari')
  },
  {
    id: 'world-of-mysore-pak',
    name: 'World of Mysore Pak',
    category: 'Sweets',
    knownFor: 'Many varieties of Mysore Pak',
    description: 'A stylish sweet shop with a wide range of Mysore Pak varieties and a live glass-walled kitchen where you can watch the sweets being made.',
    image: 'images/eateries/world-of-mysore-pak.jpg',
    mapsUrl: buildMapsUrl('World of Mysore Pak')
  },
  {
    id: 'corner-house',
    name: 'Corner House',
    category: 'Desserts',
    knownFor: 'Ice creams and Death by Chocolate (DBC)',
    description: 'A popular ice cream parlour, best known for its Death by Chocolate sundae.',
    image: 'images/eateries/corner-house.jpg',
    mapsUrl: buildMapsUrl('Corner House')
  },
  {
    id: 'hotel-highpark',
    name: 'Hotel Highpark',
    category: 'Views',
    knownFor: 'A rotating dining platform with 360-degree views',
    // VERIFY
    description: "A rooftop restaurant with a slowly rotating dining platform that gives changing views of landmarks such as Mysore Palace, Chamundi Hills and St. Philomena's Church. Sunset is a popular time to visit.",
    image: 'images/eateries/hotel-highpark.jpg',
    mapsUrl: buildMapsUrl('Hotel Highpark')
  },
  {
    id: 'hill-special-momos',
    name: 'Hill Special Momos',
    category: 'Street Food',
    knownFor: 'Generous portions and fusion and tandoori momos',
    description: 'Known for big portions, a wide variety of fusion and tandoori momos and a trio of house sauces.',
    image: "images/eateries/hills-special-momo's.avif",
    mapsUrl: buildMapsUrl('Hill Special Momos')
  },
  {
    id: 'olive-garden',
    name: 'Olive Garden',
    category: 'Ambience',
    knownFor: 'Open-air garden dining',
    // VERIFY
    description: 'A garden restaurant with an open-air, leafy setting, popular for candlelight dinners.',
    image: 'images/eateries/olive-garden.jpeg',
    mapsUrl: buildMapsUrl('Olive Garden')
  },
  {
    id: 'hotel-mahesh-prasad',
    name: 'Hotel Mahesh Prasad',
    category: 'Local Classics',
    knownFor: 'South Indian comfort food',
    description: 'Authentic South Indian comfort food in a cosy, homely setting.',
    image: 'images/eateries/hotel-mahesh-prasad.jpg',
    mapsUrl: buildMapsUrl('Hotel Mahesh Prasad')
  },
  {
    id: 'gufha',
    name: 'Gufha',
    category: 'Themed Dining',
    knownFor: 'Cave-themed dining',
    description: 'A cave-themed restaurant with rocky interiors, dim lighting and staff in jungle-safari outfits. Serves Indian, Chinese and Continental dishes, with some cave-style private seating.',
    image: 'images/eateries/gufha.jpg',
    mapsUrl: buildMapsUrl('Gufha')
  },
  {
    id: 'bopys',
    name: "Bopy's",
    category: 'Restaurant & Pub',
    knownFor: 'An iconic Mysuru restaurant and pub',
    description: 'A very well-known, long-standing restaurant and pub in Mysuru.',
    image: 'images/eateries/bopys.jpeg',
    mapsUrl: buildMapsUrl("Bopy's")
  },
  {
    id: 'the-green-hotel',
    name: 'The Green Hotel',
    category: 'Heritage Dining',
    knownFor: 'A heritage palace turned eco-friendly hotel',
    description: 'A heritage palace turned eco-friendly hotel in the peaceful Jayalakshmipuram neighbourhood, which donates all its profits to charity. Combines royal history, sustainable practices and lush garden dining.',
    image: 'images/eateries/the-green-hotel.jpg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Green+Hotel+Mysuru'
  }
];

if (typeof window !== 'undefined') {
  window.eateries = eateries;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { eateries: eateries };
}
