/** Editorial section marker: index number plus a hairline, optionally followed by a label. */
export default function SectionMark({ n, label }: { n: string; label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="eyebrow tnum !text-accent">{n}</span>
      {label && <span className="eyebrow">{label}</span>}
      <span aria-hidden className="h-px flex-1 bg-rule" />
    </div>
  );
}
