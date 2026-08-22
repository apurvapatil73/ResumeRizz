import { improveProjectDescription } from '../services/aiService.js';
export const projectImprovement = (req,res) => {
  const { projectName, technologies, currentDescription } = req.body;
  if (!currentDescription?.trim()) return res.status(400).json({ message: 'Current project description is required.' });
  if (technologies && !Array.isArray(technologies)) return res.status(400).json({ message: 'Technologies must be an array.' });
  return res.json({ suggestion: improveProjectDescription({ projectName, technologies, currentDescription }), notice: 'Suggestions only use details you supplied. Review and edit before using them.' });
};
