

export const addBlog = async (req,res)=>{
       try{
         const {title,subTitle,description, category, isPublished} = JSON.parse(req.body.blog);
         const imageFile = req.file;


         if(!title || !description || !category || !imageFile){
            return res.JSON({Success:false, message:"Missing required fields"})
         }
       } catch(error){

       }
}