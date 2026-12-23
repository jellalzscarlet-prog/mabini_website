
import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Mayor from "./pages/Mayor.jsx";
import ViceMayor from "./pages/ViceMayor.jsx";
import Officials from "./pages/Officials.jsx";
import Members from "./pages/Members.jsx";
import Procurement from "./pages/Procurement.jsx";
import NewsArticle from "./pages/NewsArticle.jsx";
import ServicePage from "./pages/ServicePage.jsx";

import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminGuard from "./pages/admin/AdminGuard.jsx";
import ManageNews from "./pages/admin/ManageNews.jsx";
import ManageOfficials from "./pages/admin/ManageOfficials.jsx";
import ManageProcurement from "./pages/admin/ManageProcurement.jsx";
import ManagePlaces from "./pages/admin/ManagePlaces.jsx";
import ManageHero from "./pages/admin/ManageHero.jsx";
import ManageServices from "./pages/admin/ManageServices.jsx";

export default function App() {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (location.pathname === "/" && location.hash) {
      const id = location.hash.replace("#", "");

      setTimeout(() => {
        const section = document.getElementById(id);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } else if (location.pathname !== "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      {!isAdminRoute && <Header />}

      <div className="page-content">
        <Routes>
          {/* Public Website */}
          <Route path="/" element={<Home />} />
          <Route path="/news/:id" element={<NewsArticle />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/mayor" element={<Mayor />} />
          <Route path="/vice-mayor" element={<ViceMayor />} />
          <Route path="/officials" element={<Officials />} />
          <Route path="/members" element={<Members />} />
          <Route path="/procurement" element={<Procurement />} />

          {/* Old Procurement Plan / Bids links now go to the main page */}
          <Route
            path="/procurement/*"
            element={<Navigate to="/procurement" replace />}
          />

          {/* CMS Login */}
          <Route path="/admin" element={<AdminLogin />} />

          {/* CMS Dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminGuard>
                <AdminDashboard />
              </AdminGuard>
            }
          />

          {/* CMS Management Pages */}
          <Route
            path="/admin/news"
            element={
              <AdminGuard>
                <ManageNews />
              </AdminGuard>
            }
          />

          <Route
            path="/admin/officials"
            element={
              <AdminGuard>
                <ManageOfficials />
              </AdminGuard>
            }
          />

          <Route
            path="/admin/procurement"
            element={
              <AdminGuard>
                <ManageProcurement />
              </AdminGuard>
            }
          />

          <Route
            path="/admin/places"
            element={
              <AdminGuard>
                <ManagePlaces />
              </AdminGuard>
            }
          />

          <Route
            path="/admin/hero"
            element={
              <AdminGuard>
                <ManageHero />
              </AdminGuard>
            }
          />

          <Route
            path="/admin/services"
            element={
              <AdminGuard>
                <ManageServices />
              </AdminGuard>
            }
          />

          <Route path="*" element={<Home />} />
        </Routes>

        {!isAdminRoute && <Footer />}
      </div>
    </>
  );
}
