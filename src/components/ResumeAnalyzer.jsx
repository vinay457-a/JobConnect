
import { useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "./ResumeAnalyzer.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// Skills required for each job role
const roleSkills = {
  "Python Developer": [
    "Python", "Django", "SQL", "Git", "REST API",
  ],
  "Frontend Developer": [
    "HTML", "CSS", "JavaScript", "React", "Git",
  ],
  "Full Stack Developer": [
    "HTML", "CSS", "JavaScript", "React", "Node.js", "SQL",
  ],
  "Java Developer": [
    "Java", "SQL", "OOP", "Git", "Data Structures",
  ],
  "Data Analyst": [
    "Python", "SQL", "Excel", "Power BI", "Statistics",
  ],
};

// Skills that our analyzer can detect
const availableSkills = [
  "Python", "Java", "JavaScript", "React", "Django",
  "HTML", "CSS", "SQL", "Git", "Node.js", "C++",
  "Machine Learning", "Data Structures", "REST API",
  "Excel", "Power BI", "Statistics", "OOP",
];

// Learning roadmap for different skills
const learningPaths = {
  Python: {
    level: "Beginner",
    topics: [
      "Variables and data types",
      "Conditions and loops",
      "Functions and OOP",
    ],
    task: "Build a Python-based expense tracker.",
  },
  Java: {
    level: "Beginner",
    topics: [
      "Java syntax",
      "OOP concepts",
      "Collections and exceptions",
    ],
    task: "Build a simple banking application.",
  },
  JavaScript: {
    level: "Beginner",
    topics: [
      "Variables and functions",
      "DOM manipulation",
      "Promises and async/await",
    ],
    task: "Build an interactive to-do application.",
  },
  React: {
    level: "Intermediate",
    topics: [
      "Components and props",
      "State and hooks",
      "React Router and APIs",
    ],
    task: "Build a job listing application.",
  },
  Django: {
    level: "Intermediate",
    topics: [
      "Models and views",
      "URLs and templates",
      "Django REST Framework",
    ],
    task: "Build a job portal backend.",
  },
  HTML: {
    level: "Beginner",
    topics: [
      "Semantic HTML",
      "Forms",
      "Accessibility",
    ],
    task: "Create a responsive personal portfolio.",
  },
  CSS: {
    level: "Beginner",
    topics: [
      "Selectors and box model",
      "Flexbox and Grid",
      "Responsive design",
    ],
    task: "Design a responsive landing page.",
  },
  SQL: {
    level: "Beginner",
    topics: [
      "SELECT and filtering",
      "JOIN operations",
      "Grouping and subqueries",
    ],
    task: "Create and query a student database.",
  },
  Git: {
    level: "Beginner",
    topics: [
      "Repositories and commits",
      "Branches and merging",
      "GitHub collaboration",
    ],
    task: "Upload a project to GitHub and practise branches.",
  },
  "Node.js": {
    level: "Intermediate",
    topics: [
      "Node.js fundamentals",
      "Express.js",
      "REST APIs",
    ],
    task: "Create a simple REST API.",
  },
  "C++": {
    level: "Beginner",
    topics: [
      "Syntax and functions",
      "OOP",
      "STL and problem solving",
    ],
    task: "Solve beginner programming problems.",
  },
  "Machine Learning": {
    level: "Intermediate",
    topics: [
      "NumPy and Pandas",
      "Data preprocessing",
      "Model training",
    ],
    task: "Build a basic prediction model.",
  },
  "Data Structures": {
    level: "Intermediate",
    topics: [
      "Arrays and strings",
      "Stacks and queues",
      "Trees and graphs",
    ],
    task: "Solve five beginner DSA problems.",
  },
  "REST API": {
    level: "Intermediate",
    topics: [
      "HTTP methods",
      "Request and response",
      "API testing",
    ],
    task: "Build and test a CRUD API.",
  },
  Excel: {
    level: "Beginner",
    topics: [
      "Formulas",
      "Sorting and filtering",
      "Pivot tables",
    ],
    task: "Create a monthly expense report.",
  },
  "Power BI": {
    level: "Intermediate",
    topics: [
      "Data import",
      "Data modelling",
      "Dashboard creation",
    ],
    task: "Build a sales analytics dashboard.",
  },
  Statistics: {
    level: "Beginner",
    topics: [
      "Mean and median",
      "Probability",
      "Distributions",
    ],
    task: "Analyze a small dataset.",
  },
  OOP: {
    level: "Beginner",
    topics: [
      "Classes and objects",
      "Inheritance",
      "Polymorphism",
    ],
    task: "Build a library management system.",
  },
};

// Detect skills in extracted resume text
function findSkills(resumeText) {
  return availableSkills.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(^|\\W)${escaped}(\\W|$)`, "i");

    return pattern.test(resumeText);
  });
}

// Load saved learning progress
function getSavedProgress() {
  try {
    return (
      JSON.parse(
        localStorage.getItem("jobconnectLearningProgress")
      ) || {}
    );
  } catch {
    return {};
  }
}

function ResumeAnalyzer({ onAnalysisComplete }) {
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("Python Developer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Progress is stored separately for each selected role
  const [completedByRole, setCompletedByRole] =
    useState(getSavedProgress);

  const completedSkills = completedByRole[role] || [];

  // Save learning progress whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        "jobconnectLearningProgress",
        JSON.stringify(completedByRole)
      );
    } catch (err) {
      console.error("Could not save learning progress:", err);
    }
  }, [completedByRole]);

  // Handle resume upload
  function handleFileChange(event) {
    const selectedFile = event.target.files[0];

    setError("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Your PDF must be smaller than 5 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  }

  // Extract and analyze resume
  async function analyzeResume() {
    if (!file) {
      setError("Please select a resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
      });

      const pdf = await loadingTask.promise;
      let extractedText = "";

      // Read text from every PDF page
      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        extractedText +=
          content.items.map((item) => item.str || "").join(" ") + " ";
      }

      if (!extractedText.trim()) {
        throw new Error(
          "No readable text found. This PDF may be a scanned image."
        );
      }

      // Detect skills
      const detectedSkills = findSkills(extractedText);
      const requiredSkills = roleSkills[role];

      // Find matching skills
      const matchedSkills = requiredSkills.filter((skill) =>
        detectedSkills.includes(skill)
      );

      // Find missing skills
      const missingSkills = requiredSkills.filter(
        (skill) => !detectedSkills.includes(skill)
      );

      // Calculate skill match percentage
      const matchPercentage = Math.round(
        (matchedSkills.length / requiredSkills.length) * 100
      );

      // Create analysis result
      const analysis = {
        fileName: file.name,
        pageCount: pdf.numPages,
        detectedSkills,
        matchedSkills,
        missingSkills,
        matchPercentage,
      };

      setResult(analysis);

      // Send detected skills to CareerDashboard
      if (onAnalysisComplete) {
        onAnalysisComplete({
          detectedSkills,
          fileName: file.name,
          analyzedAt: new Date().toISOString(),
        });
      }

    } catch (err) {
      console.error("Resume analysis error:", err);

      setError(
        err.message || "Something went wrong while reading your PDF."
      );
    } finally {
      setLoading(false);
    }
  }

  // Mark a learning skill as completed or undo it
  function toggleCompleted(skill) {
    setCompletedByRole((previous) => {
      const currentSkills = previous[role] || [];

      const updatedSkills = currentSkills.includes(skill)
        ? currentSkills.filter((item) => item !== skill)
        : [...currentSkills, skill];

      return {
        ...previous,
        [role]: updatedSkills,
      };
    });
  }

  // Find the first skill that the user has not completed
  const nextSkill = result
    ? result.missingSkills.find(
        (skill) => !completedSkills.includes(skill)
      )
    : null;

  const completedCount = result
    ? result.missingSkills.filter((skill) =>
        completedSkills.includes(skill)
      ).length
    : 0;

  const progressPercentage =
    result && result.missingSkills.length > 0
      ? Math.round(
          (completedCount / result.missingSkills.length) * 100
        )
      : 100;

  return (
    <section className="resume-analyzer-section">

      <div className="resume-analyzer-heading">
        <span className="dashboard-eyebrow">
          RESUME INTELLIGENCE
        </span>

        <h2>Understand Your Resume</h2>

        <p>
          Discover your skills and identify what you need
          to improve for your dream job.
        </p>
      </div>

      <div className="resume-analyzer-card">

        <label className="resume-upload-box">
          <span className="resume-upload-icon">📄</span>

          <strong>
            {file ? file.name : "Upload Your Resume"}
          </strong>

          <span>Choose a PDF file (maximum 5 MB)</span>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
          />
        </label>

        <div className="resume-role-selection">
          <label htmlFor="targetRole">
            Select your target job role
          </label>

          <select
            id="targetRole"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setResult(null);
            }}
          >
            {Object.keys(roleSkills).map((jobRole) => (
              <option value={jobRole} key={jobRole}>
                {jobRole}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="resume-error">{error}</p>
        )}

        <button
          type="button"
          className="analyze-resume-button"
          onClick={analyzeResume}
          disabled={!file || loading}
        >
          {loading ? "Analyzing Resume..." : "Analyze My Resume →"}
        </button>

      </div>

      {result && (
        <div className="resume-results">

          <div className="resume-result-heading">
            <div>
              <span className="dashboard-eyebrow">
                ANALYSIS COMPLETE
              </span>

              <h3>Your Resume Insights</h3>

              <p>
                {result.fileName} · {result.pageCount} page(s)
              </p>
            </div>

            <div className="resume-score">
              <strong>{result.matchPercentage}%</strong>
              <span>Skill Match</span>
            </div>
          </div>

          <div className="resume-progress-track">
            <div
              className="resume-progress-fill"
              style={{ width: `${result.matchPercentage}%` }}
            />
          </div>

          <div className="resume-skill-columns">

            <div className="resume-skill-group">
              <h4>✓ Matched Skills</h4>

              {result.matchedSkills.length > 0 ? (
                <div className="resume-skill-list">
                  {result.matchedSkills.map((skill) => (
                    <span className="matched-skill" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>No matching skills detected yet.</p>
              )}
            </div>

            <div className="resume-skill-group">
              <h4>＋ Skills to Improve</h4>

              {result.missingSkills.length > 0 ? (
                <div className="resume-skill-list">
                  {result.missingSkills.map((skill) => (
                    <span className="missing-skill" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>All listed role skills were detected!</p>
              )}
            </div>

          </div>

          <div className="resume-detected-section">
            <h4>All Detected Skills</h4>

            <div className="resume-skill-list">
              {result.detectedSkills.length > 0 ? (
                result.detectedSkills.map((skill) => (
                  <span className="detected-skill" key={skill}>
                    {skill}
                  </span>
                ))
              ) : (
                <p>No supported skills detected in the PDF.</p>
              )}
            </div>
          </div>

          {/* PERSONALIZED LEARNING ROADMAP */}

          <div className="career-roadmap">

            <div className="roadmap-heading">
              <span className="dashboard-eyebrow">
                YOUR NEXT STEPS
              </span>

              <h3>Your Personalized Learning Roadmap</h3>

              <p>
                Complete these learning goals to strengthen
                your profile for {role}.
              </p>
            </div>

            <div className="roadmap-progress">
              <span>Learning progress</span>

              <strong>
                {completedCount} / {result.missingSkills.length} completed
              </strong>
            </div>

            <div className="roadmap-progress-track">
              <div
                className="roadmap-progress-fill"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {/* NEXT SKILL RECOMMENDATION */}

            {nextSkill ? (
              <div className="next-skill-card">
                <span className="dashboard-eyebrow">
                  RECOMMENDED NEXT SKILL
                </span>

                <h3>{nextSkill}</h3>

                <p>
                  Focus on this skill next. Complete its topics
                  and practical challenge to move forward.
                </p>

                <span className="next-skill-level">
                  {learningPaths[nextSkill]?.level || "Recommended"} level
                </span>
              </div>
            ) : (
              <div className="roadmap-success">
                <h3>🎉 Learning roadmap completed!</h3>

                <p>
                  You've marked every missing skill as completed.
                  Consider updating your resume with your new
                  skills and projects, then analyze it again.
                </p>
              </div>
            )}

            {/* ALL SKILL CARDS */}

            {result.missingSkills.length > 0 ? (
              <div className="roadmap-cards">

                {result.missingSkills.map((skill, index) => {
                  const path = learningPaths[skill];
                  const isCompleted = completedSkills.includes(skill);
                  const isNext = skill === nextSkill;

                  return (
                    <article
                      className={`roadmap-card ${
                        isCompleted ? "roadmap-completed" : ""
                      } ${isNext ? "roadmap-next" : ""}`}
                      key={skill}
                    >

                      <div className="roadmap-card-heading">
                        <span className="roadmap-number">
                          {isCompleted ? "✓" : index + 1}
                        </span>

                        <div>
                          <h4>{skill}</h4>

                          <small>
                            {path?.level || "Recommended"}
                          </small>
                        </div>

                        <span className="roadmap-status">
                          {isCompleted
                            ? "Completed"
                            : isNext
                              ? "Next step"
                              : "Upcoming"}
                        </span>
                      </div>

                      {path && (
                        <>
                          <p className="roadmap-label">
                            Topics to cover
                          </p>

                          <ul>
                            {path.topics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ul>

                          <div className="roadmap-task">
                            <strong>Practical project challenge</strong>
                            <p>{path.task}</p>
                          </div>
                        </>
                      )}

                      <button
                        type="button"
                        className="roadmap-complete-button"
                        onClick={() => toggleCompleted(skill)}
                      >
                        {isCompleted
                          ? "Undo Completion"
                          : "Mark as Completed ✓"}
                      </button>

                    </article>
                  );
                })}

              </div>
            ) : (
              <p className="roadmap-success">
                No missing skills were identified for this role.
              </p>
            )}

          </div>

          <p className="resume-disclaimer">
            This is a keyword-based demo analysis, not an AI
            assessment or guarantee of job eligibility. Learning
            progress records your self-reported completion.
          </p>

        </div>
      )}

    </section>
  );
}

export default ResumeAnalyzer;
