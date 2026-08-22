// Deterministic matching is the reliable fallback when an AI provider is unavailable.
export const SKILLS = ['JavaScript','TypeScript','React','Next.js','Node.js','Express','MongoDB','PostgreSQL','SQL','Python','Java','C++','REST APIs','GraphQL','Git','GitHub','Docker','Kubernetes','AWS','Azure','HTML','CSS','Tailwind CSS','Machine Learning','Pandas','NumPy','Flask','Django','Figma','Agile','CI/CD'];
const aliases = { React:['react','react.js','reactjs'], 'Node.js':['node','node.js','nodejs'], 'REST APIs':['rest api','restful api','rest apis'], 'Next.js':['next.js','nextjs'], 'CI/CD':['ci/cd','continuous integration'], 'Tailwind CSS':['tailwind','tailwind css'] };
const clean = (text='') => ` ${text.toLowerCase().replace(/[^a-z0-9+#./ -]/g, ' ')} `;
const includes = (text, term) => clean(text).includes(` ${term.toLowerCase()} `);
export function findSkills(text='') { return SKILLS.filter((skill) => (aliases[skill] || [skill]).some((term) => includes(text, term))); }
export function extractStructuredResume(text='') {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const collect = (words) => lines.filter((line) => new RegExp(words, 'i').test(line)).slice(0, 8);
  return { name: lines[0] || '', email: text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0] || '', phone: text.match(/(?:\+?\d[\d ()-]{7,}\d)/)?.[0] || '', skills: findSkills(text), education: collect('university|college|bachelor|master|education'), experience: collect('experience|intern|engineer|developer|worked'), projects: collect('project|developed|built|created'), certifications: collect('certif|course|credential') };
}
export function extractJobRequirements(text='') {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const requiredText = lines.filter((line) => /required|must have|qualification|need to have/i.test(line)).join(' ');
  const preferredText = lines.filter((line) => /preferred|nice to have|bonus|plus/i.test(line)).join(' ');
  const requiredSkills = findSkills(requiredText || text); const preferredSkills = findSkills(preferredText).filter((skill) => !requiredSkills.includes(skill));
  return { requiredSkills, preferredSkills, responsibilities: lines.filter((line) => /responsib|you will|role/i.test(line)).slice(0, 8) };
}
const percent = (matched, total) => total ? Math.round((matched / total) * 100) : 100;
export function createDeterministicAnalysis(resumeText, jobDescription='') {
  const resume = extractStructuredResume(resumeText), job = extractJobRequirements(jobDescription);
  const jobSkills = [...new Set([...job.requiredSkills, ...job.preferredSkills])];
  const matchedSkills = jobSkills.filter((skill) => resume.skills.includes(skill));
  const requiredMissingSkills = job.requiredSkills.filter((skill) => !resume.skills.includes(skill));
  const preferredMissingSkills = job.preferredSkills.filter((skill) => !resume.skills.includes(skill));
  const keywordScore = jobDescription ? percent(matchedSkills.length, jobSkills.length) : 0;
  const skillScore = jobDescription ? percent(job.requiredSkills.filter((s) => resume.skills.includes(s)).length, job.requiredSkills.length) : Math.min(100, resume.skills.length * 12);
  const experienceScore = /experience|intern|worked|employment/i.test(resumeText) ? 100 : 0, educationScore = /education|university|college|bachelor|master/i.test(resumeText) ? 100 : 0, projectScore = /project|developed|built|created/i.test(resumeText) ? 100 : 0;
  const overallScore = jobDescription ? Math.round(skillScore*.4 + keywordScore*.2 + experienceScore*.2 + educationScore*.1 + projectScore*.1) : Math.round((Math.min(100,resume.skills.length*12)+experienceScore+educationScore+projectScore)/4);
  const missingSkills = [...requiredMissingSkills, ...preferredMissingSkills];
  return { overallScore, atsMatchScore: jobDescription ? overallScore : null, scoreBreakdown: { skills:skillScore, keywords:keywordScore, experience:experienceScore, education:educationScore, projects:projectScore }, scoringFormula:'Skills 40% + keyword coverage 20% + experience section 20% + education section 10% + projects section 10%. This is not an official ATS score.', summary: jobDescription ? `${matchedSkills.length} of ${jobSkills.length} detected job skills are present. This transparent score is a comparison, not a hiring decision.` : 'Add a job description to calculate a targeted Job Match Score.', strengths: resume.skills.length ? [`Detected skills: ${resume.skills.join(', ')}.`, projectScore ? 'Project content was detected.' : 'A dedicated skills section is present.'] : ['Add a clear Skills section to improve reliable matching.'], weaknesses: missingSkills.length ? [`Not detected for this job: ${missingSkills.join(', ')}. Only add a skill if it is true for you.`] : ['Make each project description explain your own contribution.'], matchedKeywords:matchedSkills, missingKeywords:missingSkills, matchedSkills, requiredMissingSkills, preferredMissingSkills, atsSuggestions: missingSkills.length ? [`If you genuinely used ${missingSkills.join(', ')}, add truthful context under Skills or Projects.`] : ['Keep job-relevant, truthful skills in a clearly labelled Skills section.'], suggestions:['Use action verbs and explain what you personally built. Add measured outcomes only when you can verify them.'], learningRoadmap: missingSkills.map((skill) => ({ skill, priority:requiredMissingSkills.includes(skill)?'High':'Medium', reason:`${skill} appears ${requiredMissingSkills.includes(skill)?'as a required':'as a preferred'} skill in this job description.` })), sectionAnalysis:[{section:'Skills',score:Math.min(10,resume.skills.length),reason:resume.skills.length?'Recognized skills were found.':'No recognized skills were found.'},{section:'Experience',score:experienceScore/10,reason:experienceScore?'Experience content was detected.':'Add experience or relevant internship content if applicable.'},{section:'Projects',score:projectScore/10,reason:projectScore?'Project content was detected.':'Add projects you actually built.'}], extractedResume:resume, extractedJob:job };
}
