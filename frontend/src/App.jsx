import { useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

function App() {
  const [cvFile, setCvFile] = useState(null);

  const [jobDescription, setJobDescription] =
    useState("");

  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState(null);

  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      setCvFile(null);
      return;
    }

    setCvFile(file);

    setError("");

    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!cvFile) {
      setError("Please upload your CV.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    setLoading(true);

    setError("");

    setResult(null);

    const formData = new FormData();

    formData.append("cv_file", cvFile);

    formData.append(
      "job_description",
      jobDescription
    );

    try {
      const response = await fetch(
        `${API_URL}/api/analyze`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(
          data.error || "Analysis failed."
        );
      }

      setResult(data);

    } catch (err) {
      setError(
        err.message ||
        "Unable to connect to the server."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCvFile(null);

    setJobDescription("");

    setResult(null);

    setError("");
  };

  return (
    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">

        <div className="brand">

          <div className="brand-icon">
            C
          </div>

          <div>
            <h2>CareerMatch</h2>

            <span>AI Career Intelligence</span>
          </div>

        </div>

        <div className="nav-right">

          <span className="nav-status">
            ● AI Engine Active
          </span>

        </div>

      </nav>


      {/* MAIN CONTENT */}

      <main className="main-container">

        <section className="hero">

          <div className="hero-badge">
            SMART CAREER ANALYSIS
          </div>

          <h1>
            Find Your Perfect
            <span> Career Match</span>
          </h1>

          <p>
            Analyze your CV against a job description
            and discover your skills alignment,
            matching score, and career opportunities.
          </p>

        </section>


        {/* INPUT SECTION */}

        <section className="analysis-grid">

          <div className="input-card">

            <div className="card-heading">

              <div>
                <h2>Upload Your CV</h2>

                <p>
                  Upload your resume in PDF format.
                </p>
              </div>

              <span className="step-number">
                01
              </span>

            </div>


            <label className="upload-area">

              <div className="upload-icon">
                ↑
              </div>

              <h3>
                {cvFile
                  ? cvFile.name
                  : "Drop your CV here"}
              </h3>

              <p>
                Click to browse PDF files
              </p>

              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
              />

            </label>


            <div className="file-info">

              <span>PDF DOCUMENT</span>

              <span>Maximum 5 MB recommended</span>

            </div>

          </div>


          <div className="input-card">

            <div className="card-heading">

              <div>
                <h2>Job Description</h2>

                <p>
                  Paste the job vacancy description.
                </p>
              </div>

              <span className="step-number">
                02
              </span>

            </div>


            <textarea
              className="job-input"
              placeholder="Paste the job description here...

Example:
Junior Software Engineer
Berlin, Germany

Required Skills:
Python, React, JavaScript, SQL,
REST APIs, Git, Docker..."
              value={jobDescription}
              onChange={(event) =>
                setJobDescription(event.target.value)
              }
            />

            <div className="file-info">

              <span>
                {jobDescription.trim().split(/\s+/).filter(Boolean).length}
                {" "}WORDS
              </span>

              <span>
                Include requirements and responsibilities
              </span>

            </div>

          </div>

        </section>


        {/* ACTION */}

        <section className="action-section">

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={loading}
          >

            {loading
              ? "Analyzing Your CV..."
              : "Analyze CV Match →"}

          </button>

          <button
            className="reset-button"
            onClick={handleReset}
          >
            Reset
          </button>

        </section>


        {error && (

          <div className="error-message">
            {error}
          </div>

        )}


        {/* RESULTS */}

        {result && (

          <section className="results-section">

            <div className="results-header">

              <div>
                <div className="hero-badge">
                  ANALYSIS COMPLETED
                </div>

                <h2>
                  Your Matching Report
                </h2>

                <p>
                  Here is your CV analysis.
                </p>
              </div>

              <span className="match-level">
                {result.match_level}
              </span>

            </div>


            {/* SCORE */}

            <div className="score-card">

              <div className="score-circle">

                <div>

                  <h1>
                    {result.matching_score}%
                  </h1>

                  <span>
                    MATCH SCORE
                  </span>

                </div>

              </div>


              <div className="score-details">

                <h3>
                  Your CV Match Analysis
                </h3>

                <p>
                  Your CV and the job description
                  have been analyzed using NLP-based
                  text similarity and skills coverage.
                </p>

                <div className="score-metrics">

                  <div>
                    <span>Text Similarity</span>

                    <strong>
                      {result.similarity_score}%
                    </strong>
                  </div>

                  <div>
                    <span>Skill Coverage</span>

                    <strong>
                      {result.skill_coverage_score}%
                    </strong>
                  </div>

                </div>

              </div>

            </div>


            {/* SKILLS */}

            <div className="skills-grid">

              <div className="skill-card">

                <h3>
                  ✓ Matched Skills
                </h3>

                <p>
                  Skills found in both your CV
                  and the job description.
                </p>

                <div className="skill-tags">

                  {result.matched_skills.length > 0

                    ? result.matched_skills.map(
                        (skill, index) => (

                          <span
                            className="matched-tag"
                            key={index}
                          >
                            {skill}
                          </span>

                        )
                      )

                    : <span>No matched skills found</span>

                  }

                </div>

              </div>


              <div className="skill-card">

                <h3>
                  + Skills to Develop
                </h3>

                <p>
                  Skills mentioned in the job
                  description but not detected in your CV.
                </p>

                <div className="skill-tags">

                  {result.missing_skills.length > 0

                    ? result.missing_skills.map(
                        (skill, index) => (

                          <span
                            className="missing-tag"
                            key={index}
                          >
                            {skill}
                          </span>

                        )
                      )

                    : <span>
                        No missing skills detected
                      </span>

                  }

                </div>

              </div>

            </div>


            {/* RECOMMENDATIONS */}

            <div className="recommendations-card">

              <h3>
                CV Improvement Recommendations
              </h3>

              {result.recommendations.map(
                (recommendation, index) => (

                  <div
                    className="recommendation-item"
                    key={index}
                  >

                    <span>✦</span>

                    <p>
                      {recommendation}
                    </p>

                  </div>

                )
              )}

            </div>


            {/* SUMMARY */}

            <div className="summary-card">

              <h3>
                Analysis Summary
              </h3>

              <div className="summary-grid">

                <div>
                  <span>CV Word Count</span>

                  <strong>
                    {result.cv_word_count}
                  </strong>
                </div>

                <div>
                  <span>Job Description Words</span>

                  <strong>
                    {result.job_description_word_count}
                  </strong>
                </div>

                <div>
                  <span>Detected CV Skills</span>

                  <strong>
                    {result.cv_skills.length}
                  </strong>
                </div>

                <div>
                  <span>Required Job Skills</span>

                  <strong>
                    {result.job_skills.length}
                  </strong>
                </div>

              </div>

            </div>

          </section>

        )}

      </main>


      {/* FOOTER */}

      <footer className="footer">

        <p>
          CareerMatch AI © 2026
        </p>

        <span>
          Built with React, Python & Machine Learning
        </span>

      </footer>

    </div>
  );
}

export default App;