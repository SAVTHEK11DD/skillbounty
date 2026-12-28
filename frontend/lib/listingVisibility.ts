// Hide the first four test bounties on this deployment from marketplace views.
// Reset this limit when switching to a new contract deployment.
export const hiddenBountyIdLimit = 4;

export function isVisibleBounty(id: string) {
  return Number(id) >= hiddenBountyIdLimit;
}
