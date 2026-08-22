import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import AnalysisCard from "../components/AnalysisCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Practice listings only: they demonstrate the matching flow and are not claims of active hiring.
const JOB_LISTINGS = [
  { id: 'frontend', company: 'Pixel Orchard', title: 'Frontend Developer', location: 'Bengaluru, India', workMode: 'Hybrid', type: 'Full-time', ctc: '₹6–10 LPA', rounds: '3 rounds', oa: 'Online coding assessment', joining: '30 days after offer', applicationDeadline: '2026-09-15', description: 'Required: React, JavaScript, HTML, CSS, REST APIs, Git\nPreferred: TypeScript, Tailwind CSS\nResponsibilities: Build accessible, responsive interfaces and collaborate with backend engineers.' },
  { id: 'fullstack', company: 'Stack Harbor', title: 'Full Stack Developer', location: 'Remote · India', workMode: 'Remote', type: 'Full-time', ctc: '₹8–14 LPA', rounds: '4 rounds', oa: 'Online coding assessment', joining: 'Immediate to 30 days', applicationDeadline: '2026-09-25', description: 'Required: React, Node.js, Express, MongoDB, REST APIs, Git\nPreferred: TypeScript, Docker, AWS\nResponsibilities: Build and maintain secure end-to-end web application features.' },
  { id: 'backend', company: 'Data Grove', title: 'Backend Developer', location: 'Pune, India', workMode: 'On-site', type: 'Full-time', ctc: '₹7–12 LPA', rounds: '3 rounds', oa: 'Online coding assessment', joining: '30 days after offer', applicationDeadline: '2026-08-15', description: 'Required: Node.js, Express, MongoDB, SQL, REST APIs, Git\nPreferred: Docker, AWS, CI/CD\nResponsibilities: Design APIs, data models, and reliable backend services.' },
  { id: 'analyst', company: 'Insight Loop', title: 'Data Analyst Intern', location: 'Mumbai, India', workMode: 'Hybrid', type: 'Internship', ctc: '₹20–30k/month stipend', rounds: '2 rounds', oa: 'Online case exercise', joining: 'July 2026', applicationDeadline: '2026-09-10', description: 'Required: Python, SQL, Pandas\nPreferred: Machine Learning\nResponsibilities: Analyze data, build reports, and communicate clear insights.' }
];

const TEMPLATE_LOCATIONS = ['Bengaluru, India', 'Pune, India', 'Mumbai, India', 'Hyderabad, India', 'Remote · India'];
const TEMPLATE_TYPES = ['Internship', 'Full-time', 'Part-time'];

const ROLE_LIBRARY = [
  ['Software Engineer', 'JavaScript, Java, Python, Git'], ['Software Developer Intern', 'JavaScript, Git, HTML, CSS'],
  ['Mobile App Developer', 'Java, JavaScript, REST APIs, Git'], ['React Developer', 'React, JavaScript, HTML, CSS, REST APIs'],
  ['Java Developer', 'Java, SQL, Git, REST APIs'], ['Python Developer', 'Python, SQL, Git, REST APIs'],
  ['MERN Stack Developer', 'React, Node.js, Express, MongoDB, JavaScript'], ['DevOps Engineer', 'Docker, AWS, CI/CD, Git'],
  ['Cloud Engineer', 'AWS, Docker, CI/CD, Git'], ['QA Engineer', 'JavaScript, Python, REST APIs, Git'],
  ['Data Scientist', 'Python, SQL, Pandas, NumPy, Machine Learning'], ['Machine Learning Engineer', 'Python, Pandas, NumPy, Machine Learning'],
  ['UI/UX Designer', 'Figma, HTML, CSS'], ['Business Analyst', 'SQL, Python, Agile'],
  ['Cybersecurity Analyst', 'Python, Git, AWS'], ['Product Manager', 'Agile, Figma, SQL'],
  ['Database Developer', 'SQL, PostgreSQL, MongoDB'], ['Systems Engineer', 'Python, Java, Git, AWS'],
  ['HR Executive', 'Communication, Hiring, Recruitment'], ['Sales Executive', 'Communication, CRM, Sales'],
  ['Digital Marketing Executive', 'Marketing, SEO, Analytics'], ['Operations Associate', 'Operations, Excel, Communication'],
  ['Financial Analyst', 'Excel, SQL, Finance'], ['Customer Success Associate', 'Communication, CRM, Customer Support']
].flatMap(([title, skills], roleIndex) => TEMPLATE_LOCATIONS.flatMap((location, locationIndex) => TEMPLATE_TYPES.map((type) => ({ id: `role-${roleIndex}-${locationIndex}-${type}`, company: 'Role template', title, location, workMode: location.includes('Remote') ? 'Remote' : 'Hybrid', type, ctc: 'Not disclosed', rounds: 'To be confirmed', oa: 'To be confirmed', joining: type === 'Internship' ? 'July 2026 intake' : 'To be discussed', applicationDeadline: roleIndex % 8 === 0 ? '2026-08-15' : '2026-09-30', description: `Required: ${skills}\nResponsibilities: Review the actual employer job description before applying. This template is for practicing your resume match.` }))));

