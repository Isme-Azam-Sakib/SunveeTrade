/**
 * Flaticon Uicons class wrapper. Pass the full class stem, e.g. `fi-rr-envelope`
 * or `fi-brands-facebook`.
 */
export function Icon({
  name,
  className,
}: {
  name: `fi-rr-${string}` | `fi-brands-${string}`;
  className?: string;
}) {
  return (
    <i
      className={["fi", name, className].filter(Boolean).join(" ")}
      aria-hidden="true"
    />
  );
}
