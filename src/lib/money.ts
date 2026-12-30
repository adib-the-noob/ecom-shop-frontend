/** An error whose message is safe and useful to show in the form. */
export class UserError extends Error {}

// en-IN gives the lakh grouping used in Bangladesh: ৳1,20,000, and ৳99.50 only when there are poisha.
export const taka = (poisha: number) =>
  `৳${(poisha / 100).toLocaleString("en-IN", { minimumFractionDigits: poisha % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** "99.50" from the backend becomes 9950, because the pages count in whole numbers. */
export const units = (value: string) => Math.round(Number(value) * 100);

/** "01712-345678" becomes "+8801712345678". */
export function mobile(value: string) {
  const match = value.replace(/[\s-]/g, "").match(/^(?:\+?88)?(01[3-9]\d{8})$/);
  if (!match) throw new UserError("Enter a mobile number like 01712345678.");
  return `+88${match[1]}`;
}
