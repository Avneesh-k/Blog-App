import main from "../configs/gemini.js";
import Imagekit from "../configs/imageKit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/Comment.js";

export const addBlog = async (req, res) => {
  try {
    const { title, subTitle, description, category, isPublished } = JSON.parse(req.body.blog);

    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    // Convert buffer to base64
    const base64File = req.file.buffer.toString("base64");

    const uploadResponse = await Imagekit.files.upload({
      file: base64File,
      fileName: req.file.originalname,
      folder: "/blogs"
    });

    // const optimizedImageUrl = Imagekit.url({
    //   path: uploadResponse.filePath,
    //   transformation: [{ quality: "auto" }, { format: "webp" }]
    // });
    // URL with basic transformations


const optimizedImageUrl = Imagekit.helper.buildSrc({
  urlEndpoint:process.env.IMAGEKIT_URL_ENDPOINT,
  src: uploadResponse.filePath,
  transformation: [
    {
      width: 400,
      height: 300,
      crop: 'maintain_ratio',
      quality: 80,
      format: 'webp',
    },
  ],
});
// Result: https://ik.imagekit.io/your_imagekit_id/path/to/image.jpg?tr=w-400,h-300,c-maintain_ratio,q-80,f-webp

    await Blog.create({
      title,
      subTitle,
      description,
      category,
      image: optimizedImageUrl,
      isPublished
    });

    res.json({ success: true, message: "Blog added successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};



export const getAllBlogs = async(req,res)=>{
  try{
      const blogs = await Blog.find({isPublished:true})
      res.json({ success: true,blogs});
  } catch(error){
      res.json({ success: false, message: error.message});
  }
}


export const getBlogById = async(req,res) =>{
  try{
         const {blogid} = req.params;
         const blog = await Blog.findById(blogid) 
         if(!blog){
          return res.json({success:false, message:"Blog not found"})
         }
         res.json({success:true,blog});
  } catch(error){
         res.json({success:false, message:error.message})
  }
}



export const deleteBlogById = async(req,res) =>{
  try{
         const {id} = req.body;
         await Blog.findByIdAndDelete(id)   

         //Delete comment Also
         await Comment.deleteMany({blog:id})
         res.json({success:true,message:'Blog deleted successfully'});
  } catch(error){
         res.json({success:false, message:error.message})
  }
}


export const togglePublish = async (req,res)=>{
  try{
     const {id} = req.body;
     const blog = await Blog.findById(id)
     blog.isPublished = !blog.isPublished;
     await blog.save();
     res.json({success:true,message:'Blog status updated'})
  } catch(error){
    res.json({success:false, message:error.message})
  }
}


export const addComment = async(req,res)=>{
  try{
      const {blog, name, content} = req.body;
      await Comment.create({blog,name,content});
      res.json({success:true, message:"Comment added for review"})
  }catch(error){
    res.json({success:false, message:error.message})
  }
}


export const getBlogComments = async(req,res)=>{
     try{
          const {blogId} = req.body;
          const comments = await Comment.find({blog:blogId, isApproved:true}).sort({createdAt:-1});
          res.json({success:true,comments})
     }catch(error){
      res.json({success:false,message:error.message})
     }
}

export const generateContent = async(req,res)=>{
  try {
       const {prompt} = req.body;
       const content = await main(prompt+' Generate a blog content for this topic in simple text fromat');
       res.json({success:true,content})
  } catch (error) {
    res.json({success:false,message:error.message})
  }
}
