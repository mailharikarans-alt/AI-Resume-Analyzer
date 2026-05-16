require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Set up Multer for file uploads (in memory)
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini (moved to route handler)

// Main analysis endpoint
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
    try {
        const { jobDescription } = req.body;
        const resumeFile = req.file;

        if (!resumeFile) {
            return res.status(400).json({ error: 'Resume PDF is required.' });
        }
        if (!jobDescription) {
            return res.status(400).json({ error: 'Job description is required.' });
        }

        // Parse PDF
        const pdfData = await pdfParse(resumeFile.buffer);
        const resumeText = pdfData.text;

        // Ensure we have a valid key
        require('dotenv').config(); // Re-read to pick up changes without restarting
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
           return res.status(400).json({ error: 'Please set your actual GEMINI_API_KEY in the backend/.env file.' });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `
        You are an expert AI Resume Analyzer and ATS (Applicant Tracking System) optimizer.
        Analyze the following resume against the provided job description.
        
        Return the result ONLY as a valid JSON object with the following structure, and no markdown formatting or extra text:
        {
          "matchScore": <number between 0 and 100>,
          "strengthScore": <number between 0 and 100>,
          "skillsGap": ["skill1", "skill2"],
          "atsSuggestions": ["suggestion1", "suggestion2"],
          "matchedSkills": ["skill1", "skill2"],
          "summary": "A brief summary of the fit."
        }

        Job Description:
        ${jobDescription}

        Resume:
        ${resumeText}
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();
        
        // Clean up markdown block if present
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        
        try {
            const analysisResult = JSON.parse(text);
            res.json(analysisResult);
        } catch (jsonError) {
            console.error('Failed to parse JSON from AI:', text);
            res.status(500).json({ error: 'AI returned invalid format.' });
        }

    } catch (error) {
        console.error('Error analyzing resume:', error);
        res.status(500).json({ error: 'An error occurred during analysis.' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
