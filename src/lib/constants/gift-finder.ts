export const RELATIONSHIP_OPTIONS = [
  "Partner",
  "Spouse",
  "Friend",
  "Sibling",
  "Parent",
  "Child",
  "Coworker",
  "Teacher",
  "Other",
] as const;

export const INTEREST_SUGGESTIONS = [
  "Coffee",
  "Cooking",
  "Reading",
  "Gaming",
  "Hiking",
  "Music",
  "Art",
  "Tech",
  "Fitness",
  "Travel",
  "Movies",
  "Gardening",
] as const;

export const CURRENCY_OPTIONS = ["USD", "EUR", "GBP", "PKR"] as const;

export const BUDGET_LIMITS = {
  min: 0,
  max: 100_000,
  defaultMin: 25,
  defaultMax: 75,
} as const;
