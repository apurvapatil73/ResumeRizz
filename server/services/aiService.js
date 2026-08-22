// This boundary keeps any LLM integration on the server. It intentionally never invents facts.
export function improveProjectDescription({ projectName='', technologies=[], currentDescription='' }) {
  const verifiedTech = technologies.map((item) => String(item).trim()).filter(Boolean);
  const factualBase = currentDescription.trim() || `Worked on ${projectName || 'this project'}`;
  const techPhrase = verifiedTech.length ? ` using ${verifiedTech.join(', ')}` : '';
  return {
    oneLine: `${factualBase.replace(/[.\s]+$/, '')}${techPhrase}.`,
    twoLine: [`${factualBase.replace(/[.\s]+$/, '')}${techPhrase}.`, 'Add your own specific responsibility or verified outcome before using this in a resume.'],
    bullets: [`Built ${projectName || 'the project'}${techPhrase}.`, 'Describe the feature you personally owned; do not add tools or results you cannot verify.']
  };
}
