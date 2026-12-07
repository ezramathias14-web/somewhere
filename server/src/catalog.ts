// The SOMEWHERE launch catalog.
//
// Every factual field (address, coordinates, opening hours, links) comes
// from the place's verified record in Meta's places graph, probed at build
// time for the Hidden Jakarta guide and preserved in
// client/src/research/places.json of that project. Fields the graph did
// not return are null — never filled in from memory. Descriptions are the
// publication's own editorial voice; no reviews, ratings, or statistics
// are published anywhere. Mood assignments, atmosphere tags, and
// collections below are SOMEWHERE's editorial layer on top of the same
// verified records.

export interface CatalogPlace {
  name: string;
  slug: string;
  description: string;
  editorialDescription: string;
  whyWeLoveIt: string;
  category: string;
  neighborhood: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  coverImage: string | null;
  gallery: string[];
  openingHours: string | null;
  websiteUrl: string | null;
  instagramUrl: string | null;
  featured: boolean;
  editorsPick: boolean;
  verified: boolean;
}

export interface CatalogCategory {
  name: string;
  slug: string;
  tagline: string;
}

export interface CatalogNeighborhood {
  name: string;
  slug: string;
  intro: string;
  heroPlaceSlug: string | null;
  primary: boolean;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  { name: "Coffee & Cafes", slug: "coffee-cafes", tagline: "Roasteries, kopitiams, and slow mornings" },
  { name: "Food & Dining", slug: "food-dining", tagline: "Independent kitchens with a sense of place" },
  { name: "Art & Culture", slug: "art-culture", tagline: "Galleries, museums, and rooms that make you think" },
  { name: "Hidden Spaces", slug: "hidden-spaces", tagline: "Courtyards, parks, and creative compounds" },
  { name: "Shopping", slug: "shopping", tagline: "Markets and bookshops worth the detour" },
  { name: "Architecture", slug: "architecture", tagline: "Buildings that carry the city's memory" },
];

export const CATALOG_NEIGHBORHOODS: CatalogNeighborhood[] = [
  {
    name: "Menteng",
    slug: "menteng",
    intro:
      "Jakarta's old garden suburb: broad, shaded streets laid out in the colonial era, grand houses behind hedges, and a calm that feels borrowed from another century. Menteng rewards slowness — a roastery on Jalan Surabaya, a fountain in Taman Suropati, and long lunches that nobody rushes.",
    heroPlaceSlug: "giyanti-coffee-roastery",
    primary: true,
  },
  {
    name: "Cikini",
    slug: "cikini",
    intro:
      "The city's arts quarter, anchored by Taman Ismail Marzuki and a strip of Jalan Cikini Raya where coffee has been roasted since the nineteenth century. Theatres, galleries, and old-school coffee houses sit within a few shaded blocks of each other.",
    heroPlaceSlug: "taman-ismail-marzuki",
    primary: true,
  },
  {
    name: "Blok M",
    slug: "blok-m",
    intro:
      "South Jakarta's eternal youth district. Around Melawai and the MRT station, old shopping arcades now share the streets with creative compounds, coffee bars, and live-music rooms — a neighbourhood that keeps reinventing itself without losing its swagger.",
    heroPlaceSlug: "m-bloc-space",
    primary: true,
  },
  {
    name: "Kemang",
    slug: "kemang",
    intro:
      "The creative south: galleries, design shops, and garden cafés strung along Kemang Raya and its leafy side streets. Come for an exhibition, stay for coffee under the trees, and leave with something made by hand.",
    heroPlaceSlug: "dialogue-artspace",
    primary: true,
  },
  {
    name: "Kota Tua",
    slug: "kota-tua",
    intro:
      "Old Batavia. Around Fatahillah Square, the Dutch colonial city still stands — the old city hall, the red-brick Toko Merah, grand cafés in centuries-old warehouses. Touristy at noon, quietly magnificent early in the morning.",
    heroPlaceSlug: "museum-fatahillah",
    primary: true,
  },
  {
    name: "Senopati",
    slug: "senopati",
    intro:
      "Jakarta's dining room. Senopati and Gunawarman are lined with the city's most polished restaurants and coffee bars, but the neighbourhood still keeps a residential calm between the lunch and dinner rushes.",
    heroPlaceSlug: "le-quartier",
    primary: true,
  },
  {
    name: "Glodok",
    slug: "glodok",
    intro:
      "Jakarta's Chinatown: temple incense, electronics arcades, and some of the oldest coffee in the city down Gang Gloria. Glodok is dense, loud, and delicious — a working neighbourhood that has fed Jakarta for generations.",
    heroPlaceSlug: "pantjoran-tea-house",
    primary: true,
  },
  {
    name: "Kebayoran Baru",
    slug: "kebayoran-baru",
    intro:
      "A planned garden city of wide avenues south of the centre, home to Pasar Santa — the modern market whose upper floors became a small universe of indie bookshops, record stalls, and coffee counters.",
    heroPlaceSlug: "pasar-santa",
    primary: false,
  },
  {
    name: "Gambir",
    slug: "gambir",
    intro:
      "The civic heart of the capital, around Medan Merdeka: ministries, the main station, and the National Gallery in a row of grand old school buildings — the city's memory, kept in public rooms.",
    heroPlaceSlug: "galeri-nasional",
    primary: false,
  },
  {
    name: "Kebon Jeruk",
    slug: "kebon-jeruk",
    intro:
      "West Jakarta's business corridor along Jalan Panjang — an unlikely home for the country's leading contemporary art museum, which alone makes the trip west worthwhile.",
    heroPlaceSlug: "museum-macan",
    primary: false,
  },
];

