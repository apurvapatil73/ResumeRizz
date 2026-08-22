import mongoose from 'mongoose';
const resumeSchema = new mongoose.Schema({ user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, versionName:{type:String,required:true,trim:true,maxlength:100}, fileName:{type:String,default:''}, extractedText:{type:String,required:true}, structuredData:{type:Object,default:{}} },{timestamps:true});
export default mongoose.model('Resume', resumeSchema);
