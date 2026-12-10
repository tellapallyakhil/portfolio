"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  AnimatePresence,
} from "framer-motion";
import BlueprintRevealPhoto from "@/components/BlueprintRevealPhoto";
import SpiderWebCorners from "@/components/SpiderWebCorners";
import GitHubRepos from "@/components/GitHubRepos";

/* ═══════════════════════════════════
   📋  RESUME DATA
   ═══════════════════════════════════ */

const EDUCATION = {
  school: "Kalasalingam Academy of Research and Education",
  location: "Krishnankoil, Tamil Nadu",
  degree: "B.Tech, Computer Science and Engineering (AI/ML)",
  duration: "2023 – 2027",
  cgpa: "8.97",
};

const EXPERIENCE = [
  {
    role: "Full Stack Developer Intern",
    company: "Evercode",
    location: "Remote",
    date: "Jan 2026 – Present",
    points: [
      "Developed modular user interfaces for Mistnove using TypeScript, React.js, Next.js, and Tailwind CSS, with secure API integrations.",
      "Collaborated with backend teams to deliver scalable features for a multi-service platform.",
      "Contributed to modular component architecture to improve maintainability and development efficiency.",
    ],
  },
  {
    role: "Research Intern",
    company: "PhytoMaps",
    location: "Remote",
    date: "Jan 2026 – Present",
    points: [
      "Built an AI/ML pipeline for potato crop canopy analysis using spectral drone imagery for agricultural monitoring.",
      "Applied machine learning techniques for preprocessing, feature extraction, and model evaluation on remote sensing data.",
      "Processed and analyzed large-scale drone imagery datasets to extract vegetation patterns and support predictive analysis.",
    ],
  },
  {
    role: "Content Creator",
    company: "GDG On Campus KARE",
    location: "KARE",
    date: "Aug 2025 – Present",
    points: [
      "Developed structured technical content, documentation, and event materials for GDG On Campus activities.",
      "Collaborated with team members to organize and coordinate workshops, hackathons, and student developer programs.",
      "Hosted and supported developer events while contributing to the GDG Madurai developer community.",
    ],
  },
];

const PROJECTS = [
  {
    title: "Java DSA Mastery Platform",
    tag: "Full-Stack Learning System",
    desc: "A full-stack learning platform for structured DSA practice with company-wise questions, aptitude modules, spaced-repetition learning (1-4-7 method), flashcards, streak analytics, and a microservices-based architecture.",
    tech: ["TypeScript", "Next.js", "Supabase", "Tailwind CSS"],
    period: "Jan – Mar 2026",
    featured: true,
  },
  {
    title: "InstaMed",
    tag: "AI-Enabled Healthcare",
    desc: "Healthcare mobile app integrating pulse sensor monitoring with real-time data processing and AI-based symptom analysis using Gemini API.",
    tech: ["Flutter", "Firebase", "Gemini API", "IoT"],
    period: "Oct – Nov 2025",
    featured: false,
  },
  {
    title: "Fraud Detection System",
    tag: "Graph-Based Intelligence",
    desc: "Fraud intelligence platform detecting hidden fraud networks via transaction analysis, graph modeling with Cytoscape.js, and RAG-powered AI explanations.",
    tech: ["Next.js", "Supabase", "Cytoscape.js", "RAG", "Gemini API"],
    period: "Jan 2026",
    featured: false,
  },
];

const SKILLS = [
  { category: "Languages", items: ["Java (Proficient)", "Python", "SQL", "C", "TypeScript", "Dart"] },
  { category: "Frontend & Mobile", items: ["React.js", "Next.js", "Flutter", "Tailwind CSS"] },
  { category: "Backend & Data", items: ["Supabase", "Firebase", "Flask", "REST APIs"] },
  { category: "AI / ML", items: ["TensorFlow", "NumPy", "Pandas", "LangChain (RAG)"] },
  { category: "System Design", items: ["Scalable Systems", "API Design", "Microservices"] },
  { category: "Tools", items: ["Git", "GitHub"] },
];

