import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

/** Public pages: site navbar and footer. Dashboards use their own sidebar layout. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
