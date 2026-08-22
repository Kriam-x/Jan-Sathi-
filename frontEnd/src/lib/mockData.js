/**
 * Demo dataset used when the Civic Tracker API is unreachable.
 * Shapes mirror the real API contract so no component needs special cases.
 */

// `grievanceUrl` points at the authority's public grievance portal. The
// national CPGRAMS portal is the fallback — replace with state- or
// district-specific portals wherever one exists before launch.
export const MOCK_DISTRICTS = [
  {
    id: "d-1",
    slug: "pune-city",
    name: "Pune City",
    state: "Maharashtra",
    lat: 18.5204,
    lng: 73.8567,
    entryCount: 3,
    grievanceUrl: "https://pgportal.gov.in",
  },
  {
    id: "d-2",
    slug: "bengaluru-south",
    name: "Bengaluru South",
    state: "Karnataka",
    lat: 12.9141,
    lng: 77.5855,
    entryCount: 2,
    grievanceUrl: "https://pgportal.gov.in",
  },
  {
    id: "d-3",
    slug: "new-delhi",
    name: "New Delhi",
    state: "Delhi",
    lat: 28.6139,
    lng: 77.209,
    entryCount: 2,
    grievanceUrl: "https://pgportal.gov.in",
  },
  {
    id: "d-4",
    slug: "lucknow-central",
    name: "Lucknow Central",
    state: "Uttar Pradesh",
    lat: 26.8467,
    lng: 80.9462,
    entryCount: 1,
    grievanceUrl: "https://pgportal.gov.in",
  },
  {
    id: "d-5",
    slug: "kochi",
    name: "Kochi",
    state: "Kerala",
    lat: 9.9312,
    lng: 76.2673,
    entryCount: 1,
    grievanceUrl: "https://pgportal.gov.in",
  },
];

/**
 * Placeholder representatives — deliberately fictional names.
 * Representatives change with every election: real, current data must
 * replace this list (and be kept updated) before launch.
 */
export const MOCK_REPRESENTATIVES = [
  {
    id: "r-1",
    district: "pune-city",
    name: "A. Placeholder",
    designation: "Member of Parliament",
    party: "Sample Party A",
    office: "MP Constituency Office, Shivajinagar, Pune",
    phone: "+91 20 0000 0001",
    email: "mp.punecity@example.gov",
  },
  {
    id: "r-2",
    district: "pune-city",
    name: "B. Placeholder",
    designation: "Mayor / Municipal Commissioner",
    party: null,
    office: "Municipal Corporation Building, Pune",
    phone: "+91 20 0000 0002",
    email: "commissioner.pune@example.gov",
  },
  {
    id: "r-3",
    district: "bengaluru-south",
    name: "C. Placeholder",
    designation: "Member of Parliament",
    party: "Sample Party B",
    office: "Constituency Office, Jayanagar, Bengaluru",
    phone: "+91 80 0000 0003",
    email: "mp.blrsouth@example.gov",
  },
  {
    id: "r-4",
    district: "bengaluru-south",
    name: "D. Placeholder",
    designation: "MLA",
    party: "Sample Party A",
    office: "MLA Office, Basavanagudi, Bengaluru",
    phone: "+91 80 0000 0004",
    email: "mla.blrsouth@example.gov",
  },
  {
    id: "r-5",
    district: "new-delhi",
    name: "E. Placeholder",
    designation: "Member of Parliament",
    party: "Sample Party C",
    office: "Constituency Office, Connaught Place, New Delhi",
    phone: "+91 11 0000 0005",
    email: "mp.newdelhi@example.gov",
  },
  {
    id: "r-6",
    district: "new-delhi",
    name: "F. Placeholder",
    designation: "Ward Corporator",
    party: "Sample Party B",
    office: "Ward Office, Karol Bagh Zone, New Delhi",
    phone: "+91 11 0000 0006",
    email: "ward.newdelhi@example.gov",
  },
  {
    id: "r-7",
    district: "lucknow-central",
    name: "G. Placeholder",
    designation: "MLA",
    party: "Sample Party A",
    office: "MLA Office, Hazratganj, Lucknow",
    phone: "+91 522 000 0007",
    email: "mla.lkocentral@example.gov",
  },
  {
    id: "r-8",
    district: "lucknow-central",
    name: "H. Placeholder",
    designation: "Mayor / Municipal Commissioner",
    party: null,
    office: "Nagar Nigam Office, Lucknow",
    phone: "+91 522 000 0008",
    email: "commissioner.lucknow@example.gov",
  },
  {
    id: "r-9",
    district: "kochi",
    name: "I. Placeholder",
    designation: "Member of Parliament",
    party: "Sample Party C",
    office: "Constituency Office, Ernakulam, Kochi",
    phone: "+91 484 000 0009",
    email: "mp.kochi@example.gov",
  },
  {
    id: "r-10",
    district: "kochi",
    name: "J. Placeholder",
    designation: "Ward Corporator",
    party: "Sample Party B",
    office: "Ward Office, Fort Kochi",
    phone: "+91 484 000 0010",
    email: "ward.kochi@example.gov",
  },
];