export const CATALOG_PLACES: CatalogPlace[] = [
  {
    name: "Giyanti Coffee Roastery",
    slug: "giyanti-coffee-roastery",
    description:
      "A small specialty roastery on Jalan Surabaya in Menteng, pouring Indonesian single-origin arabica in a narrow, plant-filled house a short walk from the antique shops.",
    editorialDescription:
      "Jalan Surabaya is better known for its antique dealers, but halfway down the street a small house pours some of the most considered coffee in the city. Giyanti roasts Indonesian single-origin arabica — beans from Bali, Papua, and Toraja among them — and serves it in a narrow, multi-level room of white brick, patterned tiles, and hanging greenery. It feels less like a café and more like being let in on something.",
    whyWeLoveIt:
      "The room is tiny, the roasting is serious, and the whole place runs at Menteng pace. Order whatever single origin is on, then wander the antique shops outside with the cup still warm.",
    category: "Coffee & Cafes",
    neighborhood: "Menteng",
    address: "Jl. Surabaya No.20, Jakarta Pusat 10310",
    latitude: -6.19883606,
    longitude: 106.83958225,
    coverImage: "giyanti-coffee-roastery-cover",
    gallery: ["giyanti-coffee-roastery-2", "giyanti-coffee-roastery-3"],
    openingHours: "Tue – Thu · 08:30 – 19:00\nFri – Sun · 08:30 – 20:00\nMon · Closed",
    websiteUrl: "http://www.giyanticoffeeroastery.com/",
    instagramUrl: "https://www.instagram.com/giyanticoffee",
    featured: true,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Taman Suropati",
    slug: "taman-suropati",
    description:
      "A leafy square in the middle of Menteng with a central fountain, mature trees, and weekend musicians — the neighbourhood's front garden.",
    editorialDescription:
      "Every great neighbourhood has a room outdoors, and Menteng's is Taman Suropati. A fountain anchors the square; around it, under some of the oldest shade trees in the city, you'll find guitarists, painters, pigeon keepers, and half of Menteng out for a slow morning walk. It is not grand. That is exactly the point.",
    whyWeLoveIt:
      "Come early on a Sunday, when the light comes through the trees and the city hasn't started performing yet. It's the calmest hectare in Central Jakarta.",
    category: "Hidden Spaces",
    neighborhood: "Menteng",
    address: "Jl. Taman Suropati No.5, Jakarta Pusat 10310",
    latitude: -6.19951452,
    longitude: 106.83263498,
    coverImage: "taman-suropati-cover",
    gallery: ["taman-suropati-2", "taman-suropati-3"],
    openingHours: "Daily · 06:30 – 17:00",
    websiteUrl: "https://suropatipark.com/",
    instagramUrl: null,
    featured: false,
    editorsPick: true,
    verified: true,
  },
  {
    name: "Bakoel Koffie",
    slug: "bakoel-koffie",
    description:
      "A heritage coffee house on Jalan Cikini Raya whose roasting story reaches back to 1878, served in a high-ceilinged colonial-era room.",
    editorialDescription:
      "Bakoel Koffie trades on a remarkable claim, painted right on the building: coffee, roasted here since 1878. The Cikini room keeps the faith — long wooden counters, marble-topped tables, high ceilings, and the unhurried ritual of an old Batavia coffee house. In a city that rebuilds itself every decade, a café that measures its life in centuries is a small miracle.",
    whyWeLoveIt:
      "It's a working piece of Jakarta history that still makes a good cup. Sit by the window on Cikini Raya and watch the arts district drift past.",
    category: "Coffee & Cafes",
    neighborhood: "Cikini",
    address: "Jl. Cikini Raya No.25, Jakarta Pusat 10330",
    latitude: -6.18790505,
    longitude: 106.83688463,
    coverImage: "bakoel-koffie-cover",
    gallery: ["bakoel-koffie-2", "bakoel-koffie-3"],
    openingHours: "Mon · 09:00 – 00:00\nTue – Sun · 08:00 – 00:00",
    websiteUrl: "http://bakoelkoffie.com/",
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Taman Ismail Marzuki",
    slug: "taman-ismail-marzuki",
    description:
      "Jakarta's arts centre on Jalan Cikini Raya — theatres, galleries, a planetarium, and a public library gathered in one revitalised complex.",
    editorialDescription:
      "TIM is where Jakarta goes to take art seriously. The Cikini complex gathers theatres, exhibition galleries, the Jakarta Planetarium, and a much-loved public library into one walkable compound, rebuilt in recent years into bright, modernist halls. On any given week there is a play, a film screening, an exhibition, or a book launch — usually several at once.",
    whyWeLoveIt:
      "It's the rare megaproject that still feels like a public living room. Check the week's programme, or just come for the planetarium dome and the library's reading rooms.",
    category: "Art & Culture",
    neighborhood: "Cikini",
    address: "Jl. Cikini Raya No.8, Jakarta Pusat 10330",
    latitude: -6.19030132,
    longitude: 106.83874848,
    coverImage: "taman-ismail-marzuki-cover",
    gallery: ["taman-ismail-marzuki-2", "taman-ismail-marzuki-3"],
    openingHours: "Daily · 08:00 – 23:00",
    websiteUrl: null,
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "M Bloc Space",
    slug: "m-bloc-space",
    description:
      "A creative compound in the former Peruri printing complex in Melawai — live music, a record store, cafés, and local brands under one long roof.",
    editorialDescription:
      "M Bloc took a row of former state printing-office buildings in Melawai and turned them into South Jakarta's creative front porch: a live house, a record store, coffee bars, restaurants, and pop-up markets for local brands, all opening onto a shared courtyard. Five minutes from Blok M MRT, open to the sky, and busy in the best way.",
    whyWeLoveIt:
      "It's proof that Jakarta's best new spaces are often its old buildings, reused with imagination. Go for a gig, stay for the record store.",
    category: "Hidden Spaces",
    neighborhood: "Blok M",
    address: "Jl. Panglima Polim No.37, Jakarta Selatan 12160",
    latitude: -6.24146111,
    longitude: 106.79866372,
    coverImage: "m-bloc-space-cover",
    gallery: ["m-bloc-space-2", "m-bloc-space-3"],
    openingHours: "Mon – Thu · 07:00 – 23:00\nFri – Sun · 07:00 – 00:00",
    websiteUrl: null,
    instagramUrl: "https://www.instagram.com/mblocspace",
    featured: true,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Filosofi Kopi Melawai",
    slug: "filosofi-kopi-melawai",
    description:
      "The Melawai original of the Filosofi Kopi name — a brick-walled coffee house in Blok M Square with a loyal, late-night crowd.",
    editorialDescription:
      "Before it was a byword for Indonesian coffee culture, Filosofi Kopi was this room in Blok M Square: exposed brick, a big hand-painted wall, counter seating, and a crowd that treats it like a clubhouse. The Melawai shop still feels like the source of the story — unpolished, social, and open late.",
    whyWeLoveIt:
      "Blok M energy in a cup. It's the coffee stop that turns into an evening, surrounded by the neighbourhood's Japanese eateries and old arcades.",
    category: "Coffee & Cafes",
    neighborhood: "Blok M",
    address: "Blok M Square, Jl. Melawai 6 No.1, Jakarta Selatan 12160",
    latitude: -6.24450612,
    longitude: 106.79968552,
    coverImage: "filosofi-kopi-melawai-cover",
    gallery: ["filosofi-kopi-melawai-2", "filosofi-kopi-melawai-g"],
    openingHours: "Mon – Thu, Sun · 07:00 – 00:00\nFri – Sat · 07:00 – 01:00",
    websiteUrl: "http://www.filosofikopi.id/",
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Pasar Santa",
    slug: "pasar-santa",
    description:
      "A working modern market in Kebayoran Baru whose upper floors turned into a beloved maze of indie food stalls, bookshops, and record stores.",
    editorialDescription:
      "Pasar Santa is two places at once: downstairs, a proper working market of produce and provisions; upstairs, the floor that launched a thousand weekend plans — small food stalls, vintage clothing, records, and one of the city's favourite bookshops. It is scruffy, inventive, and entirely itself. Individual stalls keep their own hours, so treat the times here as the market's, and wander.",
    whyWeLoveIt:
      "No mall in Jakarta has this much personality per square metre. Go hungry, browse slowly, and don't skip the upper floor.",
    category: "Shopping",
    neighborhood: "Kebayoran Baru",
    address: "Santa Modern Market, Jl. Cipaku I No.233, Jakarta Selatan 12170",
    latitude: -6.2401301,
    longitude: 106.81207355,
    coverImage: "pasar-santa-cover",
    gallery: ["pasar-santa-2", "pasar-santa-3"],
    openingHours: "Tue · 05:00 – 09:00\nWed · 08:00 – 15:00\nThu · 08:00 – 20:00\nFri · 06:00 – 14:00\nSun · 06:00 – 15:00",
    websiteUrl: null,
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "POST Bookshop",
    slug: "post-bookshop",
    description:
      "An independent bookshop and small publisher on the upper floor of Pasar Santa, stocking alternative Indonesian and English titles, zines, and journals.",
    editorialDescription:
      "Up a market staircase, past the food stalls, is a bookshop the size of a living room with the curation of a much larger mind. POST stocks alternative reads from Indonesian and international independent publishers — books, zines, and journals you will not find in the mall chains — and publishes its own titles besides. The books aren't wrapped in plastic; you're meant to browse.",
    whyWeLoveIt:
      "The best argument in Jakarta for the small bookshop. Ask what's new from local publishers, and leave with something you didn't know existed.",
    category: "Shopping",
    neighborhood: "Kebayoran Baru",
    address: "Santa Modern Market, Jl. Cisanggiri II No.6, upper floor, Jakarta Selatan 12170",
    latitude: -6.24001101,
    longitude: 106.81210538,
    coverImage: "post-bookshop-cover",
    gallery: ["post-bookshop-2", "post-bookshop-3"],
    openingHours: "Mon – Fri · 14:00 – 19:00\nSat – Sun · 12:00 – 19:00",
    websiteUrl: null,
    instagramUrl: "https://www.instagram.com/post_santa",
    featured: false,
    editorsPick: true,
    verified: true,
  },
  {
    name: "Dia.Lo.Gue",
    slug: "dialogue-artspace",
    description:
      "A Kemang art space, design shop, and café in one light-filled building — exhibitions, talks, and small gigs alongside coffee and design objects.",
    editorialDescription:
      "Dia.Lo.Gue has been Kemang's creative living room for years: a gallery, a shop of design objects and artist merchandise, and a café, arranged around light and conversation. The programme moves between exhibitions, creative-industry talks, and intimate music shows — the kind of place where an afternoon coffee quietly becomes an education.",
    whyWeLoveIt:
      "Art without the hushed voice. You can see an exhibition, argue about it over coffee, and take a piece of it home from the shop.",
    category: "Art & Culture",
    neighborhood: "Kemang",
    address: "Jl. Kemang Selatan No.99A, Jakarta Selatan 12730",
    latitude: -6.27302213,
    longitude: 106.81632955,
    coverImage: "dialogue-artspace-cover",
    gallery: ["dialogue-artspace-2", "dialogue-artspace-g"],
    openingHours: "Mon – Fri · 11:00 – 20:00\nSat – Sun · 08:00 – 20:00",
    websiteUrl: "http://www.dialogue-artspace.com/",
    instagramUrl: "https://www.instagram.com/dialogue_arts",
    featured: false,
    editorsPick: true,
    verified: true,
  },
  {
    name: "Museum di Tengah Kebun",
    slug: "museum-di-tengah-kebun",
    description:
      "A private museum hidden in a Kemang garden — antiquities from many civilisations in a collector's house, open on weekends by reservation.",
    editorialDescription:
      "The name is literal: a museum in the middle of a garden. Behind a gate on Jalan Kemang Timur, a private collection of antiquities — gathered across many civilisations and centuries — fills a house and spills into the greenery around it. Visits run as small guided tours on weekend mornings, and booking ahead is essential; the museum keeps its own reservation link.",
    whyWeLoveIt:
      "It's the most surprising room in Kemang: part museum, part garden, part one man's lifetime of curiosity. The guided format keeps it intimate.",
    category: "Art & Culture",
    neighborhood: "Kemang",
    address: "Jl. Kemang Timur No.66, Jakarta Selatan 12730",
    latitude: -6.26753915,
    longitude: 106.82409221,
    coverImage: "museum-di-tengah-kebun-cover",
    gallery: ["museum-di-tengah-kebun-2", "museum-di-tengah-kebun-g"],
    openingHours: "Sat – Sun · 09:30 – 14:30\nGuided visits, by reservation",
    websiteUrl: "http://bit.ly/ReservasiMuseumdiTengahKebun",
    instagramUrl: "https://www.instagram.com/museumditengahkebun",
    featured: true,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Cafe Batavia",
    slug: "cafe-batavia",
    description:
      "A grand café in a centuries-old building facing Fatahillah Square — high ceilings, shuttered windows, and old Batavia on the walls.",
    editorialDescription:
      "From a table at Cafe Batavia, the whole of old Batavia is framed in the windows: Fatahillah Square, the old city hall, and the slow theatre of Kota Tua. Inside, the room keeps the colonial-era register — dark wood, ceiling fans, walls of framed photographs — and a menu that runs from Indonesian classics to European café standards. It is the square's grandstand seat.",
    whyWeLoveIt:
      "Come for an early dinner when the square turns gold, and take the window table. Few dining rooms in Jakarta come with this view of the city's past.",
    category: "Food & Dining",
    neighborhood: "Kota Tua",
    address: "Jl. Kali Besar Timur 4 No.14, Jakarta Barat 11110",
    latitude: -6.13442253,
    longitude: 106.81274206,
    coverImage: "cafe-batavia-cover",
    gallery: ["cafe-batavia-2", "cafe-batavia-3"],
    openingHours: "Mon – Thu · 09:00 – 00:00\nFri · 09:00 – 01:00\nSat · 07:00 – 01:00\nSun · 07:00 – 00:00",
    websiteUrl: "http://www.cafebatavia.com/",
    instagramUrl: null,
    featured: true,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Museum Fatahillah",
    slug: "museum-fatahillah",
    description:
      "The old city hall of Batavia, standing over Fatahillah Square since the Dutch era — now the Jakarta History Museum.",
    editorialDescription:
      "This is the building Jakarta began with: the stadhuis of Batavia, the seat of Dutch power in the Indies, now the Jakarta History Museum. Its white facade and bell tower still command Fatahillah Square exactly as they were meant to. Inside, the collection traces the city from port town to capital; outside, the square is the old town's stage.",
    whyWeLoveIt:
      "Stand in the square at opening time, before the crowds, and the building does the talking. It's the anchor of every Kota Tua walk.",
    category: "Architecture",
    neighborhood: "Kota Tua",
    address: "Taman Fatahillah No.1, Jakarta Barat 11110",
    latitude: -6.13606737,
    longitude: 106.81367744,
    coverImage: "museum-fatahillah-cover",
    gallery: ["museum-fatahillah-2", "museum-fatahillah-3"],
    openingHours: "Mon, Tue, Fri · 09:00 – 16:00\nWed, Thu, Sat, Sun · 08:00 – 17:00",
    websiteUrl: null,
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Toko Merah",
    slug: "toko-merah",
    description:
      "The 'Red Shop' on Kali Besar — a red-brick Dutch colonial landmark built in 1730, among the oldest buildings in Jakarta.",
    editorialDescription:
      "On the west bank of the Kali Besar canal stands a building that has watched Jakarta for nearly three centuries. Toko Merah — the Red Shop, named for its red brick and tile — was built in 1730 and has been a residence, an academy, and a store in its long life. Today it anchors the canal-side row of colonial survivors in Kota Tua, and its brickwork glows in the late afternoon.",
    whyWeLoveIt:
      "It's the old town in one facade: Dutch brick, Chinese-era commerce, and a canal out front. Walk Kali Besar at golden hour and end here.",
    category: "Architecture",
    neighborhood: "Kota Tua",
    address: "Jl. Kali Besar Barat No.11, Jakarta Barat 11230",
    latitude: -6.13592908,
    longitude: 106.81130638,
    coverImage: "toko-merah-cover",
    gallery: ["toko-merah-2", "toko-merah-g"],
    openingHours: "Mon – Fri · 10:00 – 22:00\nSat – Sun · 07:00 – 22:00",
    websiteUrl: null,
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Kopi Es Tak Kie",
    slug: "kopi-es-tak-kie",
    description:
      "A legendary Glodok kopitiam in Gang Gloria, pouring its namesake iced coffee since 1927 to a loyal morning crowd.",
    editorialDescription:
      "Down Gang Gloria, an alley in the heart of Glodok, Kopi Es Tak Kie has been serving iced coffee since 1927 — and the morning crowd still packs its simple tables. This is the classic kopitiam ritual: strong coffee over ice, a plate of something savoury, and the theatre of Chinatown waking up around you. It closes after lunch; legends keep their own hours.",
    whyWeLoveIt:
      "Nearly a century in, the kopi es is still the order. Arrive before noon, take whatever seat is free, and don't overthink it.",
    category: "Coffee & Cafes",
    neighborhood: "Glodok",
    address: "Gang Gloria, Jl. Pintu Besar Selatan III No.4–6, Jakarta Barat 11110",
    latitude: -6.14124756,
    longitude: 106.81369981,
    coverImage: "kopi-es-tak-kie-cover",
    gallery: ["kopi-es-tak-kie-2", "kopi-es-tak-kie-3"],
    openingHours: "Daily · 07:00 – 13:30",
    websiteUrl: null,
    instagramUrl: null,
    featured: true,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Pantjoran Tea House",
    slug: "pantjoran-tea-house",
    description:
      "A traditional Chinese tea house on Jalan Pancoran in Glodok — gong fu cha, homemade dim sum, and a tiled roof over the corner.",
    editorialDescription:
      "The corner building with the tiled roof and the tea-house sign is Glodok's front parlour. Pantjoran Tea House serves Chinese cuisine and homemade dim sum, but the signature ritual is gong fu cha — tea brewed small, strong, and attentively at the table. In the middle of Chinatown's beautiful chaos, it is an hour of ceremony.",
    whyWeLoveIt:
      "Order the tea service and a basket of dim sum, and watch Pancoran's traffic become somebody else's problem.",
    category: "Food & Dining",
    neighborhood: "Glodok",
    address: "Jl. Pancoran No.4–6, Glodok, Jakarta Barat 11120",
    latitude: -6.14229658,
    longitude: 106.81466219,
    coverImage: "pantjoran-tea-house-cover",
    gallery: ["pantjoran-tea-house-2", "pantjoran-tea-house-3"],
    openingHours: "Mon – Fri · 10:00 – 20:00\nSat – Sun · 09:00 – 20:00",
    websiteUrl: "https://pantjoranteahouse.com/",
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Le Quartier",
    slug: "le-quartier",
    description:
      "A French brasserie on Jalan Gunawarman in Senopati — casual fine dining from breakfast through late dinner, under chandeliers.",
    editorialDescription:
      "Le Quartier brought the Parisian brasserie to Gunawarman and made it feel inevitable: a long bar, chandeliers, red banquettes, and a menu that runs from morning croissants to late-night French classics. It is Senopati at its most polished, but the room stays warm — the kind of place that handles a business lunch and a birthday with equal ease.",
    whyWeLoveIt:
      "The neighbourhood's grand café. Breakfast here is one of Jakarta's quiet luxuries; dinner is a small occasion.",
    category: "Food & Dining",
    neighborhood: "Senopati",
    address: "Jl. Gunawarman No.34, Jakarta Selatan 12110",
    latitude: -6.23757431,
    longitude: 106.80725766,
    coverImage: "le-quartier-cover",
    gallery: ["le-quartier-2", "le-quartier-3"],
    openingHours: "Daily · 07:00 – 23:00",
    websiteUrl: "http://www.lequartier.co.id/",
    instagramUrl: "https://www.instagram.com/lequartierjkt",
    featured: false,
    editorsPick: true,
    verified: true,
  },
  {
    name: "Anomali Coffee Senopati",
    slug: "anomali-coffee-senopati",
    description:
      "The Senopati house of the Indonesian coffee pioneer — brick arches, a serious espresso bar, and beans from across the archipelago.",
    editorialDescription:
      "Anomali built its name on Indonesian beans when most of the city still imported its coffee identity. The Senopati shop wraps that mission in exposed brick and arched alcoves — a big, comfortable room where the menu reads like a tour of the archipelago's coffee regions. It's the neighbourhood's reliable first meeting of the day.",
    whyWeLoveIt:
      "A pioneer that kept its standards. Order a single origin from somewhere in Indonesia you've never been, and start planning the trip.",
    category: "Coffee & Cafes",
    neighborhood: "Senopati",
    address: "Jl. Senopati No.19, Jakarta Selatan 12190",
    latitude: -6.23060407,
    longitude: 106.80807318,
    coverImage: "anomali-coffee-senopati-cover",
    gallery: ["anomali-coffee-senopati-2", "anomali-coffee-senopati-3"],
    openingHours: "Daily · 07:00 – 23:00",
    websiteUrl: "http://store.anomalicoffee.com/",
    instagramUrl: null,
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "National Gallery of Indonesia",
    slug: "galeri-nasional",
    description:
      "The national collection of Indonesian art, shown in grand heritage buildings on Medan Merdeka Timur — free exhibitions year-round.",
    editorialDescription:
      "Across from Gambir station, a row of stately colonial-era school buildings holds the nation's art collection. The Galeri Nasional rotates exhibitions from its permanent holdings — the long arc of Indonesian painting and sculpture — alongside contemporary shows, and entry to most exhibitions is free. It is one of the great underused rooms of the capital.",
    whyWeLoveIt:
      "World-class context for everything else in this guide, at no ticket price. Pair it with a walk around Medan Merdeka in the late afternoon.",
    category: "Art & Culture",
    neighborhood: "Gambir",
    address: "Jl. Medan Merdeka Timur No.14, Jakarta Pusat 10110",
    latitude: -6.17837937,
    longitude: 106.83197693,
    coverImage: "galeri-nasional-cover",
    gallery: ["galeri-nasional-2"],
    openingHours: "Tue – Thu · 10:00 – 18:00\nFri – Sun · 10:00 – 20:00\nMon · Closed",
    websiteUrl: null,
    instagramUrl: "https://www.instagram.com/galerinasional?igsh=YTRudGl0M2ZvZ2Qy",
    featured: false,
    editorsPick: false,
    verified: true,
  },
  {
    name: "Museum MACAN",
    slug: "museum-macan",
    description:
      "The Museum of Modern and Contemporary Art in Nusantara — Indonesia's first museum of its kind, in Kebon Jeruk's AKR Tower.",
    editorialDescription:
      "MACAN changed what a museum could be in Indonesia: the country's first institution dedicated to modern and contemporary art, mounting exhibitions that move between Indonesian masters and the global names they converse with. The galleries are bright, the shows are ambitious, and the trip out to Kebon Jeruk has become a pilgrimage for anyone who cares about art here.",
    whyWeLoveIt:
      "Blockbuster ambition with a local heartbeat. Whatever is on, the permanent-collection rooms alone justify the journey west.",
    category: "Art & Culture",
    neighborhood: "Kebon Jeruk",
    address: "AKR Tower, Jl. Panjang No.5, Jakarta Barat 11530",
    latitude: -6.19095455,
    longitude: 106.76787097,
    coverImage: "museum-macan-cover",
    gallery: ["museum-macan-3"],
    openingHours: "Tue – Sun · 10:00 – 18:00\nMon · Closed",
    websiteUrl: "https://www.museummacan.org/",
    instagramUrl: "https://www.instagram.com/museummacan",
    featured: false,
    editorsPick: false,
    verified: true,
  },
];

