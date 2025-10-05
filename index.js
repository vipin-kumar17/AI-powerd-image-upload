const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const dotenv = require("dotenv");
const ImageKit = require("imagekit");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
app.use(cors());


const storage = multer.memoryStorage()
const upload = multer({ storage });


const imageKit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });


app.get("/", (req, res) => {
  res.send("Server is running!");
});


app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

   
    const uploadResponse = await imageKit.upload({
      file: req.file.buffer,
      fileName: req.file.originalname,
    });

    const imageUrl = uploadResponse.url;

   
    const base64Image =  req.file.buffer.toString("base64");

    const result = await model.generateContent({
      model: "gemini-1.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: "Describe this image in one short sentence." },
            {
              inlineData: {
                mimeType: req.file.mimetype,
                data: base64Image,
              },
            },
          ],
        },
      ],
    });

    const aiCaption =
      result.response?.candidates?.[0]?.content?.parts?.[0]?.text || "No caption";

 
    res.json({
      success: true,
      message: "Image uploaded & AI caption generated!",
      imageUrl,
      aiCaption,
    });

    
    fs.unlinkSync(req.file.path);
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      details: error,
    });
  }
});


const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);