export const MOCK_ENTRIES = [
  {
    id: "e-101",
    district: "pune-city",
    districtName: "Pune City",
    category: "infrastructure",
    status: "in_progress",
    title: "Resurface all arterial roads before the monsoon",
    summary:
      "The civic body announced a resurfacing drive covering 42 km of arterial roads, promising completion before the first week of June.",
    detail:
      "Tenders were floated in February for eleven road stretches. Ward-level updates suggest four stretches are complete, three are partially milled, and the rest have not started. Residents in the eastern wards report the same potholes reappearing after early showers.",
    budget: 480000000,
    promisedAt: "2026-02-11",
    dueAt: "2026-06-07",
    sourceUrl: "https://example.org/pune-road-resurfacing-plan",
    sourceName: "Municipal press release",
    tally: { fulfilled: 41, not_fulfilled: 128, unsure: 22 },
  },
  {
    id: "e-102",
    district: "pune-city",
    districtName: "Pune City",
    category: "water",
    status: "fulfilled",
    title: "24x7 water supply pilot in three wards",
    summary:
      "A pilot promising continuous metered water supply in three wards was scheduled to go live in April.",
    detail:
      "The pilot went live in two of the three wards on schedule. The third ward was deferred pending a pumping station upgrade, which officials say is now commissioned.",
    budget: 1250000000,
    promisedAt: "2025-11-20",
    dueAt: "2026-04-01",
    sourceUrl: "https://example.org/pune-water-pilot",
    sourceName: "Water supply department note",
    tally: { fulfilled: 176, not_fulfilled: 34, unsure: 19 },
  },
  {
    id: "e-103",
    district: "pune-city",
    districtName: "Pune City",
    category: "transport",
    status: "not_fulfilled",
    title: "150 new electric buses on suburban routes",
    summary:
      "The transport undertaking committed to inducting 150 electric buses on suburban routes within the financial year.",
    detail:
      "Public dashboards list 38 buses inducted so far. The remaining order is stalled on a charging depot that has not been handed over.",
    budget: 2100000000,
    promisedAt: "2025-07-04",
    dueAt: "2026-03-31",
    sourceUrl: "https://example.org/pune-ebus-order",
    sourceName: "Transport committee minutes",
    tally: { fulfilled: 12, not_fulfilled: 231, unsure: 40 },
  },
  {
    id: "e-201",
    district: "bengaluru-south",
    districtName: "Bengaluru South",
    category: "infrastructure",
    status: "in_progress",
    title: "Rebuild 60 km of stormwater drains",
    summary:
      "Following repeated flooding, a drain rebuilding programme was announced across low-lying southern wards.",
    detail:
      "Work is visible along two major channels. Encroachment removal in the remaining stretches is still in dispute before the local authority.",
    budget: 3400000000,
    promisedAt: "2025-09-15",
    dueAt: "2026-09-30",
    sourceUrl: "https://example.org/bengaluru-stormwater",
    sourceName: "Civic agency announcement",
    tally: { fulfilled: 63, not_fulfilled: 141, unsure: 58 },
  },
  {
    id: "e-202",
    district: "bengaluru-south",
    districtName: "Bengaluru South",
    category: "health",
    status: "fulfilled",
    title: "Twelve new neighbourhood clinics",
    summary:
      "Twelve walk-in neighbourhood clinics were promised, each open six days a week with a resident doctor.",
    detail:
      "All twelve clinics are listed as operational. Residents report that staffing at three of them is irregular in the evening slot.",
    budget: 260000000,
    promisedAt: "2025-06-02",
    dueAt: "2026-01-31",
    sourceUrl: "https://example.org/bengaluru-clinics",
    sourceName: "Health department bulletin",
    tally: { fulfilled: 204, not_fulfilled: 27, unsure: 31 },
  },
  {
    id: "e-301",
    district: "new-delhi",
    districtName: "New Delhi",
    category: "education",
    status: "in_progress",
    title: "Science labs in every government secondary school",
    summary:
      "A budget line committed a functional science lab to each government secondary school in the district.",
    detail:
      "Equipment has reached most schools. Teacher training for lab use is scheduled but has not begun in several clusters.",
    budget: 890000000,
    promisedAt: "2026-01-08",
    dueAt: "2026-12-31",
    sourceUrl: "https://example.org/delhi-school-labs",
    sourceName: "Budget document",
    tally: { fulfilled: 88, not_fulfilled: 76, unsure: 95 },
  },
  {
    id: "e-302",
    district: "new-delhi",
    districtName: "New Delhi",
    category: "environment",
    status: "not_fulfilled",
    title: "Ten new air quality monitoring stations",
    summary:
      "Ten additional monitoring stations were promised to close gaps in the district's air quality network.",
    detail:
      "Three stations are publishing data. Procurement for the remaining seven was re-tendered after the first bid round lapsed.",
    budget: 145000000,
    promisedAt: "2025-10-19",
    dueAt: "2026-05-15",
    sourceUrl: "https://example.org/delhi-air-monitors",
    sourceName: "Pollution control board update",
    tally: { fulfilled: 21, not_fulfilled: 187, unsure: 44 },
  },
  {
    id: "e-401",
    district: "lucknow-central",
    districtName: "Lucknow Central",
    category: "sanitation",
    status: "in_progress",
    title: "Door-to-door waste segregation in all wards",
    summary:
      "Segregated door-to-door collection was promised across every ward, with dry and wet waste picked up separately.",
    detail:
      "Segregated collection is running in the central wards. Outer wards still see mixed collection on most days.",
    budget: 320000000,
    promisedAt: "2025-12-01",
    dueAt: "2026-08-31",
    sourceUrl: "https://example.org/lucknow-waste-segregation",
    sourceName: "Municipal resolution",
    tally: { fulfilled: 57, not_fulfilled: 103, unsure: 36 },
  },
  {
    id: "e-501",
    district: "kochi",
    districtName: "Kochi",
    category: "transport",
    status: "fulfilled",
    title: "Integrated ferry and metro ticketing",
    summary:
      "A single ticket valid across ferries, metro, and feeder buses was promised for commuters.",
    detail:
      "The common card launched on schedule and is accepted on all three modes. Fare capping is still being worked out.",
    budget: 98000000,
    promisedAt: "2025-08-22",
    dueAt: "2026-02-28",
    sourceUrl: "https://example.org/kochi-integrated-ticket",
    sourceName: "Transit authority release",
    tally: { fulfilled: 231, not_fulfilled: 18, unsure: 25 },
  },
];

