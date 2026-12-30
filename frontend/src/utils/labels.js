export const EMPLOYMENT_TYPES = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  internship: "Internship",
  contract: "Contract",
};

export const STATUS_LABELS = {
  applied: "Applied",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview_scheduled: "Interview scheduled",
  selected: "Selected",
  rejected: "Rejected",
};

// Decides which buttons the recruiter sees. The backend checks the same rule again
// in applicationStatus.js, because anyone can call an API without our buttons.
export const NEXT_STATUSES = {
  applied: ["under_review"],
  under_review: ["shortlisted", "rejected"],
  shortlisted: ["interview_scheduled", "rejected"],
  interview_scheduled: ["selected", "rejected"],
  selected: [],
  rejected: [],
};

export const experienceLabel = (years) =>
  years === 0 ? "Freshers welcome" : `${years}+ ${years === 1 ? "year" : "years"}`;

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const homeFor = (user) => (user.role === "recruiter" ? "/recruiter/jobs" : "/jobs");
