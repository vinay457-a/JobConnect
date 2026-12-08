
import { useRef, useState } from "react";
import "./Onboarding.css";

function Onboarding({ onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const formRef = useRef(null);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    degree: "",
    college: "",
    graduationYear: "",
    experience: "Fresher",
    skills: "",
    desiredRole: "",
    preferredLocation: "",
    salary: "",
  });

  const [resume, setResume] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function nextStep() {
    if (!formRef.current.reportValidity()) {
      return;
    }

    setStep((previous) => Math.min(previous + 1, 5));
  }

  function previousStep() {
    setStep((previous) => Math.max(previous - 1, 1));
  }

  function handleResumeChange(e) {
    const file = e.target.files?.[0];

    if (!file) {
      setResume(null);
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    const isWithinSizeLimit = file.size <= 5 * 1024 * 1024;

    if (!isPdf || !isWithinSizeLimit) {
      alert("Please select a PDF file smaller than 5 MB.");
      e.target.value = "";
      setResume(null);
      return;
    }

    setResume(file);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!formRef.current.reportValidity()) {
      return;
    }

    const savedProfile = {
      ...profile,
      resumeName: resume?.name || "",
    };

    try {
      localStorage.setItem(
        "jobconnectProfile",
        JSON.stringify(savedProfile)
      );

      alert("Your career profile has been created!");
      onComplete();
    } catch (error) {
      console.error("Could not save profile:", error);
      alert("Unable to save your profile in this browser.");
    }
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-container">
        <div className="onboarding-header">
          <a href="#home" className="onboarding-logo">
            Job<span>Connect.</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="close-button"
            aria-label="Close onboarding"
          >
            ✕
          </button>
        </div>

        <div className="progress-container">
          <div className="progress-info">
            <span>PROFILE SETUP</span>
            <span>{step}/5</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${step * 20}%` }}
            />
          </div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit}>
          {step === 1 && (
            <section className="form-step">
              <span className="step-label">
                STEP 01 · ABOUT YOU
              </span>

              <h1>Let's get to know you.</h1>
              <p>Tell us a little about yourself.</p>

              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />

              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                required
              />

              <label htmlFor="location">Current Location</label>
              <input
                id="location"
                name="location"
                value={profile.location}
                onChange={handleChange}
                placeholder="City, Country"
                required
              />
            </section>
          )}

          {step === 2 && (
            <section className="form-step">
              <span className="step-label">
                STEP 02 · EDUCATION
              </span>

              <h1>Your education journey.</h1>
              <p>Help us understand your academic background.</p>

              <label htmlFor="degree">Highest Qualification</label>
              <select
                id="degree"
                name="degree"
                value={profile.degree}
                onChange={handleChange}
                required
              >
                <option value="">Select qualification</option>
                <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                <option value="B.Sc.">B.Sc.</option>
                <option value="B.Com.">B.Com.</option>
                <option value="BCA">BCA</option>
                <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                <option value="MBA">MBA</option>
                <option value="Other">Other</option>
              </select>

              <label htmlFor="college">College / University</label>
              <input
                id="college"
                name="college"
                value={profile.college}
                onChange={handleChange}
                placeholder="Enter institution name"
                required
              />

              <label htmlFor="graduationYear">Graduation Year</label>
              <input
                id="graduationYear"
                type="number"
                name="graduationYear"
                value={profile.graduationYear}
                onChange={handleChange}
                placeholder="2026"
                min="1950"
                max="2100"
                required
              />
            </section>
          )}

          {step === 3 && (
            <section className="form-step">
              <span className="step-label">
                STEP 03 · EXPERIENCE
              </span>

              <h1>Show us your strengths.</h1>
              <p>Tell us about your professional abilities.</p>

              <label htmlFor="experience">Experience Level</label>
              <select
                id="experience"
                name="experience"
                value={profile.experience}
                onChange={handleChange}
              >
                <option>Fresher</option>
                <option>Internship</option>
                <option>0-2 Years</option>
                <option>2-5 Years</option>
                <option>5+ Years</option>
              </select>

              <label htmlFor="skills">Your Skills</label>
              <textarea
                id="skills"
                name="skills"
                value={profile.skills}
                onChange={handleChange}
                placeholder="Example: Python, React, JavaScript, SQL"
                rows="5"
                required
              />

              <small>Separate each skill using a comma.</small>
            </section>
          )}

          {step === 4 && (
            <section className="form-step">
              <span className="step-label">
                STEP 04 · CAREER GOALS
              </span>

              <h1>Where do you want to go?</h1>
              <p>
                We'll use these preferences to discover opportunities.
              </p>

              <label htmlFor="desiredRole">Desired Job Role</label>
              <input
                id="desiredRole"
                name="desiredRole"
                value={profile.desiredRole}
                onChange={handleChange}
                placeholder="Example: Python Developer"
                required
              />

              <label htmlFor="preferredLocation">
                Preferred Job Location
              </label>
              <input
                id="preferredLocation"
                name="preferredLocation"
                value={profile.preferredLocation}
                onChange={handleChange}
                placeholder="Hyderabad, Remote, Bangalore..."
                required
              />

              <label htmlFor="salary">
                Expected Annual Salary
              </label>
              <select
                id="salary"
                name="salary"
                value={profile.salary}
                onChange={handleChange}
                required
              >
                <option value="">Select salary range</option>
                <option>Below 3 LPA</option>
                <option>3-5 LPA</option>
                <option>5-8 LPA</option>
                <option>8-12 LPA</option>
                <option>12+ LPA</option>
                <option>Negotiable</option>
              </select>
            </section>
          )}

          {step === 5 && (
            <section className="form-step">
              <span className="step-label">
                STEP 05 · RESUME
              </span>

              <h1>Your experience, on paper.</h1>
              <p>Upload your resume to complete your profile.</p>

              <label className="upload-area" htmlFor="resume">
                <span className="upload-icon">↑</span>

                <strong>
                  {resume ? resume.name : "Upload your resume"}
                </strong>

                <span>
                  {resume
                    ? "Resume selected successfully"
                    : "Choose a PDF file (maximum 5 MB)"}
                </span>

                <input
                  id="resume"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleResumeChange}
                  required
                />
              </label>

              <p className="privacy-note">
                This frontend demo saves your resume filename,
                not the actual PDF. No server upload or AI analysis
                happens yet.
              </p>
            </section>
          )}

          <div className="form-buttons">
            {step > 1 && (
              <button
                type="button"
                className="back-button"
                onClick={previousStep}
              >
                ← Back
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                className="next-button"
                onClick={nextStep}
              >
                Continue →
              </button>
            ) : (
              <button type="submit" className="next-button">
                Complete Profile ✦
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default Onboarding;
