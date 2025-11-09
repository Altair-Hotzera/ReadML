import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const PORT = 3000;

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

app.post('/api/generate-readme', async (req, res) => {
    try {
        const { name, description, fields, images } = req.body;

        let fieldsText = '';
        fields.forEach((field, index) => {
            if (field.name && field.value) {
                fieldsText += `${field.name}: ${field.value}\n`;
            }
        });

let imagesText = '';
if (images && images.length > 0) {
    imagesText = `\n\nThe user has provided ${images.length} image(s). Place these images strategically in appropriate sections.\n`;
    images.forEach((img, index) => {
        imagesText += `Image ${index + 1} caption: ${img.caption || 'No caption'}\n`;
    });
    imagesText += '\nCRITICAL INSTRUCTIONS FOR IMAGES:\n';
    imagesText += '1. Use HTML <img> tags ONLY, never use markdown ![]()\n';
    imagesText += '2. Format: <img src="IMAGE_PLACEHOLDER_${index}" alt="" style="max-width:100%;border-radius:8px;margin:20px 0;display:block">\n';
    imagesText += '3. Do NOT include any caption text near the image tags\n';
    imagesText += '4. Place images in relevant sections based on their captions\n';
    imagesText += '5. Never write the caption text as visible text in the README\n';
}

        const prompt = `Generate a professional README.md file for a project with the following details:

Project Name: ${name || 'Not specified'}
Description: ${description || 'Not specified'}

Additional Project Details:
${fieldsText || 'No additional details provided'}
${imagesText}

CRITICAL RULES:
1. For images: Use ONLY this exact format: <img src="IMAGE_PLACEHOLDER_0" alt="" style="max-width:100%;border-radius:8px;margin:20px 0;display:block">
2. Replace the number (0) with the appropriate image index (0, 1, 2, etc.)
3. NEVER use markdown image syntax like ![caption](url)
4. NEVER write image captions as visible text in the README
5. Place images silently in appropriate sections without any caption text
6. Use proper HTML for all images

Create a complete, well-structured README with appropriate sections.

Include sections like:
- Project title with brief tagline
- Description/Overview
- Features (if applicable)
- Technologies/Tools/Libraries used
- Installation/Setup instructions
- Usage/Getting Started
- Any other relevant sections based on the provided information

Format everything else as proper Markdown except images which must be HTML. Make it professional and comprehensive.`;

        const chatCompletion = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that generates professional README files for software projects. Always use proper Markdown formatting.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 2000
        });

        let readme = chatCompletion.choices[0].message.content;

        // Replace image placeholders with actual image markdown
      if (images && images.length > 0) {
    images.forEach((img, index) => {
        const placeholder = `IMAGE_PLACEHOLDER_${index}`;
        readme = readme.replace(new RegExp(placeholder, 'g'), img.url);
        
        // Also remove any markdown image syntax that might have been generated
        const markdownPattern = new RegExp(`!\\[([^\\]]*)\\]\\([^)]*${index}[^)]*\\)`, 'g');
        readme = readme.replace(markdownPattern, '');
        
        // Remove any standalone caption text that matches the image caption
        if (img.caption) {
            const captionPattern = new RegExp(`^["']?${img.caption.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']?$`, 'gm');
            readme = readme.replace(captionPattern, '');
        }
    });
}

        res.json({ success: true, readme });

    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});