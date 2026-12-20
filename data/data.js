/* ==========================================================================
   YOUR PORTFOLIO DATA  —  this is the ONLY file you need to edit.
   --------------------------------------------------------------------------
   How to edit:
   • Change only the text that is inside "quotation marks".
   • Keep the commas, brackets [ ] and braces { } exactly as they are.
   • To ADD an item: copy one whole { ... }, line (from { to },), paste it
     right below, then change the text.
   • To REMOVE an item: delete that whole { ... }, block.
   • To hide a whole section: make its list empty, like   patents: [],
   • Dates are written as "YYYY-MM-DD" (example "2026-08-18") or "YYYY-MM".
   • Use  to: null  for a job you are still in (shows "Present").
   • Photo and CV PDF go in the assets/ folder; just keep the file names the
     same, or change the file name written below.
   ========================================================================== */

window.PORTFOLIO = {

  /* ---------- Website basics (browser tab + Google/WhatsApp preview) ---------- */
  site: {
    title: "Dr. K. Rajmohan · Associate Professor, ECE",
    description: "Associate Professor of Electronics and Communication Engineering, PERI Institute of Technology, Chennai. VLSI design, signal processing and image processing."
  },

  /* ---------- About you ---------- */
  person: {
    name: "Dr. K. Rajmohan",
    initials: "KR",                       // shown in the small logo at the top-left
    title: "Associate Professor",
    department: "Electronics and Communication Engineering",
    institution: "PERI Institute of Technology",
    location: "Mannivakkam, Chennai, Tamil Nadu",
    photo: "assets/img/profile.jpg",

    // One or two lines shown under your name on the home screen
    tagline: "Teaching and research in VLSI design, signal processing and image processing, with a Ph.D. in wavelet-based image segmentation.",

    // Small tags shown on the home screen
    interests: ["VLSI Design", "Signal Processing", "Image Processing"],

    // Contact details. Leave phone as "" to keep your number private (recommended on a public site).
    email: "kraajmohan@gmail.com",
    phone: "",

    // Social / profile links. Add more lines if you like.
    // icon can be: "linkedin", "github", "scholar", "orcid", "link"
    // Add your research IDs here (remove the // at the start of a line to use it).
    social: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/rajmohan-k-79114036", icon: "linkedin" },
      { label: "GitHub",   url: "https://github.com/rajmohan-kalyanasundaram",      icon: "github" }
      // { label: "Google Scholar", url: "https://scholar.google.com/citations?user=...", icon: "scholar" },
      // { label: "ORCID",          url: "https://orcid.org/0000-0000-0000-0000",         icon: "orcid" },
      // { label: "Scopus",         url: "https://www.scopus.com/authid/detail.uri?authorId=...", icon: "link" },
      // { label: "Vidwan",         url: "https://vidwan.inflibnet.ac.in/profile/...",    icon: "link" },
    ],

    // Spellings of YOUR name as they appear in author lists below.
    // Any of these will be shown in bold automatically.
    authorAliases: ["Rajmohan K", "K. Rajmohan", "K Rajmohan"]
  },

  /* ---------- Numbers on the home screen ----------
     value: type your own number, OR use  auto: "publications" | "patents" | "fdp"
     and the website will count them from the lists below.                       */
  stats: [
    { value: "12+",  label: "Years of teaching" },
    { auto: "publications", label: "Publications" },
    { auto: "patents",      label: "Patent publications" },
    { auto: "fdp",          label: "Faculty development programmes" }
  ],

  /* ---------- About section ---------- */
  about: {
    paragraphs: [
      "Associate Professor in Electronics and Communication Engineering with a Ph.D. in Electronics and Instrumentation Engineering and a postgraduate specialisation in VLSI Design.",
      "Academic and research interests include VLSI design, signal processing and image processing, supported by experience in teaching, research publications, patent publications and faculty development."
    ],
    objective: "Seeking excellence in academia through self-motivation, dedication, and continuous development of core teaching and research skills. Committed to fostering a collaborative learning environment and contributing to the academic community through innovative research, effective teaching, and mentorship.",
    facts: [
      { label: "Designation",  value: "Associate Professor" },
      { label: "Department",   value: "Electronics and Communication Engineering" },
      { label: "Institution",  value: "PERI Institute of Technology, Chennai" },
      { label: "Teaching experience", value: "12 years 7 months" },
      { label: "Languages",    value: "English, Tamil" }
    ],
    strengths: ["Commitment to work", "Adaptability", "Goal-oriented approach", "Problem solving", "Teamwork", "Coordination and persuasion"]
  },

  /* ---------- Ph.D. research ---------- */
  research: {
    heading: "Ph.D. research",
    thesisTitle: "Investigations on Wavelet based Image Segmentation techniques",
    paragraphs: [
      "Conducted research on image segmentation techniques for medical and satellite images, focusing on improving segmentation accuracy, completeness, correctness and quality. Investigated conventional threshold-based and region-based segmentation methods, followed by wavelet-based approaches.",
      "Developed hybrid image segmentation techniques integrating wavelet transforms with the Marker-Controlled Watershed algorithm. The proposed techniques were evaluated on MRI, CT, X-ray and satellite images, with DTCWT-based segmentation demonstrating superior performance and robustness compared with the other approaches investigated."
    ],
    methods: ["Discrete Wavelet Transform (DWT)", "Wavelet Packet Transform (WPT)", "Dual Tree Complex Wavelet Transform (DTCWT)", "Marker-Controlled Watershed"],
    datasets: ["MRI", "CT", "X-ray", "Satellite images"]
  },

  /* ---------- Publications ----------
     type must be one of:  "journal"  |  "conference"  |  "chapter"
     Order does not matter: the website sorts newest first.                    */
  publications: [
    { type: "journal", year: 2026,
      title: "Detection of Skin and Merkel Cell Carcinoma Using Blended LNN",
      authors: "M. Ravi Kishore, K. Rajmohan, S. Gnanamurugan, Y. Sunanda, K. Shankar, Y. Pavan Kumar Reddy",
      venue: "Journal of Engineering and Technology for Industrial Applications" },

    { type: "conference", year: 2026,
      title: "Adaptive Weighted Stacking Ensemble (AWSE) for Vehicle",
      authors: "K. Rajmohan, K. Malarkodi, S. Nirmal Kumar, Naveen G, Mosses A, R. Rajeswari",
      venue: "2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN)" },

    { type: "conference", year: 2025,
      title: "A Hybrid Trust-Aware Protocol Integrating LSTM and Griffon Vultures Optimization with LEACH for Enhanced WSN Lifetime",
      authors: "K. Shankar, K. Rajmohan, R. Rajeswari, Y. Sunanda, S. Gnanamurugan, Y. Pavan Kumar Reddy",
      venue: "2025 4th International Conference on Applied Artificial Intelligence and Computing (ICAAIC)" },

    { type: "journal", year: 2025,
      title: "Robust Fusion of Multimodality Medical Images with Fidelity Driven Optimization and Detail Preservation",
      authors: "Ravi Kishore M, Shankar K, Rajmohan K, Pavan Kumar Reddy Y, and Sunanda Y",
      venue: "Springer Nature Link" },

    { type: "journal", year: 2025,
      title: "IoT Based Smart Home using Alexa",
      authors: "Pavan Kumar Reddy Y, Shankar Y, Sunanda Y, Ravi Kishore M, and Rajmohan K",
      venue: "Springer Nature Link" },

    { type: "conference", year: 2025,
      title: "IoT based delivery Robot with theft detection for food and goods supply",
      authors: "Shankar K, Rajmohan K, Gnanamurugan S, Fayaz Begum, Maruthi Prasad, and Pavan Kumar Reddy Y",
      venue: "E3S Web of Conferences" },

    { type: "conference", year: 2025,
      title: "Design and Compact of Microstrip Patch Antenna RT/ DUROID 5880 using FPGA",
      authors: "Gnanamurugan S, Shankar K, Rajmohan K, Mathubala R S, Hemalatha R, and Mariyammal A",
      venue: "International Conference on Advances in Electrical and Computer Technologies",
      details: "July 24–25" },

    { type: "conference", year: 2024,
      title: "Hybrid Optimization Algorithms for Dynamic and Static Power Reduction in Low-Power VLSI Circuits",
      authors: "Rajat Kumar Dwibedi, V. Senthil Kumar, K. Rajmohan, A. Durga Bhavani, S. Murugesan, Mohit Tiwari",
      venue: "International Conference on Advances in Computing, Communication and Materials (ICACCM)",
      details: "November 2024" },

    { type: "conference", year: 2018,
      title: "Extraction of features from images based on Adaptive regularized level set method",
      authors: "Rajmohan K",
      venue: "National Conference on Cutting Edge Technologies in Electrical and Electronics Systems",
      details: "March 2, 2018, Cuddalore" },

    { type: "chapter", year: 2017,
      title: "Hybrid Segmentation technique using Wavelet Packet and Watershed transform for medical images",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "Communication in Computer and Information Sciences",
      details: "Vol. 1, pp. 132–139" },

    { type: "journal", year: 2017,
      title: "Hybrid Segmentation Technique based on Dual Tree Complex Wavelet Transform and Watershed Algorithm for Satellite Images",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "Journal of Chemical and Pharmaceutical Sciences",
      details: "Vol. 10 (2), pp. 253–260" },

    { type: "journal", year: 2017,
      title: "Medical Image based Segmentation using DTCWT and Marker Controlled Watershed Algorithm",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "Journal of Chemical and Pharmaceutical Sciences",
      details: "Vol. 10 (3), pp. 327–334" },

    { type: "journal", year: 2016,
      title: "Wavelet Packet and Watershed Transform Based Hybrid Image Segmentation For Satellite Image",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "World Applied Sciences Journal",
      details: "Vol. 34 (8), pp. 1139–1143" },

    { type: "conference", year: 2016,
      title: "Hybrid Segmentation technique using wavelet packet and watershed transform for medical images",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "International Conference on Advances in Computing and Data Sciences",
      details: "November 11–12, 2016, Ghaziabad" },

    { type: "journal", year: 2016,
      title: "Region based Segmentation for Medical Images",
      authors: "Rajmohan K, Thirugnanam G, and Mangaiyarkarasi P",
      venue: "International Journal of Exploring Emerging Trends in Engineering",
      details: "Vol. 3 (4), pp. 304–309" },

    { type: "conference", year: 2014,
      title: "Distributed arithmetic based low power and low area adaptive FIR filter implementation in FPGA",
      authors: "Rajmohan K",
      venue: "National Conference on Recent Advances in Communication Engineering",
      details: "March 6, 2014, Arni" },

    { type: "conference", year: 2013,
      title: "A Dualistic Sub-Image Histogram Equalization based Enhancement and Segmentation Techniques for Medical Images",
      authors: "Rajmohan K and Thirugnanam G",
      venue: "International Conference on Image Information Processing",
      details: "December 9–11, Shimla" }
  ],

  /* ---------- Patent publications (newest first automatically) ---------- */
  patents: [
    { title: "Autonomous IoT-Based Fire Detection and Extinguishing Robot",                        date: "2026-08-18" },
    { title: "ATP-MMDR: AI-Based Priority Routing for Reliable WBANs",                              date: "2026-08-08" },
    { title: "Smart Water Wastage Detection and Intelligent Automated Control System",              date: "2026-08-07" },
    { title: "Waste Segregation Bin with Multi-Compartment and Sensor based Modular Lids",          date: "2026-08-03" },
    { title: "Portable Multi-Sensor Fruit Chemical Detection Device",                               date: "2026-07-17" },
    { title: "AI-Based Lift/Elevator Crowd Prediction and Dispatch",                                date: "2026-07-03" },
    { title: "Energy Harvesting Communication modules for IoT devices",                             date: "2024-11-19" },
    { title: "Computer-Implemented System for Analyzing Human Brain Images using Functional Imaging Data", date: "2020-03-27" }
  ],

  /* ---------- Professional experience ---------- */
  experience: [
    { role: "Associate Professor", org: "PERI Institute of Technology, Chennai",
      from: "2024-10-03", to: null,
      note: "Teaching and research in Electronics and Communication Engineering." },

    { role: "Assistant HR Manager", org: "Arunai Medical College and Hospital, Tiruvannamalai",
      from: "2022-01-01", to: "2024-10-01", duration: "2 yrs 10 mos" },

    { role: "Assistant Professor", org: "Arunai Engineering College, Tiruvannamalai",
      from: "2011-07-04", to: "2021-12-24",
      note: "Teaching and research in Electronics and Communication Engineering." }
  ],

  /* ---------- Education ---------- */
  education: [
    { degree: "Ph.D.", field: "Electronics and Instrumentation Engineering",
      institution: "Annamalai University", year: "April 2018",
      result: "Awarded" },
    { degree: "M.E.", field: "VLSI Design",
      institution: "Kamban Engineering College, Tiruvannamalai", year: "July 2011",
      result: "7.3 CGPA" },
    { degree: "B.E.", field: "Electronics and Communication Engineering",
      institution: "Kamban Engineering College, Tiruvannamalai", year: "April 2008",
      result: "70.2%" }
  ],

  /* ---------- Technical skills ---------- */
  skills: [
    { name: "RTL design",
      text: "Digital system development using Verilog HDL: module design, coding and functional verification.",
      tools: ["Verilog HDL"] },
    { name: "FPGA design",
      text: "Synthesis, implementation and simulation of FPGA designs.",
      tools: ["AMD Xilinx Vivado"] },
    { name: "VLSI layout",
      text: "Layout design and physical layout implementation.",
      tools: ["Magic VLSI"] },
    { name: "Numerical computing",
      text: "Algorithm development for signal processing and image processing applications.",
      tools: ["MATLAB"] }
  ],

  /* ---------- Faculty development programmes ---------- */
  fdp: [
    { title: "Electromagnetic Theory", org: "NPTEL – FDP", date: "July–October 2026 · 12 weeks" },
    { title: "CMOS Digital VLSI Design", org: "NPTEL – FDP", date: "January–March 2026 · 8 weeks" },
    { title: "Periodic Innovations in Perspective of VLSI of Semiconductor ICs", org: "AICTE-ATAL FDP · Shah and Anchor Kutchhi Engineering College", date: "December 15–20, 2025" },
    { title: "Multidisciplinary Applications of Artificial Intelligence, IoT, and Robotics Integration with Industry 5.0", org: "AICTE-ATAL FDP · PERI Institute of Technology", date: "July 7–12, 2025" },
    { title: "VLSI Design Innovations for Defense Applications", org: "AICTE-ATAL FDP · GMR Institute of Technology", date: "December 9–14, 2024" }
  ],

  /* ---------- NPTEL / SWAYAM certifications ---------- */
  certifications: [
    { title: "Electromagnetic Theory", org: "NPTEL", date: "July–October 2026 · 12-week course" },
    { title: "CMOS Digital VLSI Design", org: "NPTEL", date: "January–March 2026 · 8-week course" },
    { title: "Analog Communication", org: "NPTEL", date: "July–October 2025 · 12-week course" }
  ],

  /* ---------- Research metrics (optional) ----------
     Shown above the publication list. Items with an empty value stay hidden,
     so fill in only what you have (copy from Google Scholar / Scopus).          */
  metrics: {
    note: "",                              // example: "Google Scholar, December 2026"
    items: [
      { label: "Citations",        value: "" },
      { label: "h-index",          value: "" },
      { label: "i10-index",        value: "" },
      { label: "Scopus documents", value: "" }
    ]
  },

  /* ---------- Funded projects & consultancy (optional) ----------
     Example:
     { title: "Low-power FPGA accelerator for ...", agency: "AICTE / ANRF / Industry",
       role: "Principal Investigator", amount: "₹5.0 lakh", period: "2026–2028", status: "Ongoing" }
     status can be "Ongoing", "Completed" or "Submitted".                        */
  projects: [],

  /* ---------- Recognition & service (all optional) ---------- */
  // { title: "Best Paper Award", org: "Conference name", year: "2026" }
  awards: [],
  // { name: "Senior Member / Member", org: "IEEE / IETE / ISTE", since: "2026" }
  memberships: [],
  // Reviewer, editorial board, session chair, convener, NBA/NAAC/IQAC coordinator ...
  // { role: "Reviewer", org: "Journal / body name", period: "2025 – present" }
  service: [],
  // { title: "Talk title", event: "Event / institution", date: "March 2026" }
  talks: [],

  /* ---------- Teaching (optional) ----------
     Add courses you teach, for example:
     { code: "24EC302", name: "Circuit Analysis", level: "B.E. ECE" }
     Leave the list empty to hide the section.                                  */
  teaching: [],

  /* ---------- CV download ----------
     Put the PDF in assets/resume/ . The first file is used for the
     "Download CV" button on the home screen.                                   */
  cv: [
    { label: "Curriculum vitae", file: "assets/resume/Dr_K_Rajmohan_CV.pdf", note: "PDF · Updated December 2026" }
  ]
};
