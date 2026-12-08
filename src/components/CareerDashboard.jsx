
import { useEffect, useState } from "react";
import "./CareerDashboard.css";
import ResumeAnalyzer from "./ResumeAnalyzer";

const jobs = [
  {
    id: 1,
    title: "Python Developer",
    company: "TechNova",
    location: "Hyderabad",
    salary: "₹4–7 LPA",
    skills: ["Python", "Django", "SQL", "Git", "REST API"],
  },
  {
    id: 2,
    title: "Frontend Developer",
    company: "PixelWorks",
    location: "Bangalore",
    salary: "₹5–8 LPA",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
  },
  {
    id: 3,
    title: "Junior Software Engineer",
    company: "CodeSphere",
    location: "Remote",
    salary: "₹3–6 LPA",
    skills: ["Java", "Python", "Git", "Data Structures", "SQL"],
  },
  {
    id: 4,
    title: "Full Stack Developer",
    company: "WebNova",
    location: "Hyderabad",
    salary: "₹5–9 LPA",
    skills: ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL"],
  },
  {
    id: 5,
    title: "Data Analyst",
    company: "DataBridge",
    location: "Pune",
    salary: "₹4–6 LPA",
    skills: ["Python", "SQL", "Excel", "Power BI", "Statistics"],
  },
];

const applicationStatuses = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offered",
  "Rejected",
];

function getSavedProfile() {
  try {
    return JSON.parse(localStorage.getItem("jobconnectProfile")) || {};
  } catch {
    return {};
  }
}

function getSavedAnalysis() {
  try {
    return (
      JSON.parse(localStorage.getItem("jobconnectResumeAnalysis")) || null
    );
  } catch {
    return null;
  }
}

function getSavedApplications() {
  try {
    return (
      JSON.parse(localStorage.getItem("jobconnectApplications")) || []
    );
  } catch {
    return [];
  }
}

