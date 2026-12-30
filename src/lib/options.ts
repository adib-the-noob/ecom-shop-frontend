type Variant = { id: string; name: string; forSale: unknown[] };

const partsOf = (variant: Variant) => variant.name.split(" / ");

/**
 * What to choose from: [{ name: "Color", values: ["Blue", "Red"] }]. The backend names a variant after its attributes in
 * the same order, like "Red / M". Empty for a product with one variant without a name.
 */
export function optionGroups(attributes: { name: string; hasStock: boolean }[], variants: Variant[]) {
  if (variants.length === 1 && !variants[0].name) return [];
  const names = attributes.filter((attribute) => attribute.hasStock).map((attribute) => attribute.name);
  // A value with " / " in it can't be split, so then each variant is one choice.
  if (!names.length || variants.some((variant) => partsOf(variant).length !== names.length))
    return [{ name: "Option", values: variants.map((variant) => variant.name), isWhole: true }];
  return names.map((name, index) => ({
    name,
    values: [...new Set(variants.map((variant) => partsOf(variant)[index]))],
    isWhole: false,
  }));
}

/** Whether a variant has this value in this group. */
export const hasValue = (variant: Variant, group: { isWhole: boolean }, index: number, value: string) =>
  group.isWhole ? variant.name === value : partsOf(variant)[index] === value;

/** The variant for sale with the chosen value that keeps most of the other choices. */
export function pick<V extends Variant>(
  variants: V[],
  groups: { isWhole: boolean }[],
  current: V | undefined,
  index: number,
  value: string,
) {
  const kept = (variant: V) =>
    current && !groups[index].isWhole
      ? partsOf(variant).filter((part, at) => part === partsOf(current)[at]).length
      : 0;
  return variants
    .filter((variant) => variant.forSale.length && hasValue(variant, groups[index], index, value))
    .reduce<V | undefined>((best, variant) => (best && kept(best) >= kept(variant) ? best : variant), undefined);
}
