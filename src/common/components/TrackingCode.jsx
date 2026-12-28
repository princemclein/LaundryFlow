import { QRCodeSVG } from 'qrcode.react';
import { getPublicTrackingUrl } from '../../utils/trackingUrl';

export default function TrackingCode({ number }) {
  const url = getPublicTrackingUrl(number);
  return (
    <a href={url} aria-label={`Track order ${number}`} className="inline-block shrink-0">
      <QRCodeSVG value={url} marginSize={4} size={144} />
    </a>
  );
}
