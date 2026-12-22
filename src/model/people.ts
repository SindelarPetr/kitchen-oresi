/** The two people living here, with their real heights in mm. */
export const PEOPLE = {
  man: { label: "Man", height: 1840 },
  woman: { label: "Woman", height: 1750 },
} as const;

export type PersonId = keyof typeof PEOPLE;

export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[];
