import Imagekit from "../configs/imageKit.js";
import Blog from "../models/Blog.js";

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
