import Resume from '../models/Resume.js';
import Job from '../models/Job.js';
import { extractJobRequirements, extractStructuredResume } from '../services/matchingService.js';

const findOwned = async (Model, req, res) => {
  const item = await Model.findOne({ _id: req.params.id, user: req.user.userId });
  if (!item) { res.status(404).json({ message: 'Item not found.' }); return null; }
  return item;
};
export const listResumes = async (req,res) => res.json(await Resume.find({user:req.user.userId}).sort({createdAt:-1}));
export const createResume = async (req,res) => { const {versionName,extractedText,fileName=''}=req.body; if(!versionName?.trim()||!extractedText?.trim()) return res.status(400).json({message:'Version name and resume text are required.'}); const resume=await Resume.create({user:req.user.userId,versionName,extractedText,fileName,structuredData:extractStructuredResume(extractedText)}); res.status(201).json(resume); };
export const updateResume = async (req,res) => { const item=await findOwned(Resume,req,res); if(!item)return; const {versionName,extractedText}=req.body; if(versionName)item.versionName=versionName; if(extractedText){item.extractedText=extractedText;item.structuredData=extractStructuredResume(extractedText);} await item.save();res.json(item); };
export const removeResume = async (req,res) => { const item=await findOwned(Resume,req,res);if(!item)return;await item.deleteOne();res.status(204).end(); };
export const listJobs = async (req,res) => res.json(await Job.find({user:req.user.userId}).sort({createdAt:-1}));
export const createJob = async (req,res) => { const {title,company='',description}=req.body;if(!title?.trim()||!description?.trim())return res.status(400).json({message:'Job title and description are required.'});const job=await Job.create({user:req.user.userId,title,company,description,extractedRequirements:extractJobRequirements(description)});res.status(201).json(job); };
export const removeJob = async (req,res) => { const item=await findOwned(Job,req,res);if(!item)return;await item.deleteOne();res.status(204).end(); };
