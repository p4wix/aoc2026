export const sum = (values) => values.reduce((a, b) => a + b, 0);

export const product = (values) => values.reduce((a, b) => a * b, 1);

/** Always non-negative, unlike the % operator. */
export const mod = (n, m) => ((n % m) + m) % m;

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export const lcm = (a, b) => (a === 0 || b === 0 ? 0 : Math.abs((a / gcd(a, b)) * b));
