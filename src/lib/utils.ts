export { cn } from "cn"

type PriceLike = {
  priceEstimate: { amount: number; currency: string };
};

export function formatGiftPrice(price: PriceLike): string {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.priceEstimate.currency,
  });
  return `≈ ${formatter.format(price.priceEstimate.amount)}`;
}