const LANGUAGES = [
  { name: "English", level: "Fluent" },
  { name: "Telugu", level: "Native" },
  { name: "Hindi", level: "Intermediate" },
];

/* ═══════════════════════════════════
   🎬  ANIMATION
   ═══════════════════════════════════ */

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

function Reveal({ children, id, className = "" }: { children: React.ReactNode; id?: string; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.section ref={ref} id={id} className={`page-section ${className}`} initial="hidden" animate={inView ? "visible" : "hidden"}>
      {children}
    </motion.section>
  );
}

/* ═══════════════════════════════════
   PRELOADER
   ═══════════════════════════════════ */

const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => {
      setPct((p) => { if (p >= 100) { clearInterval(iv); setTimeout(onComplete, 350); return 100; } return p + 4; });
    }, 20);
    return () => clearInterval(iv);
  }, [onComplete]);

  return (
    <motion.div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center" style={{ background: "#080a10" }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <p className="text-xs font-semibold mb-4" style={{ color: "#ef4444", letterSpacing: "0.2em" }}>AKHIL KUMAR</p>
      <div className="w-40 h-px overflow-hidden" style={{ background: "rgba(59,130,246,0.22)" }}>
        <motion.div className="h-full" style={{ background: "#ef4444", width: `${pct}%` }} />
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════
   🎨  PAGE
   ═══════════════════════════════════ */

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      for (const id of ["home", "education", "experience", "projects", "repositories", "skills", "contact"]) {
        const el = document.getElementById(id);
        if (el) { const r = el.getBoundingClientRect(); if (r.top <= 200 && r.bottom > 200) { setActive(id); break; } }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const navItems = [
    { label: "About", href: "#home" },
    { label: "Education", href: "#education" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "GitHub", href: "#repositories" },
    { label: "Skills", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ];

  const featuredProject = PROJECTS.find((p) => p.featured)!;
  const otherProjects = PROJECTS.filter((p) => !p.featured);

  return (
    <>
      <AnimatePresence>{loading && <Preloader onComplete={() => setLoading(false)} />}</AnimatePresence>
      <div className="ambient" />
      <SpiderWebCorners />

      {!loading && (
        <>
          {/* NAV */}
          <nav className="topbar">
            <a href="#home" className="topbar-logo">akhil<em>.</em></a>
            <div className="topbar-links">
              {navItems.map((n) => (
                <a key={n.label} href={n.href} className={active === n.href.slice(1) ? "active" : ""}>{n.label}</a>
              ))}
            </div>
            <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
              {menuOpen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              )}
            </button>
          </nav>

          {/* MOBILE MENU OVERLAY */}
          <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
            {navItems.map((n) => (
              <a key={n.label} href={n.href} className={active === n.href.slice(1) ? "active" : ""} onClick={() => setMenuOpen(false)}>{n.label}</a>
            ))}
          </div>

          <main>
            {/* ── HERO — EDITORIAL SPLIT ── */}
            <section className="hero" id="home">
              <motion.div className="hero-left" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                <p className="hero-eyebrow">Available for Opportunities</p>
                <h1 className="hero-name">
                  <span className="hero-name-first">Tellapalli</span>
                  <span className="hero-name-last">Akhil Kumar</span>
                </h1>
                <div className="hero-rule" />
                <div className="hero-roles">
                  {["AI/ML Engineer", "Full-Stack Developer", "Research Intern"].map((r) => <span key={r}>{r}</span>)}
                </div>
                <div className="hero-cta">
                  <a href="#projects" className="btn-primary">
                    Selected Work
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </a>
                  <a href="#contact" className="btn-ghost">Say Hello</a>
                </div>
              </motion.div>

              <motion.div className="hero-right" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.35 }}>
                <BlueprintRevealPhoto src="/profile.jpeg" alt="Tellapalli Akhil Kumar" />
                <p className="hero-bio">
                  B.Tech Computer Science (AI &amp; ML) student passionate about building
                  intelligent systems that bridge high-performance ML pipelines and intuitive
                  digital platforms. Experienced across full-stack development, AI/ML research,
                  and developer community leadership.
                </p>
                <div className="hero-quick-facts">
                  <div className="quick-fact">
                    <p className="quick-fact-label">CGPA</p>
                    <p className="quick-fact-value">8.97</p>
                    <p className="quick-fact-sub">out of 10</p>
                  </div>
                  <div className="quick-fact">
                    <p className="quick-fact-label">Experience</p>
                    <p className="quick-fact-value">3</p>
                    <p className="quick-fact-sub">active roles</p>
                  </div>
                  <div className="quick-fact">
                    <p className="quick-fact-label">Projects</p>
                    <p className="quick-fact-value">3+</p>
                    <p className="quick-fact-sub">shipped</p>
                  </div>
                  <div className="quick-fact">
                    <p className="quick-fact-label">Languages</p>
                    <p className="quick-fact-value">6</p>
                    <p className="quick-fact-sub">programming</p>
                  </div>
                </div>
                <div className="hero-socials">
                  <a href="https://linkedin.com/in/tellapalli-akhil-kumar" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="LinkedIn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                  </a>
                  <a href="https://github.com/tellapallyakhil" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="GitHub">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                  </a>
                  <a href="mailto:tellapallyakhil89@gmail.com" className="social-icon" aria-label="Email">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  </a>
                </div>
              </motion.div>
            </section>

            {/* ── EDUCATION ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="education">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Education</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>Academic <span className="dim">Background</span></motion.h2>
              <motion.div className="edu-row" variants={fadeUp} custom={2}>
                <div className="edu-aside">
                  <p className="edu-aside-label">CGPA</p>
                  <p className="edu-aside-value">{EDUCATION.cgpa}</p>
                  <p className="edu-aside-sub">out of 10</p>
                </div>
                <div className="edu-main">
                  <h3 className="edu-school">{EDUCATION.school}</h3>
                  <p className="edu-degree">{EDUCATION.degree}</p>
                  <div className="edu-meta">
                    <div className="edu-meta-item"><p className="edu-meta-label">Duration</p><p className="edu-meta-val">{EDUCATION.duration}</p></div>
                    <div className="edu-meta-item"><p className="edu-meta-label">Location</p><p className="edu-meta-val">{EDUCATION.location}</p></div>
                  </div>
                </div>
              </motion.div>
            </Reveal>

            {/* ── EXPERIENCE ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="experience">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Experience</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>Professional <span className="dim">Journey</span></motion.h2>
              <div className="exp-list">
                {EXPERIENCE.map((exp, i) => (
                  <motion.div key={i} className="exp-entry" variants={fadeUp} custom={i + 2}>
                    <div className="exp-left">
                      <p className="exp-company-name">{exp.company}</p>
                      <p className="exp-date">{exp.date}</p>
                      <p className="exp-location">{exp.location}</p>
                    </div>
                    <div className="exp-right">
                      <h3 className="exp-role">{exp.role}</h3>
                      <ul className="exp-bullets">
                        {exp.points.map((pt, j) => <li key={j}>{pt}</li>)}
                      </ul>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Reveal>

            {/* ── PROJECTS — BENTO ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="projects">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Projects</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>Selected <span className="dim">Work</span></motion.h2>
              <motion.div className="bento-grid" variants={fadeUp} custom={2}>
                {/* Featured project spans full width */}
                <div className="bento-item bento-featured">
                  <div>
                    <p className="proj-eyebrow">{featuredProject.tag}</p>
                    <h3 className="proj-title">{featuredProject.title}</h3>
                    <p className="proj-desc">{featuredProject.desc}</p>
                  </div>
                  <div>
                    <div className="proj-tech">
                      {featuredProject.tech.map((t) => <span key={t}>{t}</span>)}
                    </div>
                    <p className="proj-period">{featuredProject.period}</p>
                  </div>
                </div>

                {/* Other projects */}
                {otherProjects.map((p, i) => (
                  <div key={i} className="bento-item">
                    <p className="proj-eyebrow">{p.tag}</p>
                    <h3 className="proj-title">{p.title}</h3>
                    <p className="proj-desc">{p.desc}</p>
                    <div className="proj-tech">
                      {p.tech.map((t) => <span key={t}>{t}</span>)}
                    </div>
                    <p className="proj-period">{p.period}</p>
                  </div>
                ))}
              </motion.div>
            </Reveal>

            {/* ── GITHUB REPOSITORIES ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="repositories">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Open Source</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>GitHub <span className="dim">Repositories</span></motion.h2>
              <motion.div variants={fadeUp} custom={2}>
                <GitHubRepos />
              </motion.div>
            </Reveal>

            {/* ── SKILLS — HORIZONTAL STRIPS ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="skills">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Skills</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>Technical <span className="dim">Toolkit</span></motion.h2>
              <motion.div className="skills-layout" variants={fadeUp} custom={2}>
                {SKILLS.map((g, i) => (
                  <div key={i} className="skill-strip">
                    <span className="skill-cat">{g.category}</span>
                    <div className="skill-pills">
                      {g.items.map((item) => <span key={item} className="skill-pill">{item}</span>)}
                    </div>
                  </div>
                ))}
              </motion.div>
            </Reveal>

            {/* ── CONTACT ── */}
            <div className="sep"><div className="sep-line" /></div>
            <Reveal id="contact">
              <motion.p className="section-eyebrow" variants={fadeUp} custom={0}>Contact</motion.p>
              <motion.h2 className="section-heading" variants={fadeUp} custom={1}>Let&apos;s <span className="dim">Connect</span></motion.h2>
              <div className="contact-split">
                <motion.div className="contact-left" variants={fadeUp} custom={2}>
                  <p className="contact-tagline">
                    Open to discussing new projects, research collaborations,
                    or opportunities in AI/ML and full-stack development.
                  </p>

                  <div className="contact-row">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    tellapallyakhil89@gmail.com
                  </div>
                  <div className="contact-row">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.88.36 1.72.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c1.09.34 1.93.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    +91 6301688891
                  </div>
                  <div className="contact-row">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    Krishnankoil, Tamil Nadu
                  </div>

                  <div className="contact-extras">
                    <div>
                      <p className="extras-label">Languages</p>
                      <div className="lang-list" style={{ marginTop: 8 }}>
                        {LANGUAGES.map((l) => (
                          <span key={l.name} className="lang-chip">{l.name} <small>· {l.level}</small></span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="extras-label">Leadership</p>
                      <p style={{ fontSize: 13, color: "#bfb5a5", marginTop: 6, lineHeight: 1.7 }}>
                        <strong>Class Representative</strong> — Liaison between students and faculty, demonstrating leadership and teamwork.
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div className="contact-right" variants={fadeUp} custom={3}>
                  <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
                    <input className="c-input" placeholder="Your Name" />
                    <input className="c-input" placeholder="Email Address" type="email" />
                    <textarea className="c-input" placeholder="Your Message" rows={6} />
                    <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                      Send Message
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    </button>
                  </form>
                </motion.div>
              </div>
            </Reveal>
          </main>

          {/* FOOTER */}
          <footer className="site-footer">
            <p>© 2026 Tellapalli Akhil Kumar</p>
            <div className="footer-links">
              <a href="https://linkedin.com/in/tellapalli-akhil-kumar" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://github.com/tellapallyakhil" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="mailto:tellapallyakhil89@gmail.com">Email</a>
            </div>
          </footer>
        </>
      )}
    </>
  );
}
