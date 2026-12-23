// Default content for the Municipal Services pages.
// The admin (/admin/services) can edit everything; this file is the fallback
// used before the "services" table exists and for the "Add default services" button.

export const serviceIcons = {
  employment: "M3 7h18v12H3z M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2 M3 13h18",
  engineering:
    "M3 21h18 M5 21V7l7-4 7 4v14 M9 9h2 M13 9h2 M9 13h2 M13 13h2 M10 21v-4h4v4",
  registrar: "M7 3h8l4 4v14H7z M15 3v4h4 M10 12h6 M10 16h6",
  health: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  welfare:
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1 M17 11a2.5 2.5 0 1 0 0-5 M21 19v-.5a4 4 0 0 0-3-3.9",
  business:
    "M4 9l1-5h14l1 5 M4 9v11h16V9 M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 6 0 2.5 2.5 0 0 0 5 0 M10 20v-5h4v5",
  agriculture:
    "M12 21v-8 M12 13c0-4 3-7 8-7 0 5-3 8-8 8 M12 15c0-3-2-5-6-5 0 4 2 5 6 5",
  others: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
};

export const iconOptions = [
  ["employment", "Briefcase"],
  ["engineering", "Building"],
  ["registrar", "Document"],
  ["health", "Medical cross"],
  ["welfare", "People"],
  ["business", "Storefront"],
  ["agriculture", "Sprout"],
  ["others", "Grid"],
];

export function ServiceIcon({ name, size = 26 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={serviceIcons[name] || serviceIcons.others} />
    </svg>
  );
}

// Database rows store lists as JSON arrays; make sure they always are arrays.
export function normalizeService(row) {
  const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);

  return {
    ...row,
    services_offered: list(row.services_offered),
    requirements: list(row.requirements),
    steps: list(row.steps),
  };
}

const HOURS = "Monday to Friday, 8:00 AM to 5:00 PM";
const LOCATION = "Mabini Municipal Hall, Mabini, Pangasinan";
const EMAIL = "lgumabini117@gmail.com";
const NOTE_STEPS = [
  "Go to the office at the Municipal Hall and tell the staff what you need.",
  "Submit your requirements for review.",
  "Pay any assessed fees at the Municipal Treasurer's Office.",
  "Receive your document, permit, or assistance from the office.",
];

const base = {
  head_name: "",
  head_title: "",
  hours: HOURS,
  phone: "",
  email: EMAIL,
  location: LOCATION,
  is_published: true,
};

