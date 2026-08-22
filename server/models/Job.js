import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({ user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, title:{type:String,required:true,trim:true,maxlength:160}, company:{type:String,default:'',trim:true,maxlength:160}, description:{type:String,required:true}, extractedRequirements:{type:Object,default:{}} },{timestamps:true});
export default mongoose.model('Job', jobSchema);
