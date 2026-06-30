import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import { LanguageProvider } from "./context/LanguageContext";
import { NotificationProvider } from "./context/NotificationContext";
import { useState, useRef, lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Stats from "./components/Stats";
import UploadSection from "./components/UploadSection";
import Results from "./components/Results";
import Footer from "./components/Footer";
import AIChatbot from "./components/AIChatbot";
import UpdateDetector from "./components/UpdateDetector";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import OfflineBanner from "./components/OfflineBanner";

// Lazy-loaded pages for code splitting
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Profile = lazy(() => import("./pages/Profile"));
const History = lazy(() => import("./pages/History"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Compare = lazy(() => import("./pages/Compare"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Forum = lazy(() => import("./pages/Forum"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/20 flex items-center justify-center">
            <span className="text-cyan-400 text-lg font-black">TC</span>
          </div>
          <div className="absolute -inset-2 rounded-3xl border-2 border-transparent border-t-cyan-500 border-r-cyan-500/30 animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-white text-sm font-semibold">ThreadCounty</p>
          <p className="text-slate-500 text-xs mt-0.5 animate-pulse">Loading…</p>
        </div>
      </div>
    </div>
  );
}

function Home() {
  const [result, setResult] = useState(null);
  const resultsRef = useRef(null);

  return (
    <div className="bg-slate-950 text-white min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <Stats />
      <UploadSection setResult={setResult} resultsRef={resultsRef} />
      <div ref={resultsRef}>
        <Results result={result} />
      </div>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <NotificationProvider>
            <OfflineBanner />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/results" element={<Results />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/history" element={<History />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/compare" element={<Compare />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/forum" element={<Forum />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Routes>
            </Suspense>
            <AIChatbot />
            <UpdateDetector />
            <PWAInstallPrompt />
          </NotificationProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