// ---------------------------------------------------------------------------
// SOMEWHERE editorial layer: moods, per-place discovery attributes,
// collections, stories, and neighborhood atmosphere notes.
// ---------------------------------------------------------------------------

export interface CatalogMood {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  coverImage: string;
  attributes: string[];
  activities: string[];
}

export const CATALOG_MOODS: CatalogMood[] = [
  {
    slug: "slow-morning",
    name: "Slow Mornings",
    tagline: "Coffee, light, and nowhere to be yet.",
    description:
      "For the hours before the city asks anything of you. Roasteries that open early, kopitiams that have poured the same cup for a century, rooms where the first coffee is allowed to take its time.",
    coverImage: "giyanti-coffee-roastery-cover",
    attributes: ["Early opening", "Unhurried pace", "Good coffee", "Morning light"],
    activities: ["First coffee of the day", "Reading the paper", "A slow breakfast", "Watching a neighbourhood wake up"],
  },
  {
    slug: "quiet-escape",
    name: "Quiet Corners",
    tagline: "Lower the volume of the city.",
    description:
      "The corners where Jakarta turns itself down: a garden museum behind a gate, a fountain square under old trees, a bookshop the size of a living room. Low crowds, soft light, room to breathe.",
    coverImage: "taman-suropati-cover",
    attributes: ["Quiet atmosphere", "Low crowd density", "Nature or peaceful interiors", "Space to sit and stay"],
    activities: ["Reading", "Thinking", "Gentle wandering", "Sitting with a drink and no agenda"],
  },
  {
    slug: "solo-time",
    name: "Somewhere to Think",
    tagline: "Room to hear yourself think.",
    description:
      "Places that give a thought room to finish — counter seats, reading rooms, galleries, and cafés where nobody minds a table for one with a book on it and an idea half-formed.",
    coverImage: "post-bookshop-cover",
    attributes: ["Comfortable alone", "Counter or corner seating", "No rush to leave", "Books and art nearby"],
    activities: ["Reading", "Journaling", "A solo exhibition visit", "Coffee and people-watching"],
  },
  {
    slug: "creative-energy",
    name: "Creative Energy",
    tagline: "Rooms that make you want to make something.",
    description:
      "Galleries, art spaces, design shops, and creative compounds — places where other people's work rearranges your own ideas. Bring a notebook; leave with a project.",
    coverImage: "dialogue-artspace-cover",
    attributes: ["Art and design", "Inspiring architecture", "Creative communities", "Shops with ideas in them"],
    activities: ["Seeing an exhibition", "Sketching or writing", "Browsing design objects", "Talking to makers"],
  },
  {
    slug: "weekend-reset",
    name: "A Little Escape",
    tagline: "Undo the week, gently.",
    description:
      "A few hours out of the ordinary, without leaving the city: markets to wander, gardens to sit in, museums to get lost in — a slower gear, whenever the week has earned one.",
    coverImage: "pasar-santa-cover",
    attributes: ["Unhurried", "Variety in one trip", "Daylight places", "Easy to combine with a walk"],
    activities: ["Market wandering", "A museum morning", "A long brunch", "Finding something you didn't plan to buy"],
  },
  {
    slug: "social-hours",
    name: "After Hours",
    tagline: "Bring people. Stay longer than planned.",
    description:
      "Courtyards, live-music rooms, market floors, and big welcoming cafés after dark — the places where a plan for one drink becomes the whole evening, in the best way.",
    coverImage: "m-bloc-space-cover",
    attributes: ["Lively atmosphere", "Group-friendly seating", "Food and drink variety", "Things happening"],
    activities: ["Meeting friends", "Live music", "Group dinners", "Browsing together"],
  },
];

