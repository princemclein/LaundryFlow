export function getPublicTrackingUrl(trackingNumber, origin = window.location.origin) {
  return `${origin}/track/${encodeURIComponent(trackingNumber)}`;
}