export const defaultServices = [
  {
    ...base,
    slug: "public-employment-service",
    title: "Public Employment Service",
    short_description:
      "Information about job placement, referrals, and employment assistance.",
    icon: "employment",
    office_name: "Public Employment Service Office",
    acronym: "PESO",
    about:
      "The Public Employment Service Office (PESO) helps jobseekers, students, employers, and returning workers in Mabini connect through job referrals, career guidance, and employment programs.",
    services_offered: [
      "Job referral and placement",
      "Local and overseas employment information",
      "Special Program for Employment of Students (SPES)",
      "Job fairs and recruitment activities",
      "Career guidance and employment coaching",
      "Referral to livelihood and skills training",
      "Assistance for returning overseas workers",
    ],
    requirements: [
      "Valid ID",
      "Resume or bio-data",
      "Barangay clearance or proof of residency",
      "Recent 2x2 ID photos",
      "School documents (for student programs such as SPES)",
    ],
    steps: [
      "Visit the PESO and ask for the jobseeker registration form.",
      "Submit your resume and valid ID.",
      "Join a short interview or career guidance session.",
      "Receive job referrals, training, or program updates from the office.",
    ],
    sort_order: 1,
  },
  {
    ...base,
    slug: "engineering",
    title: "Engineering",
    short_description:
      "Information about building permits, infrastructure, and public works.",
    icon: "engineering",
    office_name: "Municipal Engineering Office",
    acronym: "MEO",
    about:
      "The Municipal Engineering Office plans, designs, and supervises municipal infrastructure projects, and processes building-related permits for construction within Mabini.",
    services_offered: [
      "Building permit processing",
      "Certificate of occupancy",
      "Fencing, excavation, and demolition permits",
      "Electrical, plumbing, and mechanical permits",
      "Line and grade, and site inspection",
      "Planning and supervision of municipal infrastructure",
      "Maintenance of roads, bridges, and public buildings",
    ],
    requirements: [
      "Accomplished application forms",
      "Proof of lot ownership or authority to build",
      "Barangay clearance",
      "Zoning or locational clearance",
      "Plans and specifications signed by licensed professionals",
      "Tax declaration and latest real property tax receipt",
    ],
    steps: [
      "Get the application forms from the Engineering Office.",
      "Submit the forms and plans for review.",
      "Pay the assessed fees at the Municipal Treasurer's Office.",
      "Receive your permit after inspection and approval.",
    ],
    sort_order: 2,
  },
  {
    ...base,
    slug: "civil-registrar",
    title: "Civil Registrar",
    short_description:
      "Information about civil registration services and requirements.",
    icon: "registrar",
    office_name: "Office of the Municipal Civil Registrar",
    acronym: "MCR",
    about:
      "The Municipal Civil Registrar records and keeps the civil registry documents of Mabini residents, including births, marriages, and deaths, and issues certified copies.",
    services_offered: [
      "Registration of birth, marriage, and death",
      "Delayed registration",
      "Application for marriage license",
      "Certified true copies of civil registry documents",
      "Correction of clerical errors and change of first name",
      "Annotation of civil registry documents",
    ],
    requirements: [
      "Valid ID of the applicant",
      "Accomplished application form",
      "Supporting documents for the request (for example hospital or midwife certificate)",
      "Payment of fees",
    ],
    steps: NOTE_STEPS,
    sort_order: 3,
  },
  {
    ...base,
    slug: "health-services",
    title: "Health Services",
    short_description: "Updates about local health programs and services.",
    icon: "health",
    office_name: "Municipal Health Office",
    acronym: "MHO",
    about:
      "The Municipal Health Office delivers basic health care and public health programs to the people of Mabini, from consultations and immunization to health education and disease prevention.",
    services_offered: [
      "Medical and dental consultation",
      "Immunization",
      "Maternal and child health care",
      "Family planning",
      "Nutrition programs",
      "Sanitary permits and health certificates",
      "Disease surveillance and prevention",
      "Health education campaigns",
    ],
    requirements: [
      "Valid ID or proof of residency",
      "Patient or health record, if available",
      "For health certificates: required medical tests and recent ID photos",
    ],
    steps: [
      "Go to the Municipal Health Office and register at the front desk.",
      "Wait for your turn and see the health worker or doctor.",
      "Follow the advice, treatment, or referral given.",
      "Return for follow-up visits when scheduled.",
    ],
    sort_order: 4,
  },
  {
    ...base,
    slug: "social-welfare",
    title: "Social Welfare",
    short_description:
      "Information about social assistance and community welfare programs.",
    icon: "welfare",
    office_name: "Municipal Social Welfare and Development Office",
    acronym: "MSWDO",
    about:
      "The Municipal Social Welfare and Development Office supports families and vulnerable sectors in Mabini through assistance programs, social services, and community welfare activities.",
    services_offered: [
      "Assistance to individuals and families in crisis",
      "Senior citizen, PWD, and solo parent ID processing",
      "Child protection and day care services",
      "Support for Pantawid Pamilyang Pilipino Program beneficiaries",
      "Burial, medical, and financial assistance",
      "Women and family welfare programs",
      "Relief coordination during disasters",
    ],
    requirements: [
      "Valid ID",
      "Barangay certificate of indigency",
      "Medical certificate or hospital bill (for medical assistance)",
      "Death certificate (for burial assistance)",
    ],
    steps: [
      "Visit the MSWDO and tell the staff the assistance you need.",
      "Fill out the application form and submit your requirements.",
      "Wait for the interview and assessment by the social worker.",
      "Receive the approved assistance or referral.",
    ],
    sort_order: 5,
  },
  {
    ...base,
    slug: "business-permits-and-licensing",
    title: "Business Permits and Licensing",
    short_description:
      "Information about business permit applications and renewals.",
    icon: "business",
    office_name: "Business Permits and Licensing Office",
    acronym: "BPLO",
    about:
      "The Business Permits and Licensing Office processes new business permits, renewals, and closures so that businesses in Mabini can operate legally.",
    services_offered: [
      "New business permit application",
      "Business permit renewal",
      "Retirement or closure of business",
      "Mayor's permit",
      "Assessment of business taxes and fees",
      "Coordination of business inspections",
    ],
    requirements: [
      "DTI, SEC, or CDA registration",
      "Barangay business clearance",
      "Community tax certificate (cedula)",
      "Zoning or locational clearance",
      "Sanitary permit",
      "Fire safety inspection certificate",
      "Lease contract or proof of ownership of the business place",
      "Previous year's permit and payment receipts (for renewal)",
    ],
    steps: [
      "Get and fill out the application form at the BPLO.",
      "Submit your requirements for evaluation and assessment.",
      "Pay the assessed taxes and fees at the Municipal Treasurer's Office.",
      "Claim your Mayor's permit from the BPLO.",
    ],
    sort_order: 6,
  },
  {
    ...base,
    slug: "agriculture",
    title: "Agriculture",
    short_description:
      "Information about farming programs, assistance, and agricultural services.",
    icon: "agriculture",
    office_name: "Municipal Agriculture Office",
    acronym: "MAO",
    about:
      "The Municipal Agriculture Office supports farmers, livestock raisers, and fisherfolk in Mabini with technical assistance, farm inputs, and links to national agriculture programs.",
    services_offered: [
      "Registration of farmers and fisherfolk",
      "Distribution of seeds, fertilizers, and farm inputs",
      "Technical assistance and farmer trainings",
      "Livestock and veterinary services",
      "Pest and disease advisories",
      "Referral to Department of Agriculture programs and crop insurance",
    ],
    requirements: [
      "Valid ID",
      "Proof of farm ownership or tenancy",
      "Barangay certification",
      "Accomplished registration form",
    ],
    steps: [
      "Visit the Municipal Agriculture Office.",
      "Register or update your farmer or fisherfolk record.",
      "Apply for the program or assistance you need.",
      "Receive inputs, training schedules, or referrals from the office.",
    ],
    sort_order: 7,
  },
  {
    ...base,
    slug: "other-offices",
    title: "Others",
    short_description: "Information about other municipal offices and services.",
    icon: "others",
    office_name: "Other Municipal Offices",
    acronym: "LGU",
    about:
      "Find the other offices of the Municipality of Mabini and what each one does. Visit the Municipal Hall or contact the office you need.",
    services_offered: [
      "Office of the Municipal Mayor",
      "Office of the Vice Mayor and Sangguniang Bayan Secretariat",
      "Municipal Treasurer's Office",
      "Municipal Assessor's Office",
      "Municipal Accountant's Office",
      "Municipal Budget Office",
      "Municipal Planning and Development Office",
      "Human Resource Management Office",
      "Municipal Disaster Risk Reduction and Management Office",
    ],
    requirements: [
      "Valid ID",
      "Documents related to your request",
    ],
    steps: [
      "Go to the Municipal Hall and ask for the office you need.",
      "Tell the staff about your request and submit your documents.",
      "Pay any fees at the Municipal Treasurer's Office, if required.",
      "Receive your document, service, or answer.",
    ],
    sort_order: 8,
  },
];