export interface PlaceExtras {
  priceLevel: number | null;
  indoorOutdoor: "indoor" | "outdoor" | "both";
  quietness: number; // 1 lively, 2 calm, 3 very quiet
  atmosphereTags: string[];
  bestFor: string[];
  moods: string[];
}

// Editorial discovery attributes per place. Price levels come from the
// places-graph record; everything else is the publication's editorial
// judgement, derived from each place's verified description.
export const PLACE_EXTRAS: Record<string, PlaceExtras> = {
  "giyanti-coffee-roastery": {
    priceLevel: 2, indoorOutdoor: "both", quietness: 3,
    atmosphereTags: ["Leafy", "Intimate", "Plant-filled", "Unhurried"],
    bestFor: ["Slow mornings", "Reading", "Working quietly", "A first coffee meeting"],
    moods: ["slow-morning", "quiet-escape", "solo-time"],
  },
  "taman-suropati": {
    priceLevel: null, indoorOutdoor: "outdoor", quietness: 3,
    atmosphereTags: ["Shaded", "Open green", "Fountain square", "Local life"],
    bestFor: ["Morning walks", "Sitting with coffee", "Weekend musicians", "Clearing your head"],
    moods: ["quiet-escape", "weekend-reset", "solo-time"],
  },
  "bakoel-koffie": {
    priceLevel: 2, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Heritage", "High ceilings", "Old Batavia", "Unhurried"],
    bestFor: ["Heritage coffee", "Long conversations", "Working over coffee", "A pause in Cikini"],
    moods: ["slow-morning", "solo-time", "weekend-reset"],
  },
  "taman-ismail-marzuki": {
    priceLevel: null, indoorOutdoor: "both", quietness: 2,
    atmosphereTags: ["Cultural", "Spacious", "Modernist halls", "Programme-driven"],
    bestFor: ["Theatre and exhibitions", "The planetarium", "Library reading rooms", "An arts afternoon"],
    moods: ["creative-energy", "solo-time", "social-hours"],
  },
  "m-bloc-space": {
    priceLevel: 2, indoorOutdoor: "both", quietness: 1,
    atmosphereTags: ["Creative compound", "Courtyard", "Live music", "Reused heritage buildings"],
    bestFor: ["Gigs and events", "Record shopping", "Meeting friends", "Pop-up markets"],
    moods: ["social-hours", "creative-energy", "weekend-reset"],
  },
  "filosofi-kopi-melawai": {
    priceLevel: 2, indoorOutdoor: "indoor", quietness: 1,
    atmosphereTags: ["Brick-walled", "Social", "Late-night", "Clubhouse feel"],
    bestFor: ["Coffee with friends", "Late evenings", "Blok M wandering", "Casual meetups"],
    moods: ["social-hours", "slow-morning", "creative-energy"],
  },
  "pasar-santa": {
    priceLevel: 1, indoorOutdoor: "indoor", quietness: 1,
    atmosphereTags: ["Market maze", "Indie stalls", "Scruffy and inventive", "Two places at once"],
    bestFor: ["Weekend browsing", "Street food", "Vintage and records", "Going hungry on purpose"],
    moods: ["weekend-reset", "social-hours", "creative-energy"],
  },
  "post-bookshop": {
    priceLevel: 1, indoorOutdoor: "indoor", quietness: 3,
    atmosphereTags: ["Tiny", "Curated", "Zines and journals", "Browsing encouraged"],
    bestFor: ["Finding independent books", "Quiet browsing", "Gifts for readers", "Solo time"],
    moods: ["quiet-escape", "solo-time", "slow-morning"],
  },
  "dialogue-artspace": {
    priceLevel: null, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Light-filled", "Gallery and café", "Design objects", "Conversational"],
    bestFor: ["Exhibitions", "Coffee after art", "Creative talks", "Design shopping"],
    moods: ["creative-energy", "solo-time", "social-hours"],
  },
  "museum-di-tengah-kebun": {
    priceLevel: 1, indoorOutdoor: "both", quietness: 3,
    atmosphereTags: ["Garden setting", "Antiquities", "Guided and intimate", "Hidden behind a gate"],
    bestFor: ["A surprising morning", "Guided tours", "Garden wandering", "History lovers"],
    moods: ["quiet-escape", "weekend-reset", "solo-time"],
  },
  "cafe-batavia": {
    priceLevel: null, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Grand café", "Colonial-era room", "Square views", "Golden hour"],
    bestFor: ["Dinner with a view", "Dates", "Watching Fatahillah Square", "A slow evening"],
    moods: ["social-hours"],
  },
  "museum-fatahillah": {
    priceLevel: 1, indoorOutdoor: "both", quietness: 2,
    atmosphereTags: ["Historic", "Landmark", "Open square", "Old Batavia"],
    bestFor: ["City history", "Morning walks", "Photography", "Anchoring a Kota Tua day"],
    moods: ["weekend-reset", "creative-energy"],
  },
  "toko-merah": {
    priceLevel: null, indoorOutdoor: "both", quietness: 2,
    atmosphereTags: ["Red brick, 1730", "Canal-side", "Colonial landmark", "Golden-hour glow"],
    bestFor: ["Architecture walks", "Photography", "Kali Besar at dusk", "History in one facade"],
    moods: ["creative-energy", "weekend-reset"],
  },
  "kopi-es-tak-kie": {
    priceLevel: null, indoorOutdoor: "indoor", quietness: 1,
    atmosphereTags: ["Kopitiam since 1927", "Alley setting", "Morning crowd", "No-frills ritual"],
    bestFor: ["Iced coffee", "A Glodok morning", "Quick legendary stops", "Breakfast theatre"],
    moods: ["slow-morning", "social-hours"],
  },
  "pantjoran-tea-house": {
    priceLevel: 2, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Tea ceremony", "Tiled roof corner", "Dim sum", "Calm inside Chinatown"],
    bestFor: ["Gong fu cha", "Dim sum lunches", "A pause in Glodok", "Tea with someone"],
    moods: ["slow-morning", "quiet-escape", "solo-time"],
  },
  "le-quartier": {
    priceLevel: 3, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["French brasserie", "Chandeliers", "Polished but warm", "All-day dining"],
    bestFor: ["Breakfast luxury", "Dates", "Business lunches", "Small occasions"],
    moods: ["social-hours", "slow-morning"],
  },
  "anomali-coffee-senopati": {
    priceLevel: null, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Brick arches", "Indonesian beans", "Big comfortable room", "Reliable"],
    bestFor: ["First meetings", "Single-origin coffee", "Working sessions", "Starting a Senopati day"],
    moods: ["slow-morning", "creative-energy", "social-hours"],
  },
  "galeri-nasional": {
    priceLevel: null, indoorOutdoor: "indoor", quietness: 3,
    atmosphereTags: ["National collection", "Heritage buildings", "Free exhibitions", "Underused and grand"],
    bestFor: ["Indonesian art", "Quiet afternoons", "Context for the city", "Solo visits"],
    moods: ["quiet-escape", "creative-energy", "solo-time"],
  },
  "museum-macan": {
    priceLevel: 2, indoorOutdoor: "indoor", quietness: 2,
    atmosphereTags: ["Contemporary art", "Bright galleries", "Ambitious shows", "Worth the trip west"],
    bestFor: ["Blockbuster exhibitions", "Art pilgrimages", "Weekend plans", "Thinking differently"],
    moods: ["creative-energy", "weekend-reset", "solo-time"],
  },
};