export const MOCK_VOTES = [
  { id: "v-1", entryId: "e-103", choice: "not_fulfilled", createdAt: "2026-04-12T09:20:00Z" },
  { id: "v-2", entryId: "e-102", choice: "fulfilled", createdAt: "2026-04-05T17:02:00Z" },
  { id: "v-3", entryId: "e-101", choice: "unsure", createdAt: "2026-03-28T11:45:00Z" },
];

export const MOCK_SCRAPE_JOBS = [
  {
    id: "j-1",
    status: "pending",
    createdAt: "2026-08-19T06:10:00Z",
    url: "https://example.org/news/flyover-deadline-extended",
    extracted: {
      title: "Flyover deadline pushed to December",
      summary:
        "The contractor was granted a nine-month extension on the east-side flyover after a utility shifting delay.",
      category: "infrastructure",
      district: "pune-city",
    },
  },
  {
    id: "j-2",
    status: "pending",
    createdAt: "2026-08-20T14:32:00Z",
    url: "https://example.org/news/lake-restoration-budget",
    extracted: {
      title: "Lake restoration budget doubled",
      summary:
        "The restoration allocation for two southern lakes was doubled, with desilting promised before the next rains.",
      category: "environment",
      district: "bengaluru-south",
    },
  },
  {
    id: "j-3",
    status: "needs_review",
    createdAt: "2026-08-21T08:05:00Z",
    url: "https://example.org/news/night-shelter-count",
    extracted: {
      title: "Twenty new night shelters announced",
      summary: "Twenty additional night shelters were announced ahead of winter, with 40 beds each.",
      category: "welfare",
      district: "new-delhi",
    },
  },
];