function AnalyzerWorkspace({ demoMode = false }) {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resumeLabel, setResumeLabel] = useState("");
  const [locationFilter, setLocationFilter] = useState("Any location");
  const [typeFilter, setTypeFilter] = useState("Any job type");
  const [jobLabel, setJobLabel] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobSearch, setJobSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applications, setApplications] = useState(() => JSON.parse(localStorage.getItem("resumerizz-applications") || "{}"));

  useEffect(() => localStorage.setItem("resumerizz-applications", JSON.stringify(applications)), [applications]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const handleAnalyze = async () => {
    if (!resumeFile) {
      setError("Upload your resume PDF before checking a match.");
      setAnalysis(null);
      return;
    }

    if (!selectedJob) {
      setError("Choose a job listing before checking a match.");
      setAnalysis(null);
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("resumeText", "");
      formData.append("jobDescription", jobDescription.trim());
      formData.append("resumeLabel", resumeLabel.trim());
      formData.append("jobLabel", jobLabel.trim());

      if (resumeFile) {
        formData.append("resumeFile", resumeFile);
      }

      const token = localStorage.getItem("token");

      const headers = demoMode
        ? {}
        : {
            Authorization: `Bearer ${token}`,
          };

      const response = await fetch(`${API_BASE_URL}/api/analyzer${demoMode ? '/demo' : ''}`, {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 && !demoMode) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.assign("/login?reason=session-expired");
          return;
        }
        throw new Error(data.message || "Something went wrong.");
      }

      setAnalysis({
        analysisResult: data.analysis,
        resumeText: data.resumeText,
        jobDescription: data.jobDescription,
        resumeLabel: data.resumeLabel,
        jobLabel: data.jobLabel,
        originalFileName: data.originalFileName,
      });

      setSaved(false);
    } catch (err) {
      setError(err.message || "Failed to analyze resume.");
    } finally {
      setLoading(false);
    }
  };

  const handleJobSelection = (job) => {
    setSelectedJob(job);
    setJobLabel(`${job.title} — ${job.company}`);
    setJobDescription(job.description);
    setError("");
  };

  const hasSearchCriteria = Boolean(jobSearch.trim()) || locationFilter !== "Any location" || typeFilter !== "Any job type";
  const filteredJobs = hasSearchCriteria ? [...JOB_LISTINGS, ...ROLE_LIBRARY].filter((job) => {
    const matchesRole = job.title.toLowerCase().includes(jobSearch.toLowerCase());
    const matchesLocation = locationFilter === "Any location" || job.location.includes(locationFilter);
    const matchesType = typeFilter === "Any job type" || job.type === typeFilter;
    return matchesRole && matchesLocation && matchesType;
  }) : [];
  const isExpired = (job) => new Date(`${job.applicationDeadline}T23:59:59`) < new Date();
  const updateApplication = (event, job, status) => { event.stopPropagation(); if (!isExpired(job) || status === "cancelled") setApplications((current) => ({ ...current, [job.id]: status })); };

  const handleSaveAnalysis = async () => {
    if (!analysis || demoMode) return;

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/api/analyzer/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          resumeText: analysis.resumeText,
          jobDescription: analysis.jobDescription,
          analysisResult: analysis.analysisResult,
          resumeLabel: analysis.resumeLabel,
          jobLabel: analysis.jobLabel,
          originalFileName: analysis.originalFileName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.assign("/login?reason=session-expired");
          return;
        }
        throw new Error(data.message || "Failed to save analysis.");
      }

      setSaved(true);
    } catch (err) {
      console.error("Save error:", err);
      alert(err.message || "Failed to save analysis.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/90 backdrop-blur">
        <div className="w-full px-6 py-5 sm:px-8 xl:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-300">
                {demoMode ? "Public Demo Mode" : "AI-Powered Resume Review"}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                ResumeRizz
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
                {demoMode
                  ? "Try the analyzer instantly without creating an account. Saving and history are available in full account mode."
                  : "Transparent job matching, skill gaps, and feedback that never invents experience."}
              </p>
            </div>

            <div className="flex gap-3">
              {demoMode ? (
                <>
                  <Link
                    to="/"
                    className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Back Home
                  </Link>
                  <Link
                    to="/signup"
                    className="flex items-center justify-center rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  >
                    Create Account
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/"
                    className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Home
                  </Link>

                  <Link
                    to="/history"
                    className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    View History
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="w-full px-6 py-6 sm:px-8 xl:px-10">
        <div className="grid items-start gap-6 2xl:grid-cols-[1.03fr_0.97fr]">
          <section className="rounded-[28px] border border-slate-300 bg-slate-100 text-slate-900 shadow-2xl 2xl:sticky 2xl:top-6 2xl:h-[calc(100vh-150px)]">
            <div className="flex h-full flex-col p-5 sm:p-6 xl:p-7">
              <div className="mb-5 flex-shrink-0">
                <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="max-w-3xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">
                      Resume Input
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                      Analyze your resume draft
                    </h2>
                    <p className="mt-3 text-base leading-7 text-slate-600">
                      Upload your PDF once, select a role from the job board,
                      and get a transparent ATS-style match analysis.
                    </p>
                  </div>

                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-2">
                <div className="mb-5 grid gap-4 lg:grid-cols-3">
                  <div className="rounded-[24px] border border-slate-300 bg-white/80 p-4">
                    <label className="mb-3 block text-sm font-semibold text-slate-800">Preferred job location</label>
                    <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="w-full rounded-[18px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"><option>Any location</option><option>Bengaluru</option><option>Pune</option><option>Mumbai</option><option>Hyderabad</option><option>Remote</option></select>
                  </div>

                  <div className="rounded-[24px] border border-slate-300 bg-white/80 p-4">
                    <label className="mb-3 block text-sm font-semibold text-slate-800">
                      Search job role
                    </label>
                    <input
                      type="text"
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      placeholder="Try: software, data, cloud, developer..."
                      list="role-suggestions"
                      className="w-full rounded-[18px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                    />
                    <datalist id="role-suggestions">{[...JOB_LISTINGS, ...ROLE_LIBRARY].map((job) => <option key={job.id} value={job.title} />)}</datalist>
                  </div>
                  <div className="rounded-[24px] border border-slate-300 bg-white/80 p-4">
                    <label className="mb-3 block text-sm font-semibold text-slate-800">Job type</label>
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full rounded-[18px] border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"><option>Any job type</option><option>Internship</option><option>Full-time</option><option>Part-time</option></select>
                  </div>
                </div>

                <div className="mt-5 rounded-[28px] border border-slate-300 bg-white/80 p-4">
                  <label className="mb-3 block text-sm font-semibold text-slate-800">
                    Upload Your Resume (PDF)
                  </label>

                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => { const file = e.target.files[0] || null; setResumeFile(file); if (file) setResumeLabel(file.name.replace(/\.pdf$/i, "")); }}
                    className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700"
                  />

                  {resumeFile && (
                    <p className="mt-3 text-sm text-slate-500">
                      Selected file: {resumeFile.name}
                    </p>
                  )}
                </div>

                <div className="mt-5 rounded-[28px] border border-slate-300 bg-white/80 p-4">
                  <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-slate-800">{hasSearchCriteria ? `Matching roles (${filteredJobs.length})` : 'Find matching roles'}</p><p className="mt-1 text-xs text-slate-500">Practice listings are not claims of active company hiring.</p></div><span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-800">{selectedJob ? '1 selected' : 'Select one'}</span></div>
                  {!hasSearchCriteria && <p className="mt-4 rounded-xl border border-cyan-100 bg-cyan-50 p-4 text-sm leading-6 text-slate-700">Select a location or job type, or type a role such as <b>software</b>, <b>HR</b>, or <b>data</b>. Matching roles will appear here.</p>}
                  {hasSearchCriteria && <div className="mt-4 grid gap-3">{filteredJobs.map((job) => {
                    const status = applications[job.id];
                    const expired = isExpired(job);
                    return <article key={job.id} onClick={() => handleJobSelection(job)} className={`cursor-pointer rounded-2xl border p-4 text-left transition ${selectedJob?.id === job.id ? 'border-cyan-500 bg-cyan-50 ring-2 ring-cyan-500/20' : 'border-slate-200 bg-white hover:border-cyan-300'}`}>
                      <div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-slate-900">{job.title}</p><p className="mt-1 text-sm text-cyan-700">{job.company}</p></div><span className={`rounded-full px-2 py-1 text-xs font-semibold ${expired ? 'bg-slate-200 text-slate-600' : status === 'applied' ? 'bg-green-100 text-green-700' : status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-cyan-100 text-cyan-700'}`}>{expired ? 'Application closed' : status === 'applied' ? 'Applied' : status === 'cancelled' ? 'Cancelled' : 'Open'}</span></div>
                      <p className="mt-2 text-sm text-slate-600">{job.location} · {job.type} · {job.workMode}</p><div className="mt-3 grid gap-1 text-xs text-slate-500 sm:grid-cols-4"><span>{job.ctc}</span><span>{job.rounds}</span><span>{job.oa}</span><span>Join: {job.joining}</span></div>
                      <div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-xs text-slate-500">Deadline: {new Date(`${job.applicationDeadline}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>{!expired && status !== 'applied' && <button type="button" onClick={(event) => updateApplication(event, job, 'applied')} className="rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-500">Apply</button>}{status === 'applied' && <button type="button" onClick={(event) => updateApplication(event, job, 'cancelled')} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100">Cancel application</button>}{status === 'cancelled' && !expired && <button type="button" onClick={(event) => updateApplication(event, job, 'applied')} className="rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 hover:bg-cyan-100">Apply again</button>}</div>
                    </article>;
                  })}</div>}
                  {hasSearchCriteria && !filteredJobs.length && <p className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">No roles match all three filters. Change a filter or try another role search.</p>}
                  {selectedJob && <details className="mt-4 rounded-2xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer text-sm font-semibold text-slate-800">View job description and hiring details</summary><p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">{jobDescription}</p><div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-4"><span><b>Compensation:</b> {selectedJob.ctc}</span><span><b>Interview process:</b> {selectedJob.rounds}</span><span><b>Assessment:</b> {selectedJob.oa}</span><span><b>Expected joining:</b> {selectedJob.joining}</span></div></details>}
                </div>

                {error && (
                  <div className="mt-5 rounded-2xl border border-red-300 bg-red-100/70 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}
              </div>

              <div className="mt-4 flex-shrink-0 border-t border-slate-300 pt-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-slate-800">
                      Best results come from resumes that include projects,
                      technical skills, experience, and measurable impact.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Include technologies used, your contributions, and
                      verified outcomes.
                    </p>
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={loading || !resumeFile || !selectedJob}
                    className="inline-flex min-w-[190px] items-center justify-center rounded-2xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? "Analyzing Resume..." : "Analyze Resume"}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside className="rounded-[28px] border border-white/10 bg-slate-900 shadow-2xl 2xl:sticky 2xl:top-6 2xl:h-[calc(100vh-150px)]">
            <div className="flex h-full flex-col p-5 sm:p-6 xl:p-7">
              <div className="mb-5 flex-shrink-0">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
                  Analysis Result
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
                  Resume evaluation output
                </h2>
                <p className="mt-3 text-base leading-7 text-slate-400">
                  Review the generated feedback to understand how your resume is
                  currently positioned and where it can be improved.
                </p>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-2">
                <AnalysisCard
                  analysis={analysis?.analysisResult || null}
                  loading={loading}
                />
              </div>

              {analysis && (
                <div className="mt-4 flex-shrink-0 border-t border-white/10 pt-4">
                  {demoMode ? (
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 h-2 w-2 rounded-full bg-amber-400" />

                        <div className="flex-1">
                          <p className="text-sm font-semibold text-amber-300">
                            Demo Mode
                          </p>

                          <p className="mt-1 text-sm leading-6 text-slate-300">
                            Save, history, and deletion are available in full account mode.
                            Create an account to unlock the full experience.
                          </p>

                          <div className="mt-3">
                            <Link
                              to="/signup"
                              className="inline-flex items-center rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-amber-300"
                            >
                              Create Account
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleSaveAnalysis}
                      disabled={saving || saved}
                      className="w-full rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saved ? "Saved ✔" : saving ? "Saving..." : "Save Analysis"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default AnalyzerWorkspace;
