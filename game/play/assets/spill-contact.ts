/** Main-body contact measured independently from foreground crumbs and loose contents. */
const CONTACT_INSETS: Readonly<Record<string, number>> = {
  'pantry-tin-opened': 5,
  'study-pen-cup-spilled': 4,
  'trash-bin-spilled': 3,
  'bedroom-basket-spilled': 6,
};

export function spillContactInset(texture: string) {
  return CONTACT_INSETS[texture] ?? 0;
}

/** Pot material contact at the existing −80° pose; foliage may extend in front. */
const TIPPED_POT_INSETS: Readonly<Record<string, number>> = {
  'catgrass-intact': 9.09,
  'catgrass-bitten': 5.33,
  'herb-basil-intact': 10.42,
  'herb-basil-bitten': 9.26,
  'herb-parsley-intact': 10.74,
  'herb-parsley-bitten': 10.74,
  'herb-mint-intact': 9.35,
  'herb-mint-bitten': 9.67,
  'bedroom-spiderplant-intact': 12.19,
  'bedroom-spiderplant-bitten': 10.89,
};

export function plantTipContactInset(texture: string) {
  return TIPPED_POT_INSETS[texture] ?? 0;
}
