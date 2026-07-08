import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Github,
  Layers,
  Moon,
  Menu,
  Sparkles,
  Star,
  Sun,
  Target,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
};

const staggerContainer = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-50px" },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-30px" },
};

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobile = () => setMobileMenu(false);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-700/50 shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: -5, scale: 1.05 }}
              className="w-9 h-9 rounded-xl task-gradient flex items-center justify-center shadow-md shadow-primary/20"
            >
              <span className="text-white font-bold text-base">T</span>
            </motion.div>
            <span className="font-heading font-bold text-xl">TaskFlow</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {["Features", "Stats", "Testimonials", "FAQ"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-y-[-1px]"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              onClick={() => navigate("/auth")}
              className="hidden sm:flex h-10 rounded-xl"
            >
              Sign In
            </Button>
            <Button
              onClick={() => navigate("/auth")}
              className="gap-2 h-10 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
            <button
              className="md:hidden p-2.5 relative z-50 rounded-xl hover:bg-accent/50 transition-colors"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
              onClick={closeMobile}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-72 z-40 bg-white dark:bg-slate-900 border-l border-border shadow-2xl md:hidden"
            >
              <div className="pt-24 px-6">
                <div className="space-y-1">
                  {["Features", "Stats", "Testimonials", "FAQ"].map((item) => (
                    <a
                      key={item}
                      href={`#${item.toLowerCase()}`}
                      onClick={closeMobile}
                      className="block px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                    >
                      {item}
                    </a>
                  ))}
                </div>

                <div className="border-t border-border mt-8 pt-8 space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-center h-11 rounded-xl"
                    onClick={() => { navigate("/auth"); closeMobile(); }}
                  >
                    Sign In
                  </Button>
                  <Button
                    className="w-full justify-center gap-2 h-11 rounded-xl"
                    onClick={() => { navigate("/auth"); closeMobile(); }}
                  >
                    Get Started <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Navbar />

      {/* ─── Hero Section ─── */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center pt-24 pb-16 overflow-hidden"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
        >
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            {/* Left */}
            <div className="text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 backdrop-blur-sm"
              >
                <Sparkles className="w-4 h-4" />
                Your Productivity, Supercharged
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] mb-6"
              >
                Organize Your{" "}
                <span className="text-gradient">Workflow</span>
                <br />
                With Elegance
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed"
              >
                TaskFlow is the modern productivity workspace that helps you
                manage tasks, track progress, and achieve more — with a
                beautiful, intuitive interface.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-center lg:justify-start gap-3 sm:gap-4 flex-wrap"
              >
                <Button
                  size="lg"
                  onClick={() => navigate("/auth")}
                  className="gap-2 text-base px-8 py-6 rounded-2xl shadow-xl shadow-primary/30 hover:shadow-primary/40 transition-all duration-300"
                >
                  Start Free <ArrowRight className="w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/auth")}
                  className="text-base px-8 py-6 rounded-2xl hover:bg-accent/10"
                >
                  <Zap className="w-5 h-5 mr-2" /> Try Demo
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex items-center justify-center lg:justify-start gap-4 sm:gap-6 mt-10 text-sm text-muted-foreground flex-wrap"
              >
                {["Free forever", "No credit card", "Cancel anytime"].map(
                  (text) => (
                    <div key={text} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      <span>{text}</span>
                    </div>
                  )
                )}
              </motion.div>
            </div>

            {/* Right - Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="relative hidden lg:block"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
              >
                <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <div className="ml-4 text-xs text-muted-foreground">
                    dashboard.taskflow.app
                  </div>
                </div>
                <div className="p-4 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-32 h-4 bg-slate-200 rounded-lg" />
                    <div className="w-20 h-8 bg-primary/10 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-16 sm:h-20 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-2xl animate-pulse-soft"
                        style={{ animationDelay: `${i * 0.3}s` }}
                      />
                    ))}
                  </div>
                  <div className="h-24 sm:h-32 bg-slate-100 rounded-2xl" />
                  <div className="h-16 sm:h-20 bg-slate-50 rounded-2xl" />
                </div>
              </motion.div>
              {/* Floating decoration */}
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 4,
                  ease: "easeInOut",
                }}
                className="absolute -bottom-4 -right-4 w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-primary to-secondary rounded-3xl shadow-xl flex items-center justify-center"
              >
                <Target className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2"
        >
          <div className="w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center shadow-sm">
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </div>
        </motion.div>
      </section>

      {/* ─── Features Section ─── */}
      <section id="features" className="py-16 sm:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4 backdrop-blur-sm">
              <Layers className="w-4 h-4" />
              Features
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="text-gradient">Stay Productive</span>
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Powerful features designed to help you manage your tasks efficiently.
            </p>
          </motion.div>

          <motion.div
            {...staggerContainer}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          >
            {[
              { icon: Zap, title: "Smart Task Management", desc: "Create, organize, and prioritize tasks with drag-and-drop ease. Labels, categories, and filters keep everything in order." },
              { icon: Calendar, title: "Calendar Integration", desc: "Visualize your schedule with multiple views. Drag tasks between dates and never miss a deadline." },
              { icon: BarChart3, title: "Analytics Dashboard", desc: "Track your productivity with beautiful charts. Monitor streaks, completion rates, and daily activity." },
              { icon: Bell, title: "Smart Reminders", desc: "Get notified about upcoming deadlines. Browser notifications ensure you never miss important tasks." },
              { icon: Target, title: "Goal Tracking", desc: "Set and track daily progress goals. Watch your productivity grow with visual feedback." },
              { icon: Moon, title: "Dark Mode", desc: "Beautiful dark theme that's easy on the eyes. Seamlessly switch between light and dark modes." },
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="glass-card p-5 sm:p-6 hover:shadow-xl hover:border-primary/20 transition-all duration-300 cursor-default group"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-base sm:text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Stats Section ─── */}
      <section id="stats" className="py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 task-gradient opacity-5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            {...staggerContainer}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8"
          >
            {[
              { value: "10K+", label: "Active Users" },
              { value: "50K+", label: "Tasks Completed" },
              { value: "99.9%", label: "Uptime" },
              { value: "4.9/5", label: "User Rating" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                className="text-center p-4"
              >
                <div className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold text-gradient mb-1">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section id="testimonials" className="py-16 sm:py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4 backdrop-blur-sm">
              <Star className="w-4 h-4" />
              Testimonials
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
              Loved by{" "}
              <span className="text-gradient">Productive People</span>
            </h2>
          </motion.div>

          <motion.div
            {...staggerContainer}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          >
            {[
              { name: "Sarah Johnson", role: "Product Designer", text: "TaskFlow has completely transformed how I organize my work. The calendar view is a game-changer!" },
              { name: "Mark Chen", role: "Software Engineer", text: "Finally, a task manager that's both powerful and beautiful. The analytics help me stay on track." },
              { name: "Emily Davis", role: "Project Manager", text: "I've tried dozens of productivity tools. TaskFlow is the first one that actually stuck. Highly recommend!" },
            ].map((t, i) => (
              <motion.div
                key={i}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                className="glass-card p-5 sm:p-6 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star
                      key={j}
                      className="w-4 h-4 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-3">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full task-gradient flex items-center justify-center shrink-0">
                    <span className="text-white font-semibold text-sm">
                      {t.name[0]}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {t.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section id="faq" className="py-16 sm:py-24 lg:py-32 bg-muted/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-12 sm:mb-16">
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
              Frequently Asked{" "}
              <span className="text-gradient">Questions</span>
            </h2>
          </motion.div>

          <motion.div {...staggerContainer} className="space-y-3 sm:space-y-4">
            {[
              { q: "Is TaskFlow free to use?", a: "Yes! TaskFlow is completely free with no limits on tasks or projects. We believe productivity tools should be accessible to everyone." },
              { q: "Can I access my tasks offline?", a: "Currently, TaskFlow requires an internet connection. We're working on offline support for a future update." },
              { q: "Is my data secure?", a: "Absolutely. Your data is encrypted in transit and at rest. We never share your data with third parties." },
              { q: "Can I collaborate with my team?", a: "TaskFlow is currently focused on individual productivity. Team collaboration features are in development." },
            ].map((faq, i) => (
              <motion.details
                key={i}
                variants={cardVariants}
                className="glass-card group open:shadow-lg open:border-primary/20 transition-all duration-300 cursor-pointer"
              >
                <summary className="flex items-center justify-between p-4 sm:p-5 cursor-pointer list-none select-none">
                  <span className="font-medium text-sm sm:text-base pr-4">
                    {faq.q}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform duration-300 shrink-0" />
                </summary>
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 border-t border-border/50 mt-2">
                    <p className="text-sm text-muted-foreground leading-relaxed pt-3">
                      {faq.a}
                    </p>
                  </div>
                </motion.div>
              </motion.details>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="py-16 sm:py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 task-gradient opacity-10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM0RjQ2RTUiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div {...fadeUp}>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-5xl font-bold mb-6 leading-tight">
              Ready to Transform Your{" "}
              <span className="text-gradient">Productivity</span>?
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground mb-8 sm:mb-10 max-w-xl mx-auto">
              Join thousands of productive people who use TaskFlow to organize their work and achieve more.
            </p>
            <div className="flex items-center justify-center gap-3 sm:gap-4 flex-col sm:flex-row">
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="gap-2 text-base px-8 sm:px-10 py-6 rounded-2xl shadow-xl shadow-primary/30 hover:shadow-primary/40 transition-all duration-300 w-full sm:w-auto"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/auth")}
                className="text-base px-8 sm:px-10 py-6 rounded-2xl w-full sm:w-auto"
              >
                <Github className="w-5 h-5 mr-2" /> Sign in with Google
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12">
            <div className="col-span-2 sm:col-span-2 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl task-gradient flex items-center justify-center">
                  <span className="text-white font-bold text-sm">T</span>
                </div>
                <span className="font-heading font-bold text-lg">TaskFlow</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                Modern productivity workspace for organized minds.
              </p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "FAQ", "Changelog"] },
              { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
              { title: "Legal", links: ["Privacy", "Terms", "Security", "Cookies"] },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-medium text-sm mb-3 sm:mb-4">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 sm:pt-8 text-center text-xs sm:text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} TaskFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
