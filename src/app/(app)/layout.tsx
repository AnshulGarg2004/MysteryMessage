import Navbar from "@/components/Navbar";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Only app pages render the navbar; auth pages are unaffected
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
