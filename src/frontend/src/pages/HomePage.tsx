import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Download,
  Globe,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { useAllSubjects } from "../hooks/useQueries";

const CLASS_LEVELS = ["9", "10", "11"] as const;

const CLASS_INFO = [
  {
    level: "9" as const,
    title: "Class 9th",
    description:
      "Foundation concepts in Science, Mathematics, Social Studies, and Languages.",
    subjects: ["Physics", "Chemistry", "Biology", "Mathematics", "History"],
    color: "from-cyan-500/20 to-blue-600/10",
    accent: "text-primary",
    border: "border-primary/30 hover:border-primary/60",
  },
  {
    level: "10" as const,
    title: "Class 10th",
    description:
      "Board exam preparation with comprehensive study materials and practice content.",
    subjects: [
      "Advanced Math",
      "Science",
      "Social Science",
      "English",
      "Hindi",
    ],
    color: "from-purple-500/20 to-pink-600/10",
    accent: "text-chart-3",
    border: "border-chart-3/30 hover:border-chart-3/60",
  },
  {
    level: "11" as const,
    title: "Class 11th",
    description:
      "Stream-specific deep dives in Science, Commerce, and Humanities streams.",
    subjects: [
      "Physics",
      "Chemistry",
      "Mathematics",
      "Economics",
      "Accountancy",
    ],
    color: "from-amber-500/20 to-orange-600/10",
    accent: "text-accent",
    border: "border-accent/30 hover:border-accent/60",
  },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: "Rich Content Library",
    description:
      "PDFs, videos, audio lectures, presentations — all formats in one place",
  },
  {
    icon: Globe,
    title: "Free for Everyone",
    description: "Zero cost, no registration needed. Just open and learn",
  },
  {
    icon: Zap,
    title: "Instant Access",
    description: "Stream or download any content directly in your browser",
  },
  {
    icon: Users,
    title: "Expert Curated",
    description:
      "Content uploaded and managed by verified academic administrators",
  },
];

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  },
};

export default function HomePage() {
  const { data: subjects } = useAllSubjects();
  const totalSubjects = subjects?.length ?? 0;

  return (
    <main className="flex-1">
      {/* ── Hero ── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-eduportal.dim_1600x600.jpg')",
          }}
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-0 grid-pattern opacity-60" />

        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-accent/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="max-w-3xl"
          >
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/15 border border-primary/30 text-primary mb-6">
                <Star className="w-3 h-3" />
                Free Education for Classes 9–11
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="font-display font-black text-5xl sm:text-6xl lg:text-7xl leading-tight mb-6"
            >
              Learn Without <span className="text-gradient-cyan">Limits</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-lg text-muted-foreground max-w-2xl mb-8 leading-relaxed"
            >
              EduPortal brings high-quality educational content — lectures,
              PDFs, videos, and more — completely free for 9th, 10th, and 11th
              grade students. No sign-up. No fees.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
              <Link to="/class/$classLevel" params={{ classLevel: "9" }}>
                <Button
                  size="lg"
                  data-ocid="hero.start.button"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 glow-cyan font-display font-semibold"
                >
                  Start Learning
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <a href="#classes">
                <Button
                  size="lg"
                  variant="outline"
                  data-ocid="hero.explore.button"
                  className="border-border hover:border-primary/50 font-display"
                >
                  Explore Classes
                </Button>
              </a>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="flex flex-wrap gap-6 mt-10 pt-8 border-t border-border/50"
            >
              <div>
                <p className="font-display font-bold text-2xl text-gradient-cyan">
                  3
                </p>
                <p className="text-xs text-muted-foreground">Grade Levels</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-gradient-cyan">
                  {totalSubjects > 0 ? totalSubjects : "15+"}
                </p>
                <p className="text-xs text-muted-foreground">Subjects</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-gradient-cyan">
                  ∞
                </p>
                <p className="text-xs text-muted-foreground">Content Items</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-gradient-cyan">
                  Free
                </p>
                <p className="text-xs text-muted-foreground">Always</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 relative">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl mb-4">
              Why <span className="text-gradient-cyan">EduPortal?</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Built for students who deserve the best educational resources,
              regardless of their background.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {FEATURES.map((feat) => (
              <motion.div
                key={feat.title}
                variants={fadeUp}
                className="rounded-xl border border-border bg-card p-6 card-hover"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center mb-4">
                  <feat.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-base mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feat.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Classes ── */}
      <section id="classes" className="py-20 bg-card/30 relative">
        <div className="absolute inset-0 grid-pattern opacity-15" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">
              Browse by <span className="text-gradient-cyan">Class</span>
            </h2>
            <p className="text-muted-foreground">
              Select your grade level to explore subjects and content.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {CLASS_INFO.map((cls) => (
              <motion.div
                key={cls.level}
                variants={fadeUp}
                className={`rounded-2xl border ${cls.border} bg-gradient-to-br ${cls.color} p-7 card-hover group relative overflow-hidden`}
              >
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-current opacity-5 blur-2xl" />

                <div className="relative">
                  <div
                    className={`font-mono-code text-xs font-bold ${cls.accent} mb-1 uppercase tracking-widest`}
                  >
                    Grade Level
                  </div>
                  <h3
                    className={`font-display font-black text-3xl mb-2 ${cls.accent}`}
                  >
                    {cls.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {cls.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {cls.subjects.map((sub) => (
                      <span
                        key={sub}
                        className="text-xs px-2 py-0.5 rounded-md bg-muted/50 text-muted-foreground"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>

                  <Link
                    to="/class/$classLevel"
                    params={{ classLevel: cls.level }}
                  >
                    <Button
                      data-ocid={`home.class${cls.level}.button`}
                      className="w-full group-hover:shadow-lg transition-all font-display font-semibold"
                      variant="outline"
                    >
                      View Class {cls.level}
                      <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Content types ── */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-border bg-card p-10 md:p-14 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 grid-pattern opacity-20" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

            <div className="relative">
              <h2 className="font-display font-bold text-3xl sm:text-4xl mb-4">
                Every Format,{" "}
                <span className="text-gradient-cyan">One Platform</span>
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                Study notes, lecture videos, audio recordings, presentation
                slides, images — uploaded by expert educators in whatever format
                works best.
              </p>

              <div className="flex flex-wrap justify-center gap-3 mb-10">
                {[
                  { label: "📄 PDF Notes", cls: "badge-pdf" },
                  { label: "🎬 Video Lectures", cls: "badge-video" },
                  { label: "🎵 Audio Lessons", cls: "badge-audio" },
                  { label: "🖼️ Diagrams", cls: "badge-image" },
                  { label: "📝 Documents", cls: "badge-doc" },
                  { label: "📊 Presentations", cls: "badge-doc" },
                ].map((item) => (
                  <span
                    key={item.label}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium ${item.cls}`}
                  >
                    {item.label}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {CLASS_LEVELS.map((cls) => (
                  <Link
                    key={cls}
                    to="/class/$classLevel"
                    params={{ classLevel: cls }}
                  >
                    <Button
                      data-ocid={`cta.class${cls}.button`}
                      variant="outline"
                      className="border-primary/30 text-primary hover:bg-primary/10"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Class {cls}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
