/** An illustrative home loan for the calculator case study. */
export const loan = {principal: 500_000, rate: 4, years: 35} as const;

export type Year = {year: number; principal: number; interest: number; balance: number};

export function repay(extra: number) {
  const {principal, rate, years} = loan;
  const monthlyRate = rate / 1200;
  const instalment = (principal * monthlyRate) / (1 - (1 + monthlyRate) ** (-years * 12));
  const schedule: Year[] = [];
  let balance: number = principal;
  let months = 0;
  let interestTotal = 0;
  while (balance > 0.005 && months < years * 12) {
    if (months % 12 === 0) schedule.push({year: schedule.length + 1, principal: 0, interest: 0, balance: 0});
    const interest = balance * monthlyRate;
    const paid = Math.min(balance, instalment + extra - interest);
    balance -= paid;
    interestTotal += interest;
    months++;
    const current = schedule[schedule.length - 1];
    current.principal += paid;
    current.interest += interest;
    current.balance = Math.max(0, balance);
  }
  return {schedule, months, interest: interestTotal, instalment};
}
