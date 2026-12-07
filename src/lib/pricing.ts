export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_FEE = 15;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function calculateOrderTotals(subtotal: number): {
  subtotal: number;
  shippingFee: number;
  total: number;
} {
  const roundedSubtotal = Number(subtotal.toFixed(2));
  const shippingFee = calculateShippingFee(roundedSubtotal);
  const total = Number((roundedSubtotal + shippingFee).toFixed(2));
  return {
    subtotal: roundedSubtotal,
    shippingFee,
    total,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
