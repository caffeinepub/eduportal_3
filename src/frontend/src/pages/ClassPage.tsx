import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ChevronRight, FileText } from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { GridSkeleton } from "../components/LoadingSkeleton";
import { useContentByClass, useSubjectsByClass } from "../hooks/useQueries";

const CLASS_LEVELS = ["9", "10", "11"] as const;

const CLASS_META: Record<
  string,
  { title: string; description: string; color: string; gradient: string }
> = {
  "9": {
    title: "Class 9th",
    description:
      "Foundation-level content for 9th grade covering core subjects across all streams.",
    color: "text-primary",
    gradient: "from-primary/20 via-primary/5 to-transparent",
  },
  "10": {
    title: "Class 10th",
    description:
      "Board exam preparation materials for 10th grade with in-depth subject coverage.",
    color: "text-chart-3",
    gradient: "from-chart-3/20 via-chart-3/5 to-transparent",
  },
  "11": {
    title: "Class 11th",
    description:
      "Advanced stream-based content for 11th grade in Science, Commerce, and Humanities.",
    color: "text-accent",
    gradient: "from-accent/20 via-accent/5 to-transparent",
  },
};

const SAMPLE_SUBJECTS: Record<
  string,
  Array<{ name: string; description: string }>
> = {
  "9": [
    {
      name: "Mathematics",
      description: "Number systems, polynomials, coordinate geometry, and more",
    },
    {
      name: "Science",
      description: "Matter, motion, biology, and natural phenomena",
    },
    {
      name: "Social Science",
      description: "History of India, democracy, geography, economics",
    },
    {
      name: "English",
      description: "Literature, grammar, writing skills, and comprehension",
    },
    {
      name: "Hindi",
      description: "Grammar, literature, and language proficiency",
    },
    { name: "Sanskrit", description: "Classical language studies and grammar" },
  ],
  "10": [
    {
      name: "Mathematics",
      description: "Real numbers, quadratic equations, circles, and statistics",
    },
    {
      name: "Science",
      description:
        "Chemical reactions, life processes, electricity, and optics",
    },
    {
      name: "Social Science",
      description: "Nationalism, resources, democracy, and development",
    },
    {
      name: "English",
      description: "First Flight, Footprints Without Feet literature",
    },
    { name: "Hindi", description: "Kshitij, Kritika — prose and poetry" },
    {
      name: "Information Technology",
      description: "Digital tools, web basics, and data handling",
    },
  ],
  "11": [
    {
      name: "Physics",
      description: "Mechanics, thermodynamics, waves, and optics",
    },
    {
      name: "Chemistry",
      description: "Atomic structure, chemical bonding, and organic basics",
    },
    {
      name: "Mathematics",
      description: "Sets, trigonometry, calculus introduction, and sequences",
    },
    {
      name: "Biology",
      description: "Cell biology, plant physiology, and genetics fundamentals",
    },
    {
      name: "Economics",
      description: "Micro and macro economics, consumer behavior",
    },
    {
      name: "Accountancy",
      description: "Financial accounting fundamentals and journal entries",
    },
  ],
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
  },
};

export default function ClassPage() {
  const location = useLocation();
  // Extract classLevel from path: /class/9 → "9"
  const pathParts = location.pathname.split("/");
  const level = pathParts[pathParts.length - 1] ?? "9";

  const meta = CLASS_META[level] ?? CLASS_META["9"];
  const { data: subjects, isLoading, isError } = useSubjectsByClass(level);
  const { data: contentItems } = useContentByClass(level);

  const displaySubjects =
    subjects && subjects.length > 0 ? subjects : (SAMPLE_SUBJECTS[level] ?? []);

  const contentCount = contentItems?.length ?? 0;

  return (
    <main className="flex-1 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back nav */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6"
        >
          <Link to="/" data-ocid="class.back.link">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground -ml-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Home
            </Button>
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`rounded-2xl bg-gradient-to-r ${meta.gradient} border border-border p-8 mb-10 relative overflow-hidden`}
        >
          <div className="absolute inset-0 grid-pattern opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

          <div className="relative">
            <div
              className={`font-mono-code text-xs font-bold uppercase tracking-widest mb-2 ${meta.color}`}
            >
              Grade Level {level}
            </div>
            <h1
              className={`font-display font-black text-4xl sm:text-5xl mb-3 ${meta.color}`}
            >
              {meta.title}
            </h1>
            <p className="text-muted-foreground max-w-lg">{meta.description}</p>

            <div className="flex flex-wrap gap-4 mt-5">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">
                  {displaySubjects.length} Subjects
                </span>
              </div>
              {contentCount > 0 && (
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium">
                    {contentCount} Content Items
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Class selector tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 mb-8"
        >
          {CLASS_LEVELS.map((cls) => (
            <Link
              key={cls}
              to="/class/$classLevel"
              params={{ classLevel: cls }}
            >
              <Button
                data-ocid={`class.tab.${cls}`}
                variant={level === cls ? "default" : "outline"}
                size="sm"
                className={
                  level === cls
                    ? "bg-primary/20 text-primary border-primary/40 hover:bg-primary/30"
                    : "border-border text-muted-foreground hover:text-foreground"
                }
              >
                Class {cls}
              </Button>
            </Link>
          ))}
        </motion.div>

        {/* Error */}
        {isError && (
          <Alert
            className="mb-6 border-destructive/40 bg-destructive/10"
            data-ocid="class.error_state"
          >
            <AlertDescription className="text-destructive">
              Failed to load subjects. Showing sample subjects.
            </AlertDescription>
          </Alert>
        )}

        {/* Loading */}
        {isLoading && <GridSkeleton count={6} />}

        {/* Subjects grid */}
        {!isLoading && (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="font-display font-semibold mb-5 text-muted-foreground uppercase tracking-wide text-sm"
            >
              Available Subjects
            </motion.p>

            {displaySubjects.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                data-ocid="subjects.empty_state"
                className="rounded-xl border border-border bg-card p-12 text-center"
              >
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-display font-semibold text-lg mb-2">
                  No subjects yet
                </p>
                <p className="text-muted-foreground text-sm">
                  An admin needs to add subjects for this class.
                </p>
              </motion.div>
            ) : (
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {displaySubjects.map((subject, idx) => {
                  const isBackendSubject = "id" in subject;
                  const subjectId = isBackendSubject
                    ? (subject as { id: bigint }).id
                    : null;

                  return (
                    <motion.div
                      key={
                        isBackendSubject ? subjectId?.toString() : subject.name
                      }
                      variants={fadeUp}
                      data-ocid={`subjects.item.${idx + 1}`}
                      className="rounded-xl border border-border bg-card p-6 card-hover group flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-4 h-4 text-primary" />
                        </div>
                        <span
                          className={`font-mono-code text-xs font-bold uppercase tracking-widest ${meta.color} mt-1`}
                        >
                          Class {level}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                        {subject.name}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                        {subject.description}
                      </p>

                      <div className="mt-5">
                        {isBackendSubject && subjectId !== null ? (
                          <Link
                            to="/subject/$subjectId"
                            params={{ subjectId: subjectId.toString() }}
                          >
                            <Button
                              data-ocid={`subjects.view.button.${idx + 1}`}
                              className="w-full group/btn font-display font-semibold"
                              variant="outline"
                            >
                              View Content
                              <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                            </Button>
                          </Link>
                        ) : (
                          <Button
                            data-ocid={`subjects.sample.button.${idx + 1}`}
                            className="w-full font-display font-semibold"
                            variant="outline"
                            disabled
                          >
                            Coming Soon
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
