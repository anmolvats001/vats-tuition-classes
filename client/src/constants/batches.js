export const TRACKS = [
  "Dec 25 Rapid Board Batch",
  "April New Session"
];

export const BATCH_CATALOG = {
  "Dec 25 Rapid Board Batch": {
    "Class 10": ["Mathematics", "Science"],
    "Class 12": ["Chemistry"]
  },
  "April New Session": {
    "Class 1–8": ["All Subjects"],
    "Class 9": ["Mathematics", "Science"],
    "Class 10": ["Mathematics", "Science"],
    "Class 11": ["Chemistry"],
    "Class 12": ["Chemistry"],
    "College/Coding": [
      "Computer Science",
      "DSA",
      "Web Development",
      "Java & Spring Boot"
    ]
  }
};

export const ALL_CLASSES = [
  "Class 1–8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
  "College/Coding"
];

export const INSTITUTE_INFO = {
  name: "Vats Tuition Classes",
  locality: "Bhrampuri, Modinagar",
  address: "242/2, Fafrana Rd, Bhrampuri, Modinagar, Uttar Pradesh 201204",
  mapsUrl: "https://maps.app.goo.gl/vJZV6WNHeLsQKu1S6",
  hours: "Mon–Sat: 3:00 PM – 8:30 PM",
  teachers: {
    anmol: {
      name: "Anmol Vats",
      phone: "7983704504",
      whatsapp: "917983704504",
      experience: "4 Years Teaching Experience"
    },
    nitisha: {
      name: "Nitisha Vats",
      phone: "9389525789",
      whatsapp: "919389525789",
      experience: "More Than 5 Years Teaching Experience"
    }
  }
};

export function getTeacherForClass(studentClass) {
  if (studentClass === "Class 1–8") {
    return INSTITUTE_INFO.teachers.nitisha;
  }
  return INSTITUTE_INFO.teachers.anmol;
}

export function formatDateIN(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function formatRupees(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}
