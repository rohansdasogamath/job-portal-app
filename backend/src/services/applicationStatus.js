// The recruitment rules, in one place. Each status lists the steps allowed after it.
export const TRANSITIONS = {
  applied: ["under_review"],
  under_review: ["shortlisted", "rejected"],
  shortlisted: ["interview_scheduled", "rejected"],
  interview_scheduled: ["selected", "rejected"],
  selected: [], // final
  rejected: [], // final
};

export const STATUSES = Object.keys(TRANSITIONS);

export function canMove(from, to) {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
