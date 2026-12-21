export const securityPlans = {
  monthly: { name: 'Monthly Plan', duration: '1 Month', price: 3000 },
  quarterly: { name: 'Quarterly Plan', duration: '3 Months', price: 9000 },
  'half-yearly': {
    name: 'Half-Yearly Plan',
    duration: '6 Months',
    price: 18000,
  },
  annual: { name: 'Annual Plan', duration: '12 Months', price: 36000 },
} as const;
export type PlanId = keyof typeof securityPlans;
export const formatRupees = (value: number) =>
  `₹${value.toLocaleString('en-IN')}`;