function CareerDashboard({ onHome }) {
  const [profile, setProfile] = useState(getSavedProfile);
  const [editMode, setEditMode] = useState(false);
  const [applications, setApplications] = useState(getSavedApplications);
  const [resumeAnalysis, setResumeAnalysis] = useState(getSavedAnalysis);

  // Save application tracker data whenever it changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        "jobconnectApplications",
        JSON.stringify(applications)
      );
    } catch (error) {
      console.error("Could not save applications:", error);
    }
  }, [applications]);

  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function saveProfile() {
    try {
      localStorage.setItem(
        "jobconnectProfile",
        JSON.stringify(profile)
      );

      setEditMode(false);
      alert("Your profile has been updated!");
    } catch (error) {
      console.error(error);
      alert("Could not update your profile.");
    }
  }

  function cancelEditing() {
    setProfile(getSavedProfile());
    setEditMode(false);
  }

  function handleAnalysisComplete(analysis) {
    setResumeAnalysis(analysis);

    try {
      localStorage.setItem(
        "jobconnectResumeAnalysis",
        JSON.stringify(analysis)
      );
    } catch (error) {
      console.error("Could not save resume analysis:", error);
    }
  }

  // Add a job to the tracker or remove it.
  function toggleSave(job) {
    setApplications((previous) => {
      const alreadyAdded = previous.some(
        (application) => application.id === job.id
      );

      if (alreadyAdded) {
        return previous.filter(
          (application) => application.id !== job.id
        );
      }

      return [
        ...previous,
        {
          ...job,
          status: "Saved",
          appliedDate: "",
          notes: "",
        },
      ];
    });
  }

  // Update status, date, or notes for a tracked job.
  function updateApplication(jobId, field, value) {
    setApplications((previous) =>
      previous.map((application) =>
        application.id === jobId
          ? { ...application, [field]: value }
          : application
      )
    );
  }

  function removeApplication(jobId) {
    setApplications((previous) =>
      previous.filter((application) => application.id !== jobId)
    );
  }

  const skills = profile.skills
    ? profile.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];

  // Normalize detected resume skills for comparison.
  const detectedSkills = (resumeAnalysis?.detectedSkills || [])
    .map((skill) => skill.toLowerCase());

  // Calculate job compatibility dynamically.
  const personalizedJobs = jobs
    .map((job) => {
      const matchedSkills = job.skills.filter((skill) =>
        detectedSkills.includes(skill.toLowerCase())
      );

      const missingSkills = job.skills.filter(
        (skill) => !detectedSkills.includes(skill.toLowerCase())
      );

      const matchPercentage = resumeAnalysis
        ? Math.round(
            (matchedSkills.length / job.skills.length) * 100
          )
        : null;

      return {
        ...job,
        matchedSkills,
        missingSkills,
        matchPercentage,
      };
    })
    .sort((a, b) => {
      if (a.matchPercentage === null) return 0;
      if (b.matchPercentage === null) return 0;
      return b.matchPercentage - a.matchPercentage;
    });

  // Application tracker statistics.
  const totalApplications = applications.length;

  const appliedCount = applications.filter(
    (application) => application.status === "Applied"
  ).length;

  const interviewCount = applications.filter(
    (application) => application.status === "Interview"
  ).length;

  const offerCount = applications.filter(
    (application) => application.status === "Offered"
  ).length;

  const pendingCount = applications.filter(
    (application) =>
      ["Saved", "Applied", "Assessment"].includes(application.status)
  ).length;

  return (
    <div className="dashboard-page">

      {/* NAVIGATION */}

      <nav className="dashboard-navbar">
        <div className="dashboard-logo">
          Job<span>Connect</span>
        </div>

        <button
          type="button"
          className="edit-profile-button"
          onClick={onHome}
        >
          ← Back to Home
        </button>
      </nav>

      <main className="dashboard-container">

        {/* WELCOME SECTION */}

        <section className="dashboard-welcome">
          <span className="dashboard-eyebrow">
            YOUR CAREER SPACE
          </span>

          <h1>
            Welcome, {profile.name || "Job Seeker"}!
          </h1>

          <p>
            Your next opportunity starts with the right preparation.
            Let's build your career together.
          </p>
        </section>

        {/* CAREER PROFILE */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR INFORMATION
              </span>
              <h2>Career Profile</h2>
            </div>

            {!editMode ? (
              <button
                type="button"
                className="edit-profile-button"
                onClick={() => setEditMode(true)}
              >
                ✎ Edit Profile
              </button>
            ) : (
              <button
                type="button"
                className="edit-profile-button"
                onClick={saveProfile}
              >
                ✓ Save Changes
              </button>
            )}
          </div>

          <div className="profile-grid">
            {[
              ["name", "Full Name"],
              ["email", "Email Address"],
              ["phone", "Phone Number"],
              ["location", "Current Location"],
              ["degree", "Qualification"],
              ["college", "College / University"],
              ["graduationYear", "Graduation Year"],
              ["experience", "Experience"],
              ["desiredRole", "Desired Job Role"],
              ["preferredLocation", "Preferred Location"],
              ["salary", "Expected Salary"],
            ].map(([field, label]) => (
              <article className="profile-card" key={field}>
                <small>{label}</small>

                {editMode ? (
                  <input
                    className="profile-edit-input"
                    name={field}
                    value={profile[field] || ""}
                    onChange={handleProfileChange}
                    type={field === "email" ? "email" : "text"}
                  />
                ) : (
                  <strong>
                    {profile[field] || "Not provided"}
                  </strong>
                )}
              </article>
            ))}
          </div>

          <div className="profile-card skills-edit-card">
            <small>Your Skills</small>

            {editMode ? (
              <textarea
                className="profile-edit-input"
                name="skills"
                value={profile.skills || ""}
                onChange={handleProfileChange}
                rows="3"
                placeholder="Python, React, SQL..."
              />
            ) : (
              <div className="skill-card">
                {skills.length > 0 ? (
                  skills.map((skill, index) => (
                    <span
                      className="dashboard-skill"
                      key={`${skill}-${index}`}
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills added yet.</p>
                )}
              </div>
            )}
          </div>

          {editMode && (
            <button
              type="button"
              className="cancel-edit-button"
              onClick={cancelEditing}
            >
              Cancel Changes
            </button>
          )}

        </section>

        {/* RESUME INFORMATION */}

        <section className="dashboard-section">
          <span className="dashboard-eyebrow">
            YOUR DOCUMENT
          </span>

          <h2>Resume</h2>

          <div className="profile-card">
            <p>
              {resumeAnalysis?.fileName ||
                profile.resumeName ||
                "You haven't analyzed a resume yet."}
            </p>

            {resumeAnalysis?.analyzedAt && (
              <p>
                Last analyzed:{" "}
                {new Date(resumeAnalysis.analyzedAt).toLocaleString()}
              </p>
            )}
          </div>
        </section>

        {/* RESUME ANALYZER */}

        <ResumeAnalyzer
          onAnalysisComplete={handleAnalysisComplete}
        />

        {/* PERSONALIZED JOB RECOMMENDATIONS */}

        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                CAREER OPPORTUNITIES
              </span>

              <h2>Jobs Recommended for You</h2>

              <p>
                {resumeAnalysis
                  ? "Ranked using the skills detected in your resume."
                  : "Analyze your resume to unlock personalized job matches."}
              </p>
            </div>
          </div>

          {!resumeAnalysis && (
            <div className="profile-card">
              <h3>Start with your resume</h3>
              <p>
                Upload and analyze your PDF above. We'll compare
                your detected skills with the requirements of
                these jobs.
              </p>
            </div>
          )}

          <div className="recommended-jobs-grid">

            {personalizedJobs.map((job) => {
              const isTracked = applications.some(
                (application) => application.id === job.id
              );

              return (
                <article
                  className="recommended-job-card"
                  key={job.id}
                >

                  <div className="job-card-top">
                    <div>
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>
                    </div>

                    {job.matchPercentage !== null ? (
                      <span className="job-match">
                        {job.matchPercentage}% Match
                      </span>
                    ) : (
                      <span className="job-match">
                        Awaiting analysis
                      </span>
                    )}
                  </div>

                  <p>📍 {job.location}</p>
                  <p>💰 {job.salary}</p>

                  <div className="job-skill-details">
                    <strong>Required skills</strong>

                    <div className="skill-card">
                      {job.skills.map((skill) => (
                        <span
                          className="dashboard-skill"
                          key={skill}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {resumeAnalysis && (
                    <>
                      <div className="job-skill-details">
                        <strong className="matched-skill-heading">
                          ✓ Skills found in your resume
                        </strong>

                        <div className="skill-card">
                          {job.matchedSkills.length > 0 ? (
                            job.matchedSkills.map((skill) => (
                              <span
                                className="matched-skill"
                                key={skill}
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <small>No matching skills detected.</small>
                          )}
                        </div>
                      </div>

                      <div className="job-skill-details">
                        <strong className="missing-skill-heading">
                          + Skills to develop
                        </strong>

                        <div className="skill-card">
                          {job.missingSkills.map((skill) => (
                            <span
                              className="missing-skill"
                              key={skill}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    className="edit-profile-button"
                    onClick={() => toggleSave(job)}
                  >
                    {isTracked ? "✓ In Application Tracker" : "♡ Save Job"}
                  </button>

                </article>
              );
            })}

          </div>

          <p className="dashboard-note">
            Compatibility is calculated from detected resume
            keywords compared with this demo job's listed skills.
            It is not a hiring decision or guarantee of eligibility.
          </p>

        </section>

        {/* JOB APPLICATION TRACKER */}

        <section className="dashboard-section application-tracker">

          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR JOB SEARCH JOURNEY
              </span>

              <h2>Application Tracker</h2>

              <p>
                Keep track of the opportunities you're pursuing.
              </p>
            </div>
          </div>

          {/* TRACKER STATISTICS */}

          <div className="tracker-stats-grid">

            <article className="tracker-stat-card">
              <span>Total Tracked</span>
              <strong>{totalApplications}</strong>
            </article>

            <article className="tracker-stat-card">
              <span>Applied</span>
              <strong>{appliedCount}</strong>
            </article>

            <article className="tracker-stat-card">
              <span>Interviews</span>
              <strong>{interviewCount}</strong>
            </article>

            <article className="tracker-stat-card">
              <span>Offers</span>
              <strong>{offerCount}</strong>
            </article>

            <article className="tracker-stat-card">
              <span>Pending</span>
              <strong>{pendingCount}</strong>
            </article>

          </div>

          {/* TRACKED APPLICATIONS */}

          {applications.length > 0 ? (
            <div className="application-list">

              {applications.map((application) => (
                <article
                  className="application-card"
                  key={application.id}
                >

                  <div className="application-card-heading">
                    <div>
                      <h3>{application.title}</h3>
                      <p>{application.company}</p>
                      <small>
                        📍 {application.location} · {application.salary}
                      </small>
                    </div>

                    <span className={`application-status status-${application.status.toLowerCase()}`}>
                      {application.status}
                    </span>
                  </div>

                  <div className="application-fields">

                    <div className="application-field">
                      <label htmlFor={`status-${application.id}`}>
                        Application Status
                      </label>

                      <select
                        id={`status-${application.id}`}
                        value={application.status}
                        onChange={(event) =>
                          updateApplication(
                            application.id,
                            "status",
                            event.target.value
                          )
                        }
                      >
                        {applicationStatuses.map((status) => (
                          <option value={status} key={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="application-field">
                      <label htmlFor={`date-${application.id}`}>
                        Application Date
                      </label>

                      <input
                        id={`date-${application.id}`}
                        type="date"
                        value={application.appliedDate}
                        onChange={(event) =>
                          updateApplication(
                            application.id,
                            "appliedDate",
                            event.target.value
                          )
                        }
                      />
                    </div>

                  </div>

                  <div className="application-field application-notes">
                    <label htmlFor={`notes-${application.id}`}>
                      Personal Notes
                    </label>

                    <textarea
                      id={`notes-${application.id}`}
                      rows="3"
                      placeholder="Add interview dates, recruiter details, reminders..."
                      value={application.notes}
                      onChange={(event) =>
                        updateApplication(
                          application.id,
                          "notes",
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <button
                    type="button"
                    className="remove-application-button"
                    onClick={() => removeApplication(application.id)}
                  >
                    Remove from Tracker
                  </button>

                </article>
              ))}

            </div>
          ) : (
            <div className="tracker-empty-state">
              <span>📋</span>
              <h3>Your tracker is waiting for its first job!</h3>
              <p>
                Explore the recommended jobs above and click
                "Save Job" to start tracking your applications.
              </p>
            </div>
          )}

          <p className="dashboard-note">
            Your tracker is stored in this browser using localStorage.
            It is a frontend demo and does not submit applications
            to employers.
          </p>

        </section>

      </main>

      <footer className="dashboard-footer">
        <p>Made with care by JobConnect.</p>
      </footer>

    </div>
  );
}

export default CareerDashboard;