export interface CatalogCollection {
  slug: string;
  title: string;
  description: string;
  editorialNote: string;
  coverImage: string;
  placeSlugs: string[];
}

export const CATALOG_COLLECTIONS: CatalogCollection[] = [
  {
    slug: "a-slow-sunday",
    title: "A Slow Sunday",
    description: "A bookshop, a fountain square, and two coffees that refuse to be rushed — a Sunday assembled in the right order.",
    editorialNote: "Start at Giyanti while Jalan Surabaya is still quiet, cross Menteng to Taman Suropati, and end the morning buried in POST's shelves above Pasar Santa.",
    coverImage: "taman-suropati-cover",
    placeSlugs: ["giyanti-coffee-roastery", "taman-suropati", "bakoel-koffie", "post-bookshop"],
  },
  {
    slug: "places-to-get-lost",
    title: "Places to Get Lost",
    description: "A market maze, a museum in a garden, a red-brick shop from 1730, and an alley kopitiam. Wandering is the itinerary.",
    editorialNote: "None of these places reward a plan. Go without one, follow the interesting corridor, and let the city decide the order.",
    coverImage: "pasar-santa-cover",
    placeSlugs: ["pasar-santa", "museum-di-tengah-kebun", "toko-merah", "kopi-es-tak-kie"],
  },
  {
    slug: "the-quiet-side-of-the-city",
    title: "The Quiet Side of the City",
    description: "Jakarta, turned down: garden shade, gallery hush, and a bookshop the size of a living room.",
    editorialNote: "For the days when the city's volume is the problem. Every place here keeps its voice low — bring a book and no schedule.",
    coverImage: "galeri-nasional-cover",
    placeSlugs: ["taman-suropati", "galeri-nasional", "museum-di-tengah-kebun", "post-bookshop"],
  },
  {
    slug: "coffee-and-conversations",
    title: "Coffee and Conversations",
    description: "Five rooms where the coffee is serious and the chairs invite a second hour.",
    editorialNote: "From a roastery on Jalan Surabaya to a kopitiam pouring since 1927 — Jakarta's coffee story, told in five sittings.",
    coverImage: "anomali-coffee-senopati-cover",
    placeSlugs: ["giyanti-coffee-roastery", "anomali-coffee-senopati", "filosofi-kopi-melawai", "bakoel-koffie", "kopi-es-tak-kie"],
  },
  {
    slug: "somewhere-beyond-the-ordinary",
    title: "Somewhere Beyond the Ordinary",
    description: "A museum in a tower, a gallery that is also a café, a printing works turned creative compound, and the building the city began with.",
    editorialNote: "The places on this list are the ones visitors don't believe are in Jakarta until they're standing in them.",
    coverImage: "museum-macan-cover",
    placeSlugs: ["museum-macan", "dialogue-artspace", "m-bloc-space", "museum-fatahillah"],
  },
];

