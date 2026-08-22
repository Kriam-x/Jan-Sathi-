import { District } from "../models/District.js";
import { Representative } from "../models/Representative.js";
import { SocialWorker } from "../models/SocialWorker.js";

// Known centroid coordinates for common Indian district codes: [longitude, latitude] (GeoJSON order)
const KNOWN_DISTRICT_COORDS = {
  "MH-MUMBAI-CITY": [72.8777, 19.076],
  "MH-MUMBAI": [72.8777, 19.076],
  "MH-PUNE": [73.8567, 18.5204],
  "DL-CENTRAL": [77.2295, 28.6562],
  "DL-SOUTH": [77.2167, 28.5245],
  "DL-NORTH": [77.2167, 28.7041],
  "DL-EAST": [77.3167, 28.6139],
  "DL-WEST": [77.1025, 28.6667],
  "DL-NEW-DELHI": [77.209, 28.6139],
  "UK-DDN": [78.0322, 30.3165],
  "UK-HARIDWAR": [78.1642, 29.9457],
  "UP-LUCKNOW": [80.9462, 26.8467],
  "KA-BENGALURU": [77.5946, 12.9716],
  "KL-ERNAKULAM": [76.2673, 9.9312],
  "TN-CHENNAI": [80.2707, 13.0827],
  "WB-KOLKATA": [88.3639, 22.5726],
  "RJ-JAIPUR": [75.7873, 26.9124],
  "GJ-AHMEDABAD": [72.5714, 23.0225],
};

/**
 * Seeds default representatives, social worker volunteers, and patches missing district coordinates.
 */
export const seedRepresentativesAndWorkers = async () => {
  try {
    const districts = await District.find().lean();
    if (districts.length === 0) return;

    // Patch any districts that are missing coordinate data
    for (const d of districts) {
      const coords = d.location?.coordinates;
      const hasCoords = Array.isArray(coords) && coords.length === 2 && (coords[0] !== 0 || coords[1] !== 0);
      if (!hasCoords && KNOWN_DISTRICT_COORDS[d.code]) {
        await District.updateOne(
          { _id: d._id },
          { $set: { "location.type": "Point", "location.coordinates": KNOWN_DISTRICT_COORDS[d.code] } }
        );
        console.log(`📍 Patched coordinates for ${d.name} (${d.code})`);
      }
    }


    const repCount = await Representative.countDocuments();
    if (repCount === 0) {
      console.log("🌱 Seeding default representatives into MongoDB...");
      const repsToInsert = [];

      for (const d of districts) {
        const slug = d.code ? d.code.toLowerCase() : d.name.toLowerCase();

        repsToInsert.push(
          {
            district: d._id,
            districtSlug: slug,
            name: `Hon. ${d.name} MP Representative`,
            designation: "Member of Parliament",
            party: "Public People's Party",
            office: `MP Constituency Office, ${d.name}`,
            phone: "+91 98765 00001",
            email: `mp.${slug}@gov.in`
          },
          {
            district: d._id,
            districtSlug: slug,
            name: `Shri ${d.name} MLA Representative`,
            designation: "Member of Legislative Assembly (MLA)",
            party: "Civic Development Front",
            office: `MLA Office, Civil Lines, ${d.name}`,
            phone: "+91 98765 00002",
            email: `mla.${slug}@gov.in`
          },
          {
            district: d._id,
            districtSlug: slug,
            name: `Smt. ${d.name} Municipal Commissioner`,
            designation: "Mayor / Municipal Commissioner",
            party: null,
            office: `Nagar Nigam Building, ${d.name}`,
            phone: "+91 98765 00003",
            email: `commissioner.${slug}@gov.in`
          }
        );
      }

      await Representative.insertMany(repsToInsert);
      console.log(` Seeded ${repsToInsert.length} representatives.`);
    }

    const workerCount = await SocialWorker.countDocuments();
    if (workerCount === 0) {
      console.log("🌱 Seeding default social workers / volunteers into MongoDB...");
      const defaultWorkers = [
        {
          name: "Asha Kulkarni",
          phone: "+91 98200 11221",
          email: "asha.k@civicvolunteers.org",
          organisation: "Uttarakhand Nagar Manch",
          experience: "9 years",
          pastExperience: "Ran a 40-household drive that got two arterial roads repaired in 2023; trained ward volunteers on the PG portal.",
          fields: ["infrastructure", "water", "sanitation", "sewage"],
          districts: districts.map((d) => (d.code ? d.code.toLowerCase() : d.name.toLowerCase())),
          districtRefs: districts.map((d) => d._id),
          about: "Helps residents file municipal complaints and follow up on ward-level works."
        },
        {
          name: "Ravi Deshmukh",
          phone: "+91 99870 33445",
          email: "ravi.d@civicvolunteers.org",
          organisation: "Right to Move Collective",
          experience: "5 years",
          pastExperience: "Filed 60+ RTIs on depot expansion since 2021 and got two suburban bus routes restored.",
          fields: ["transport", "infrastructure", "road"],
          districts: districts.map((d) => (d.code ? d.code.toLowerCase() : d.name.toLowerCase())),
          districtRefs: districts.map((d) => d._id),
          about: "Tracks bus route and depot commitments; assists with RTI drafting."
        },
        {
          name: "Meera Iyer",
          phone: "+91 90080 55667",
          email: "meera.i@civicvolunteers.org",
          organisation: "Namma Ward Trust",
          experience: "12 years",
          pastExperience: "Led lake clean-ups in three wards and pushed a stormwater drain audit that unblocked 6 km of drains.",
          fields: ["environment", "health", "medical", "water"],
          districts: districts.map((d) => (d.code ? d.code.toLowerCase() : d.name.toLowerCase())),
          districtRefs: districts.map((d) => d._id),
          about: "Works on stormwater drains, lake restoration and clinic access."
        }
      ];

      await SocialWorker.insertMany(defaultWorkers);
      console.log(` Seeded ${defaultWorkers.length} social workers / volunteers.`);
    }
  } catch (err) {
    console.error("⚠️ Seeding error:", err.message);
  }
};
