import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Homepage from "./pages/Homepage";
import About from "./pages/About";
import Division from "./pages/Division";
import Products from "./pages/Products";
import Partnerships from "./pages/Partnerships";
import News from "./pages/News";
import NewsArticle from "./pages/NewsArticle";
import ContactUs from "./pages/ContactUs";
import AdminContacts from "./pages/AdminContacts";
import CoreMatrixLanding from "./pages/CoreMatrixLanding";
import RespondrPrivacy from "./pages/RespondrPrivacy";
import RespondrDeleteAccount from "./pages/RespondrDeleteAccount";
import RespondrLanding from "./pages/RespondrLanding";
import RespondrFaq from "./pages/RespondrFaq";
import RespondrDemo from "./pages/RespondrDemo";
import TavelinkLanding from "./pages/TavelinkLanding";
import Lenis from "lenis"
import { Suspense, lazy, useEffect } from "react";

// Loaded only on the Plans page, so the rest of the site stays light.
const RespondrPlans = lazy(() => import("./pages/RespondrPlans"));
const RespondrLive = lazy(() => import("./pages/RespondrLive"));

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.6, // Higher = slower/smoother
      smoothWheel: true,
      wheelMultiplier: 0.8, // Lower = slower wheel scrolling
      touchMultiplier: 1,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/about" element={<About />} />
            <Route path="/division" element={<Division />} />
            <Route path="/products" element={<Products />} />
            <Route path="/partnerships" element={<Partnerships />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:slug" element={<NewsArticle />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/corematrix" element={<CoreMatrixLanding />} />
            <Route path="/admin/contacts" element={<AdminContacts />} />
            <Route path="/respondralert" element={<RespondrLanding />} />
            <Route path="/tavelink" element={<TavelinkLanding />} />
            <Route path="/respondralert/faq" element={<RespondrFaq />} />
            <Route path="/respondralert/demo" element={<RespondrDemo />} />
            <Route path="/respondralert/plans" element={<Suspense fallback={null}><RespondrPlans /></Suspense>} />
            <Route path="/respondr/privacy" element={<RespondrPrivacy />} />
            <Route path="/respondr/delete-account" element={<RespondrDeleteAccount />} />
            {/* Same pages under the app's name (Steve, 26 Dec 2026). The /respondr/ addresses stay: Google Play links to them. */}
            <Route path="/respondralert/privacy" element={<RespondrPrivacy />} />
            <Route path="/respondralert/delete-account" element={<RespondrDeleteAccount />} />
            {/* Live location from an SOS alert's SMS or email. */}
            <Route path="/r/:token" element={<Suspense fallback={null}><RespondrLive /></Suspense>} />
            <Route path="/respondralert/live/:token" element={<Suspense fallback={null}><RespondrLive /></Suspense>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
