/**
 * =========================================================================
 * 🏛️ CURATED DELHI CIVIC DATA FEED & HIGH-IMPACT CITIZEN PROJECTS
 * =========================================================================
 * Focused strictly on tangible, real-world public works, budget allocations,
 * and municipal tenders that a Delhi resident can see and verify by sight.
 */

export const DELHI_CIVIC_FEED = [
    {
        id: "delhi_pwd_roads_2026",
        title: "PWD Delhi: Arterial Road Resurfacing & Pothole Elimination on Vikas Marg & Ring Road",
        category: "Infrastructure & Transport",
        district: "East & Central Delhi",
        neighborhoods: ["Laxmi Nagar", "ITO", "Preet Vihar", "Ashram Chowk", "Lajpat Nagar"],
        executingAgency: "Public Works Department (PWD Delhi)",
        allocatedBudget: "₹ 52.4 Crore",
        timeline: "6 Months (Target: November 2026)",
        source: "Delhi State Public Works Tenders & Budget Allocation",
        sourceUrl: "https://pwddelhi.gov.in/tenders/road-resurfacing-package-east-central",
        summary: [
            "Complete milling and relaying of 38.5 km of damaged arterial road stretches with high-durability polymer bitumen.",
            "Installation of new retro-reflective road signs and thermoplastic lane markings for night visibility.",
            "Fixing 14 major waterlogging-prone depression points before the monsoon season."
        ],
        verifiableBySight: "Asphalt leveling machinery active during 11 PM–5 AM; fresh dark asphalt with crisp yellow/white lane stripes and raised zebra crossings.",
        keyMetrics: [
            { label: "Road Length Resurfaced", value: "38.5 KM" },
            { label: "Allocated Budget", value: "₹ 52.4 Cr" },
            { label: "Target Blackspots Fixed", value: "14 Junctions" }
        ],
        voting: {
            question: "Should PWD prioritize 100% night-time execution (11 PM - 5 AM) with acoustic noise barriers to avoid daytime traffic jams?",
            options: [
                { id: "support_night", label: "Support Night-Only Work", description: "Fast-tracks completion and prevents daytime traffic congestion" },
                { id: "support_phased", label: "Support Standard Phased Work", description: "Standard daytime & evening rotation with lane diversions" },
                { id: "need_monitoring", label: "Needs Ward Citizen Committee", description: "Form local resident monitoring group to inspect asphalt thickness" }
            ]
        }
    },
    {
        id: "delhi_djb_water_east_south",
        title: "Delhi Jal Board: Underground Water Pipeline Replacement & Smart Flow Meters",
        category: "Water & Sanitation",
        district: "South & South-East Delhi",
        neighborhoods: ["Kalkaji", "Govindpuri", "Sangam Vihar", "Malviya Nagar", "Okhla"],
        executingAgency: "Delhi Jal Board (DJB)",
        allocatedBudget: "₹ 38.8 Crore",
        timeline: "9 Months (Target: January 2027)",
        source: "DJB Clean Drinking Water Infrastructure Mission",
        sourceUrl: "https://delhijalboard.nic.in/schemes/pipeline-replacement-south-zone",
        summary: [
            "Replacing 45 km of corroded cast-iron drinking water pipes with leak-proof ductile iron pipes.",
            "Deploying 120 ultrasonic pressure-monitoring sensors to eliminate sewage seepage into tap water lines.",
            "Guaranteed minimum 4-hour pressurized clean tap water supply twice daily for over 85,000 households."
        ],
        verifiableBySight: "Trenchless pipe laying work on secondary streets; new blue DJB valve chambers on street corners; increased tap water clarity and pressure.",
        keyMetrics: [
            { label: "Pipeline Length Replaced", value: "45 KM" },
            { label: "Beneficiary Households", value: "85,000+" },
            { label: "Water Loss Reduction", value: "32% Target" }
        ],
        voting: {
            question: "Should Delhi Jal Board mandate automated SMS water quality test alerts sent directly to residents after every pipeline repair?",
            options: [
                { id: "support_transparency", label: "Mandate SMS Quality Alerts", description: "Instant water purity score sent to mobile phones daily" },
                { id: "focus_infrastructure", label: "Focus purely on Speed", description: "Complete all pipe replacements first without alert overhead" },
                { id: "request_tanker_gps", label: "Include Tanker GPS Tracking", description: "Require live GPS tracking of drinking water tankers during work" }
            ]
        }
    },
    {
        id: "delhi_mcd_waste_sanitation_2026",
        title: "MCD: 100% Mechanized Waste Sweeping & Zero-Litter Colony Pilot",
        category: "Cleanliness & Waste",
        district: "North & West Delhi",
        neighborhoods: ["Rohini Sector 7-15", "Pitampura", "Janakpuri", "Rajouri Garden", "Paschim Vihar"],
        executingAgency: "Municipal Corporation of Delhi (MCD)",
        allocatedBudget: "₹ 27.5 Crore",
        timeline: "Ongoing 12-Month Pilot",
        source: "MCD Swachh Delhi Operational Directive",
        sourceUrl: "https://mcdonline.nic.in/sanitation/mechanized-sweeping-pilot-west-north",
        summary: [
            "Deployment of 45 electric compact road sweepers for daily dust removal on internal colony roads.",
            "Transition to mandatory 2-bin (Green for wet, Blue for dry) segregated door-to-door garbage collection with RFID-tagged bins.",
            "Elimination of 28 open garbage dumps (Dalao points) into beautified green public spaces."
        ],
        verifiableBySight: "Daily 6 AM electric sweeping machines; removal of open roadside garbage piles; newly installed dual color-coded bins at park gates.",
        keyMetrics: [
            { label: "Electric Sweepers Deployed", value: "45 Units" },
            { label: "Open Dumps Eliminated", value: "28 Points" },
            { label: "Daily Dust Collected", value: "18.5 Tonnes" }
        ],
        voting: {
            question: "Should MCD impose spot penalties for commercial shops failing to maintain dual segregated dustbins in market complexes?",
            options: [
                { id: "support_penalties", label: "Support Strict Penalties", description: "Fines for repeat violators to keep market streets spotless" },
                { id: "support_incentives", label: "Use Rating Incentives", description: "Publicly recognize and reward the cleanest market associations" },
                { id: "increase_bins", label: "Provide More Public Bins", description: "MCD should install 50% more bins before issuing fines" }
            ]
        }
    },
    {
        id: "delhi_dtc_electric_buses_2026",
        title: "DTC: 400 New Low-Floor Air-Conditioned Electric Buses on High-Density Corridors",
        category: "Public Transit & Commute",
        district: "All Delhi Districts",
        neighborhoods: ["Dwarka", "Mehrauli", "Anand Vihar", "Nand Nagri", "Karol Bagh", "Nehru Place"],
        executingAgency: "Delhi Transport Corporation (DTC)",
        allocatedBudget: "₹ 140.0 Crore",
        timeline: "Phase 4 Rollout (Target: October 2026)",
        source: "Delhi EV Policy & Green Public Transit Mission",
        sourceUrl: "https://dtc.delhi.gov.in/schemes/phase4-electric-bus-induction",
        summary: [
            "Induction of 400 zero-tailpipe emission, quiet low-floor electric buses with wheelchair ramps.",
            "Equipped with live CCTV cameras, panic buttons connected to Delhi Police command centers, and GPS ETA screens.",
            "Frequency enhancement on 35 busy metro feeder and college routes with peak waiting times reduced to 7 minutes."
        ],
        verifiableBySight: "Bright blue/green 100% Electric low-floor buses on roads; digital route destination boards; charging gantries at major depots.",
        keyMetrics: [
            { label: "New Electric Buses", value: "400 Buses" },
            { label: "Routes Enhanced", value: "35 High-Density Routes" },
            { label: "CO2 Emissions Saved", value: "24,000 Tonnes/Yr" }
        ],
        voting: {
            question: "Should DTC dedicate exclusive peak-hour bus lanes on Outer Ring Road to guarantee electric buses move 30% faster than private cars?",
            options: [
                { id: "support_bus_lanes", label: "Support Dedicated Bus Lanes", description: "Enforce bus priority lanes with camera monitoring" },
                { id: "oppose_lane_restriction", label: "Keep Mixed Traffic", description: "Avoid restricting car/bike lanes on crowded corridors" },
                { id: "expand_last_mile", label: "Focus on Metro E-Rickshaws", description: "Prioritize feeder e-rickshaws and mini-vans instead" }
            ]
        }
    },
    {
        id: "delhi_dpcc_smog_winter_action_2026",
        title: "DPCC: Ward-Level Anti-Smog Water Cannons & Drone Construction Dust Monitoring",
        category: "Air Quality & Environment",
        district: "North-West & South-West Delhi",
        neighborhoods: ["Anand Vihar", "Jahangirpuri", "Bawana", "Mundka", "Wazirpur", "Narela"],
        executingAgency: "Delhi Pollution Control Committee (DPCC)",
        allocatedBudget: "₹ 34.0 Crore",
        timeline: "Winter Preparedness (Target: September 2026)",
        source: "Winter Air Quality Management Plan",
        sourceUrl: "https://dpcc.delhigovt.nic.in/air-quality/winter-anti-pollution-drive",
        summary: [
            "Stationing 75 truck-mounted anti-smog mist guns across the 13 major pollution hotspot zones.",
            "Real-time sensor-based dust suppression at all construction sites over 500 sq meters.",
            "24/7 automated drone surveillance to detect illegal open garbage burning and unpaved shoulder dust."
        ],
        verifiableBySight: "Fine mist cannons operating on major central verges; green dust containment nets on construction sites; DPCC mobile test vans.",
        keyMetrics: [
            { label: "Anti-Smog Cannons", value: "75 Units" },
            { label: "Pollution Hotspots Covered", value: "13 Hotspots" },
            { label: "Sensor-Equipped Sites", value: "320 Sites" }
        ],
        voting: {
            question: "Should the civic administration impose a temporary mandatory work-from-home advisory for non-essential offices during peak 'Severe' AQI days?",
            options: [
                { id: "support_wfh", label: "Support Mandatory WFH", description: "Reduces vehicular traffic and protects citizen health during toxic spikes" },
                { id: "voluntary_wfh", label: "Keep Advisory Voluntary", description: "Allow individual businesses to decide without state mandate" },
                { id: "focus_industrial", label: "Focus on Industrial Hotspots", description: "Enforce stricter industrial and heavy vehicle entry curbs instead" }
            ]
        }
    },
    {
        id: "delhi_streetlights_cctv_safety_2026",
        title: "Discoms & PWD: Smart LED Streetlighting & 3,500 Neighborhood Safety CCTV Cameras",
        category: "Public Safety & Lighting",
        district: "South, West & North-East Delhi",
        neighborhoods: ["Seelampur", "Shahdara", "Uttam Nagar", "Saket", "Kotla Mubarakpur", "Mahipalpur"],
        executingAgency: "PWD Delhi & BSES / TPDDL Discoms",
        allocatedBudget: "₹ 41.2 Crore",
        timeline: "8 Months (Target: December 2026)",
        source: "Delhi Safe City Public Lighting Project",
        sourceUrl: "https://delhi.gov.in/schemes/safe-city-smart-lighting-cctv",
        summary: [
            "Eliminating 420 identified dark spots with energy-efficient 90W smart LED streetlights with automated auto-dimming.",
            "Installation of 3,500 night-vision HD CCTV cameras with feed access provided to local resident welfare associations (RWAs).",
            "SOS panic call buttons on key streetlight poles near bus stops and metro station entry gates."
        ],
        verifiableBySight: "White, uniform LED road illumination replacing dim yellow sodium lamps; visible dome CCTV cameras on utility poles at colony gates.",
        keyMetrics: [
            { label: "Dark Spots Eliminated", value: "420 Stretches" },
            { label: "HD CCTV Cameras Installed", value: "3,500 Units" },
            { label: "Energy Consumption Saved", value: "45% Saved" }
        ],
        voting: {
            question: "Should local RWA representatives have direct dashboard access to report malfunctioning streetlights with an SLA of 24-hour repair?",
            options: [
                { id: "support_rwa_dashboard", label: "Support 24-Hour RWA SLA", description: "Guaranteed automated penalty if streetlight is not fixed within 24 hours" },
                { id: "standard_helpline", label: "Use Central 1912 Helpline", description: "Continue routing through central Discom helpline numbers" },
                { id: "expand_solar_lights", label: "Prioritize Solar Poles", description: "Convert all park and alley lights to standalone solar battery units" }
            ]
        }
    },
    {
        id: "delhi_mohalla_clinics_upgrade_2026",
        title: "Delhi Health Dept: Mohalla Clinics Diagnostic Upgrade & 212 Free Medicines Guarantee",
        category: "Public Health & Healthcare",
        district: "All Delhi Districts",
        neighborhoods: ["Trilokpuri", "Mangolpuri", "Kondli", "Burari", "Mustafabad", "Chhatarpur"],
        executingAgency: "Directorate General of Health Services (DGHS Delhi)",
        allocatedBudget: "₹ 31.0 Crore",
        timeline: "Immediate Implementation",
        source: "Delhi Urban Primary Health Network",
        sourceUrl: "https://health.delhigovt.nic.in/schemes/aam-aadmi-mohalla-clinics",
        summary: [
            "Upgrading 520 neighborhood Mohalla Clinics with automated digital blood test analyzers providing results in 15 minutes.",
            "Guaranteed stock of 212 essential medicines for chronic ailments (diabetes, hypertension, fever, pediatric care) free of cost.",
            "Deployment of digital queue management screens and online appointment tokens via WhatsApp."
        ],
        verifiableBySight: "Air-conditioned portacabin clinics open 8 AM–2 PM; computerized token displays; on-site digital lab testing counters.",
        keyMetrics: [
            { label: "Clinics Upgraded", value: "520 Clinics" },
            { label: "Free Essential Medicines", value: "212 Formulations" },
            { label: "Daily Patients Treated", value: "65,000+ Citizens" }
        ],
        voting: {
            question: "Should Mohalla Clinics introduce evening shifts (4 PM - 8 PM) in working-class neighborhoods to serve daily wage workers after work hours?",
            options: [
                { id: "support_evening_shifts", label: "Support Evening Shift", description: "Enables working citizens to consult doctors without taking leave" },
                { id: "keep_morning_only", label: "Retain Morning Hours", description: "Keep standard 8 AM - 2 PM shift to optimize healthcare staff" },
                { id: "weekend_specialist_clinics", label: "Add Weekend Specialist Visits", description: "Introduce visiting pediatricians and gynecologists on Sundays" }
            ]
        }
    }
];

export default DELHI_CIVIC_FEED;
