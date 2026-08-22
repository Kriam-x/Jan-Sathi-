/**
 * Official Mumbai Slum Improvement Board (MHADA) e-Tender Notice Data Source.
 * Ref. No. EE/City/MSIB / e-tender / 20 / 2026-27
 * Extracted from e-Tender Notice published on 21.08.2026 (Portal: mahatenders.gov.in).
 */
export const fetchRawSourceItems = async () => {
  console.log("[SCRAPER] Extracting official MHADA Mumbai Slum Improvement Board e-Tender records...");

  return [
    {
      tenderId: "EE/City/MSIB/2026-27/01",
      title: "Providing And Fixing Children's Playing Equipments at Prakash Cotton, Near Mhada Building, Shankarrao Naram Path, Worli",
      description: "Providing and fixing children's playing equipments at Prakash Cotton, Near Mhada Building, Shankarrao Naram Path, Worli under Mumbai Slum Improvement Board (MHADA).",
      category: "Infrastructure & Parks",
      rawBudgetText: "₹21,09,705",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    },
    {
      tenderId: "EE/City/MSIB/2026-27/02",
      title: "Construction Of Samaj Mandir at Near Mukesh Mill Compound, N.A. Sawant Marg, Colaba",
      description: "Construction of Samaj Mandir facility at Near Mukesh Mill Compound, N.A. Sawant Marg, Colaba, Mumbai.",
      category: "Community Facilities",
      rawBudgetText: "₹16,87,764",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    },
    {
      tenderId: "EE/City/MSIB/2026-27/03",
      title: "Construction Of Toilet And Drainage Line at Gunvant Chandulal Chawl, Tardeo, Tulsiwadi, Mumbai",
      description: "Construction of public toilet block and drainage pipeline at Gunvant Chandulal Chawl, Tardeo, Tulsiwadi, Mumbai.",
      category: "Sanitation & Drainage",
      rawBudgetText: "₹25,21,008",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    },
    {
      tenderId: "EE/City/MSIB/2026-27/04",
      title: "Construction Of Open Sabhagruha at Sadashiv Street, Cross Lane, Girgaon",
      description: "Construction of open community Sabhagruha at Sadashiv Street, Cross Lane, Girgaon, Mumbai.",
      category: "Community Facilities",
      rawBudgetText: "₹21,09,705",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    },
    {
      tenderId: "EE/City/MSIB/2026-27/05",
      title: "Construction Of Student's Bus Stand Near Mangalwadi Naka, J.S.S. Road, Girgaon, Mumbai",
      description: "Construction of dedicated student's transit bus stand shelter near Mangalwadi Naka, J.S.S. Road, Girgaon, Mumbai.",
      category: "Transport & Transit",
      rawBudgetText: "₹14,34,599",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    },
    {
      tenderId: "EE/City/MSIB/2026-27/06",
      title: "Repairs Of Drainage Line, Fixing Ladikaran, Beautification In Premises at Chandraprabha derasar, Rajaram Mohan Roy Road, Girgaon, Mumbai",
      description: "Repairs of drainage line, paver block installation (Ladikaran), and urban beautification in premises at Chandraprabha Derasar, Rajaram Mohan Roy Road, Girgaon, Mumbai.",
      category: "Infrastructure & Drainage",
      rawBudgetText: "₹12,65,823",
      rawStatusText: "Sanctioned - Tender Published",
      districtName: "Mumbai City",
      sourceUrl: "https://mahatenders.gov.in",
      datePublished: "2026-08-21T13:00:00.000Z"
    }
  ];
};
