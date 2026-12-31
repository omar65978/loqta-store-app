export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="adminbody">{children}</div>;
}