export const MOCK_USER = {
  id: "u-demo",
  phone: "+919876543210",
  district: "pune-city",
  role: "admin",
  verified: true,
  demo: true,
};

/**
 * Volunteers who registered themselves as social workers. `fields` are the
 * categories they can help with; `districts` are the slugs they cover.
 */
export const MOCK_SOCIAL_WORKERS = [
  {
    id: "sw-1",
    pastExperience: "Ran a 40-household drive that got two arterial roads repaired in 2023; trained ward volunteers on the PG portal.",
    name: "Asha Kulkarni",
    phone: "+91 98200 11221",
    email: "asha.k@example.org",
    organisation: "Pune Nagar Manch",
    experience: "9 years",
    fields: ["infrastructure", "water", "sanitation"],
    districts: ["pune-city"],
    about: "Helps residents file municipal complaints and follow up on ward-level works.",
  },
  {
    id: "sw-2",
    pastExperience: "Filed 60+ RTIs on depot expansion since 2021 and got two suburban bus routes restored.",
    name: "Ravi Deshmukh",
    phone: "+91 99870 33445",
    email: "ravi.d@example.org",
    organisation: "Right to Move Collective",
    experience: "5 years",
    fields: ["transport", "infrastructure"],
    districts: ["pune-city", "bengaluru-south"],
    about: "Tracks bus route and depot commitments; assists with RTI drafting.",
  },
  {
    id: "sw-3",
    pastExperience: "Led lake clean-ups in three wards and pushed a stormwater drain audit that unblocked 6 km of drains.",
    name: "Meera Iyer",
    phone: "+91 90080 55667",
    email: "meera.i@example.org",
    organisation: "Namma Ward Trust",
    experience: "12 years",
    fields: ["environment", "health"],
    districts: ["bengaluru-south", "kochi"],
    about: "Works on stormwater drains, lake restoration and clinic access.",
  },
  {
    id: "sw-4",
    pastExperience: "Helped 12 basti schools get toilet and water repairs; ran winter shelter access camps for four seasons.",
    name: "Imran Sheikh",
    phone: "+91 98110 77889",
    email: "imran.s@example.org",
    organisation: "Delhi Basti Sahayata",
    experience: "7 years",
    fields: ["education", "welfare", "environment"],
    districts: ["new-delhi"],
    about: "Supports school infrastructure grievances and shelter access.",
  },
  {
    id: "sw-5",
    pastExperience: "Audited 20 ward sanitation contracts and cleared 300+ pending pension applications.",
    name: "Sunita Verma",
    phone: "+91 94150 22334",
    email: "sunita.v@example.org",
    organisation: "Awadh Civic Forum",
    experience: "4 years",
    fields: ["sanitation", "welfare"],
    districts: ["lucknow-central"],
    about: "Ward-level sanitation monitoring and pension/welfare paperwork.",
  },
];
