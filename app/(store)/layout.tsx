import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NoticeBar from "@/components/NoticeBar";
import SupportFab from "@/components/SupportFab";
import MobileNav from "@/components/MobileNav";

/** Storefront chrome: header + footer around every public page.
 *  The outer padding keeps the footer clear of the fixed bottom nav. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] pb-20">
      <Header />
      <NoticeBar />
      <main className="flex-1">{children}</main>
      <Footer />
      <SupportFab />
      <MobileNav />
    </div>
  );
}
