/* eslint-disable @next/next/no-img-element */
export function ProductImage({
  src,
  name,
  loading = "lazy",
}: {
  src: string | null;
  name: string;
  loading?: "lazy" | "eager";
}) {
  if (src) return <img src={src} alt={name} loading={loading} />;
  const letter = name.trim().charAt(0) || "ل";
  return (
    <span className="imgfallback" aria-hidden="true">
      {letter}
    </span>
  );
}