export interface CatalogStory {
  slug: string;
  title: string;
  dek: string;
  body: string;
  coverImage: string;
  neighborhood: string | null;
  readMinutes: number;
}

export const CATALOG_STORIES: CatalogStory[] = [
  {
    slug: "the-morning-glodok-wakes-up",
    title: "The Morning Glodok Wakes Up",
    dek: "In Gang Gloria, the day starts with iced coffee poured the same way since 1927.",
    body: "Glodok does not ease into the day. By seven in the morning the alleys off Jalan Pintu Besar Selatan are already loud — shutters up, woks on, incense lit — and down Gang Gloria, Kopi Es Tak Kie is doing what it has done since 1927: strong coffee over ice, served fast, to a crowd that mostly already knows its order.\n\nThe kopitiam is the neighbourhood's front room. Traders, families, and the occasional first-timer who found the alley by luck share the simple tables, and nobody stays long — the legend keeps its own hours, closing after lunch. That brevity is part of the ritual: you come early, you drink the coffee, you watch Chinatown assemble itself around you.\n\nWhen the cup is empty, walk two minutes to Jalan Pancoran, where Pantjoran Tea House holds the corner under its tiled roof. If Tak Kie is Glodok at full volume, Pantjoran is the same neighbourhood with the sound turned down — gong fu cha brewed small and strong, dim sum arriving in baskets, the traffic becoming somebody else's problem. The two places together are the whole argument for a Glodok morning: ceremony and chaos, an hour apart.",
    coverImage: "kopi-es-tak-kie-cover",
    neighborhood: "Glodok",
    readMinutes: 4,
  },
  {
    slug: "cikini-jakartas-arts-quarter",
    title: "Cikini, Jakarta's Arts Quarter",
    dek: "Theatres, a planetarium, and coffee roasted since the nineteenth century, within a few shaded blocks.",
    body: "Some neighbourhoods specialise by accident. Cikini specialises by accumulation: a century of theatres, schools, and coffee houses layered onto a few shaded blocks of Central Jakarta until the whole district feels like a campus for the arts.\n\nThe anchor is Taman Ismail Marzuki on Jalan Cikini Raya — theatres, exhibition galleries, the Jakarta Planetarium, and a much-loved public library gathered in one revitalised complex. On any given week there is a play, a screening, an exhibition, or a launch; usually several at once. It is the rare megaproject that still behaves like a public living room.\n\nA short walk down the same street, Bakoel Koffie makes the quarter's other claim: coffee roasted here, the building says, since 1878. The room keeps the faith — marble-topped tables, high ceilings, the unhurried ritual of an old Batavia coffee house. The natural Cikini afternoon writes itself: an exhibition at TIM, then coffee where Jakarta has taken it for over a century, then whatever the evening programme holds.",
    coverImage: "taman-ismail-marzuki-cover",
    neighborhood: "Cikini",
    readMinutes: 4,
  },
  {
    slug: "old-buildings-new-lives",
    title: "Old Buildings, New Lives",
    dek: "Jakarta's best new spaces are often its oldest ones, reused with imagination.",
    body: "Jakarta rebuilds itself constantly, which is exactly why the places that survive stand out. In Melawai, a row of former state printing-office buildings became M Bloc Space — a live house, a record store, coffee bars, and pop-up markets opening onto a shared courtyard. The buildings kept their bones; everything else changed.\n\nThe pattern repeats across the city. In Kota Tua, the old city hall of Batavia — now Museum Fatahillah — still commands its square exactly as it was built to, and down Kali Besar the red-brick Toko Merah, standing since 1730, has been a residence, an academy, and a store across its long life. These are not museums of nostalgia; they are working buildings that outlasted every plan made around them.\n\nThe lesson the guide keeps relearning: when a place in Jakarta feels unusually good, check the building's age. Chances are the room you're enjoying was designed for another century — and the reuse, done with imagination, is what makes it feel new.",
    coverImage: "m-bloc-space-cover",
    neighborhood: "Blok M",
    readMinutes: 5,
  },
];

export const NEIGHBORHOOD_ATMOSPHERE: Record<string, string> = {
  Menteng: "Tree-lined, unhurried, and quietly grand — the city's front garden.",
  Cikini: "Theatres, old coffee houses, and students of everything.",
  "Blok M": "Youthful, loud in the good way, and reinventing itself again.",
  Kemang: "Leafy side streets, galleries, and garden cafés.",
  "Kota Tua": "Old Batavia at walking pace — magnificent early, busy by noon.",
  Senopati: "The city's dining room, polished but warm between rushes.",
  Glodok: "Dense, delicious, and awake before everyone else.",
  "Kebayoran Baru": "A garden city of wide avenues and one very characterful market.",
  Gambir: "The civic heart — grand buildings and the nation's art.",
  "Kebon Jeruk": "A business corridor with one very good reason to visit.",
};
