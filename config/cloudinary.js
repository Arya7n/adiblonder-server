const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,      
  api_key:    process.env.CLOUDINARY_API_KEY,         
  api_secret: process.env.CLOUDINARY_API_SECRET        
});


const uploadToCloudinary = (buffer, publicId) =>{
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'whatsapp-images',
        public_id: publicId,
        overwrite: true,
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });
}


module.exports = { uploadToCloudinary, cloudinary } 
