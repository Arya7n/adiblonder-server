const fs = require('fs');
const path = require('path');
const multer = require('multer');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

console.log('📸 Image Controller initialized');

const storage = multer.diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const filename = `${Date.now()}_${file.originalname}`;
    console.log(`📁 File will be saved as: ${filename}`);
    cb(null, filename);
  }
});

const upload = multer({ storage }).single('image');

exports.uploadImage = (req, res) => {
  console.log('🔄 Starting image upload process');
  
  upload(req, res, async (err) => {
    if (err) {
      console.error('❌ Upload error:', err);
      return res.status(500).send(err);
    }

    try {
      console.log('✅ File uploaded successfully');
      console.log('📝 File details:', {
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype
      });

      // Read the file and convert to base64
      const imagePath = path.join(__dirname, '..', 'uploads', req.file.filename);
      console.log('📂 Reading file from:', imagePath);
      
      const imageBuffer = fs.readFileSync(imagePath);
      console.log('📊 Image buffer size:', imageBuffer.length, 'bytes');
      
      const base64Image = imageBuffer.toString('base64');
      console.log('🔄 Image converted to base64');

      console.log('🤖 Sending request to OpenAI API...');
      const analysis = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Analyze this food image and estimate calories.' },
            { 
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }]
      });

      console.log('✅ Received response from OpenAI');
      console.log('📝 Analysis result:', analysis.choices[0].message.content);

      res.json({ calories: analysis.choices[0].message.content });
    } catch (error) {
      console.error('❌ Error processing image:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        type: error.type
      });
      res.status(500).json({ error: 'Error processing image' });
    }
  });
};
