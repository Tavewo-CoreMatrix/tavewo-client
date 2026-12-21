// A QR code that opens a product on a phone (Steve, 21 Dec 2026), with the
// same picture as a PNG to download for flyers and posters.
export default function QrCard({ name, svg, png, caption, className = "" }) {
  return (
    <div className={`inline-flex items-center gap-4 rounded-2xl bg-white p-4 text-left text-ink shadow-lg ${className}`}>
      <img src={svg} alt={`QR code: ${caption}`} width="120" height="120" className="h-28 w-28 md:h-32 md:w-32" />
      <div className="max-w-[12rem]">
        <p className="font-extrabold">Scan with your phone</p>
        <p className="mt-1 text-sm text-slate-600">{caption}</p>
        <a href={png} download={`${name}-qr-code.png`} className="mt-2 inline-block text-sm font-semibold text-brand underline underline-offset-4">
          Download QR code
        </a>
      </div>
    </div>
  );
}
