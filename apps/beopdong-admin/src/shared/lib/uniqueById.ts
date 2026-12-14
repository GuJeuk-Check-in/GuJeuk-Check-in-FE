export const uniqueById = <Item extends { readonly id: number | string }>(items: readonly Item[]) =>
  Array.from(new Map(items.map((item) => [item.id, item])).values());
