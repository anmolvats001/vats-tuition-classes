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

export const TEACHER_CONTACTS = {
  nitisha: {
    name: "Nitisha Vats",
    phone: "9389525789",
    whatsapp: "919389525789"
  },
  anmol: {
    name: "Anmol Vats",
    phone: "7983704504",
    whatsapp: "917983704504"
  }
};

export function validateTrackClassSubjects(track, studentClass, subjects) {
  if (!TRACKS.includes(track)) {
    return "Invalid track selected";
  }
  const allowedClasses = Object.keys(BATCH_CATALOG[track]);
  if (!allowedClasses.includes(studentClass)) {
    if (track === "Dec 25 Rapid Board Batch") {
      return "Dec 25 Rapid Board Batch is strictly for Class 10 and Class 12 only";
    }
    return "Invalid class selected for the chosen track";
  }
  if (!Array.isArray(subjects) || subjects.length === 0) {
    return "Select at least one subject or batch";
  }
  const allowedSubjects = BATCH_CATALOG[track][studentClass];
  const invalidSubject = subjects.find((s) => !allowedSubjects.includes(s));
  if (invalidSubject) {
    return `Invalid subject "${invalidSubject}" for ${studentClass} in ${track}`;
  }
  return null;
}

export function getTeacherContactForClass(studentClass) {
  if (studentClass === "Class 1–8") {
    return TEACHER_CONTACTS.nitisha;
  }
  return TEACHER_CONTACTS.anmol;
}
