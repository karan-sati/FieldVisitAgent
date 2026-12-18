import NetInfo from '@react-native-community/netinfo';

// Replace this adapter with fetch('/visits', ...) when a backend is available.
// The visit id acts as an idempotency key, so repeating a request is safe.
const acceptedVisits = new Map();

export async function syncVisit(visit) {
  if (acceptedVisits.has(visit.id)) return acceptedVisits.get(visit.id);

  const network = await NetInfo.fetch();
  if (!network.isConnected || network.isInternetReachable === false) {
    throw new Error('Internet connection was lost before sync completed.');
  }

  await new Promise(resolve => setTimeout(resolve, 350));
  const receipt = {id: visit.id, accepted: true};
  acceptedVisits.set(visit.id, receipt);
  return receipt;
}
