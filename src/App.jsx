
import { useEffect, useState } from "react";
import "./App.css";
import Onboarding from "./components/Onboarding";
import CareerDashboard from "./components/CareerDashboard";

const jobs = [
  {
    id: 1,
    title: "Python Developer",
    company: "TechNova",
    location: "Hyderabad",
    type: "Full-time",
    salary: "₹4–7 LPA",
    skills: ["Python", "Django", "SQL"],
    match: 92,
    posted: "Today",
  },
  {
    id: 2,
    title: "Frontend Developer",
    company: "PixelWorks",
    location: "Bangalore",
    type: "Full-time",
    salary: "₹5–8 LPA",
    skills: ["React", "JavaScript", "CSS"],
    match: 85,
    posted: "2 hours ago",
  },
  {
    id: 3,
    title: "Junior Software Engineer",
    company: "CodeSphere",
    location: "Remote",
    type: "Remote",
    salary: "₹3–6 LPA",
    skills: ["Java", "Python", "Git"],
    match: 78,
    posted: "Yesterday",
  },
];

function App() {
  // All React hooks are declared before conditional returns.
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 2600);

    return () => clearTimeout(timer);
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase().trim();
    const locationText = location.toLowerCase().trim();

    const matchesSearch =
      job.title.toLowerCase().includes(searchText) ||
      job.company.toLowerCase().includes(searchText) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(searchText)
      );

    const matchesLocation = job.location
      .toLowerCase()
      .includes(locationText);

    return matchesSearch && matchesLocation;
  });

  function toggleSave(id) {
    setSavedJobs((previous) =>
      previous.includes(id)
        ? previous.filter((jobId) => jobId !== id)
        : [...previous, id]
    );
  }

  // Show onboarding after all hooks have been called.
  if (showOnboarding) {
  return (
    <Onboarding
      onClose={() => setShowOnboarding(false)}
      onComplete={() => {
        setShowOnboarding(false);
        setShowDashboard(true);
      }}
    />
  );
}

if (showDashboard) {
  return (
    <CareerDashboard
      onHome={() => setShowDashboard(false)}
    />
  );
}

  return (
    <>
      {showIntro && (
        <div className="intro-screen">
          <div className="intro-content">
            <span className="intro-label">
              WELCOME TO JOBCONNECT
            </span>

            <h1>Let's Find Your First Job.</h1>

            <p>Your future starts with one opportunity.</p>

            <button onClick={() => setShowIntro(false)}>
              Let's begin <span>↗</span>
            </button>

            <span className="intro-skip">
              Preparing your opportunities...
            </span>
          </div>
        </div>
      )}

      <main
        className={`website ${
          showIntro ? "" : "website-visible"
        }`}
      >
        <header className="navbar">
          <a className="logo" href="#home">
            Job<span>Connect.</span>
          </a>

          <button
            className="welcome-pill"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
          >
            Let's find your first job
          </button>

          <nav>
            <a href="#home">Home</a>
            <a href="#jobs">Find Jobs</a>
            <a href="#about">About</a>

            <button
              className="login-button"
              onClick={() => setShowOnboarding(true)}
            >
              Get Started ↗
            </button>
          </nav>
        </header>

        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              ✦ YOUR CAREER, YOUR POSSIBILITIES
            </span>

            <h1>
              Find work that
              <br />
              <span>feels like your future.</span>
            </h1>

            <p>
              Discover opportunities, understand your potential
              and find the job where your skills truly belong.
            </p>

            <div className="search-box">
              <div className="search-field">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Job title, company or skill"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="search-field">
                <span>⌖</span>
                <input
                  type="text"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <button
                onClick={() =>
                  document
                    .getElementById("jobs")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Find Jobs ↗
              </button>
            </div>

            <div className="hero-note">
              <span>✦</span>
              Your skills. Your opportunities. Your future.
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="visual-card">
              <span className="visual-icon">✧</span>
              <h3>Your next chapter</h3>
              <p>
                Starts with discovering the right opportunity.
              </p>

              <div className="visual-tags">
                <span>Discover</span>
                <span>Grow</span>
                <span>Achieve</span>
              </div>

              <div className="visual-bottom">
                <span>OPPORTUNITY AWAITS</span>
                <span>✦</span>
              </div>
            </div>

            <div className="floating-note">
              ✦ Find your potential
            </div>
          </div>
        </section>

        <section className="stats">
          <div>
            <strong>Discover</strong>
            <span>New opportunities</span>
          </div>

          <div>
            <strong>Understand</strong>
            <span>Your career potential</span>
          </div>

          <div>
            <strong>Grow</strong>
            <span>Beyond your limits</span>
          </div>
        </section>

        <section className="jobs-section" id="jobs">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                FRESH OPPORTUNITIES
              </span>

              <h2>
                Jobs worth exploring<span>.</span>
              </h2>

              <p>
                Discover opportunities that could shape your next chapter.
              </p>
            </div>

            <span className="live-indicator">
              ● LIVE DEMO FEED
            </span>
          </div>

          <div className="job-list">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="job-top">
                    <div className="company-icon">
                      {job.company.charAt(0)}
                    </div>

                    <span className="posted">{job.posted}</span>
                  </div>

                  <h3>{job.title}</h3>

                  <p className="company-name">
                    {job.company} · {job.location}
                  </p>

                  <div className="job-tags">
                    <span>{job.type}</span>
                    <span>{job.salary}</span>
                  </div>

                  <div className="skills">
                    {job.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <div className="job-footer">
                    <span className="match">
                      ✦ {job.match}% sample match
                    </span>

                    <button onClick={() => toggleSave(job.id)}>
                      {savedJobs.includes(job.id)
                        ? "♥ Saved"
                        : "♡ Save Job"}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-message">
                No matching jobs found. Try another search.
              </p>
            )}
          </div>
        </section>

        <footer id="about">
          <a className="logo" href="#home">
            Job<span>Connect.</span>
          </a>

          <p>
            Don't just search for jobs. Discover where your
            potential belongs.
          </p>

          <span>
            © 2026 JobConnect · Built for possibilities.
          </span>
        </footer>
      </main>
    </>
  );
}

export default App;
