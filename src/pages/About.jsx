import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Cpu, Globe, Layers, Shield, Users, Zap, Code2, Mail } from "lucide-react";

const timeline = [
  { year: "2023", title: "Idea Born", desc: "ThreadCounty started as a research project to automate textile quality analysis." },
  { year: "2024 Q1", title: "Prototype", desc: "First working AI model trained on 50,000+ fabric samples achieving 89% accuracy." },
  { year: "2024 Q3", title: "Beta Launch", desc: "100 beta users in textile industry onboarded. Positive feedback drove rapid iteration." },
  { year: "2025", title: "Public Launch", desc: "Full public launch with free tier, attracting 5,000+ users in the first 3 months." },
  { year: "2026", title: "Enterprise", desc: "Enterprise plans launched. Partnerships with 3 leading textile manufacturers signed." },
];

const techStack = [
  { name: "React + Vite", icon: <Zap size={22} className="text-cyan-400" />, desc: "Fast, modern frontend" },
  { name: "Supabase", icon: <Shield size={22} className="text-green-400" />, desc: "Auth & database" },
  { name: "AI / ML Models", icon: <Cpu size={22} className="text-purple-400" />, desc: "Fabric pattern recognition" },
  { name: "Tailwind CSS", icon: <Layers size={22} className="text-pink-400" />, desc: "Responsive UI design" },
  { name: "jsPDF", icon: <Globe size={22} className="text-yellow-400" />, desc: "Report generation" },
  { name: "React Router", icon: <Users size={22} className="text-blue-400" />, desc: "Navigation & routing" },
];

function About() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <span className="inline-block bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-4 py-1 rounded-full text-sm font-medium mb-4">
          About Us
        </span>
        <h1 className="text-5xl font-bold mb-4">
          Redefining <span className="text-cyan-400">Textile Analysis</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          ThreadCounty is an AI-powered platform that brings precision fabric analysis
          to designers, manufacturers, and researchers worldwide.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="py-12 px-4 max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
        <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-cyan-500/40 transition-all duration-300">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center mb-4">
            <Zap className="text-cyan-400" size={24} />
          </div>
          <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
          <p className="text-slate-400 leading-relaxed">
            To democratize access to professional-grade textile analysis by making AI-powered
            fabric recognition fast, accurate, and accessible to every creator — from independent
            designers to large-scale manufacturers.
          </p>
        </div>
        <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 hover:border-purple-500/40 transition-all duration-300">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
            <Globe className="text-purple-400" size={24} />
          </div>
          <h2 className="text-2xl font-bold mb-3">Our Vision</h2>
          <p className="text-slate-400 leading-relaxed">
            A future where every textile decision is backed by real data — reducing waste,
            improving quality, and enabling sustainable production practices across the
            global fashion and manufacturing industry.
          </p>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-12 px-4 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-6">Our Story</h2>
        <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 text-slate-400 leading-relaxed space-y-4">
          <p>
            ThreadCounty was born out of frustration. Our founders — textile engineers and
            machine learning researchers — were tired of relying on slow, expensive, and
            often inaccurate manual fabric inspections.
          </p>
          <p>
            In 2023, the team set out to solve this with computer vision. After months of
            training models on thousands of fabric samples, they achieved breakthrough accuracy
            in classifying weave patterns, thread density, and fabric quality.
          </p>
          <p>
            Today, ThreadCounty serves thousands of professionals across fashion, manufacturing,
            and textile research — turning a photo of fabric into a detailed, actionable
            AI analysis report in seconds.
          </p>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-12 px-4 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-10">Our Journey</h2>
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-700" />
          <div className="space-y-8">
            {timeline.map((item, i) => (
              <div key={i} className="flex gap-6 pl-2">
                <div className="relative z-10 w-10 h-10 rounded-full bg-cyan-500/20 border-2 border-cyan-500 flex items-center justify-center shrink-0 mt-1">
                  <span className="text-cyan-400 text-xs font-bold">{i + 1}</span>
                </div>
                <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 flex-1">
                  <span className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">{item.year}</span>
                  <h3 className="text-white font-bold mt-1 mb-1">{item.title}</h3>
                  <p className="text-slate-400 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-12 px-4 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-10">Technology Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {techStack.map((t) => (
            <div
              key={t.name}
              className="bg-slate-900 rounded-xl p-5 border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                {t.icon}
              </div>
              <div>
                <h4 className="font-semibold text-white text-sm">{t.name}</h4>
                <p className="text-slate-500 text-xs mt-0.5">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Founder */}
      <section className="py-12 px-4 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-10">Meet the Founder</h2>
        <div className="flex justify-center">
          <div className="bg-slate-900 rounded-2xl p-10 text-center border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 hover:scale-105 max-w-md w-full shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-bold mx-auto mb-5 shadow-lg shadow-cyan-500/30">
              HM
            </div>
            <h4 className="text-2xl font-bold text-white">Harshwardhan Misal</h4>
            <p className="text-cyan-400 font-semibold text-sm mt-1 mb-4">Founder & Full Stack Developer</p>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Engineering student passionate about Artificial Intelligence, Computer Vision,
              Machine Learning and Full Stack Development. Creator of ThreadCounty, an
              AI-powered textile fabric analysis platform.
            </p>
            <div className="flex justify-center gap-3">
              <a
                href="https://www.linkedin.com/in/harshwardhanmisal"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/40 transition-all duration-300 px-4 py-2 rounded-xl text-sm font-medium text-slate-300"
              >
                <Globe size={15} />
                LinkedIn
              </a>
              <a
                href="https://github.com/harshmisal07"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/40 transition-all duration-300 px-4 py-2 rounded-xl text-sm font-medium text-slate-300"
              >
                <Code2 size={15} />
                GitHub
              </a>
              <a
                href="mailto:misalharsh07@gmail.com"
                className="flex items-center gap-2 bg-slate-800 hover:bg-cyan-500/20 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/40 transition-all duration-300 px-4 py-2 rounded-xl text-sm font-medium text-slate-300"
              >
                <Mail size={15} />
                Email
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default About;
