# README Generator

A simple web application that generates professional README files using the OpenAI API.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Open the `.env` file
   - Replace `your_openai_api_key_here` with your actual OpenAI API key
   ```
   OPENAI_API_KEY=sk-your-actual-key-here
   ```

3. **Start the Server**
   ```bash
   npm start
   ```

4. **Open the Application**
   - Open your browser and go to: `http://localhost:3000`

## Usage

1. Fill in the form fields on the left:
   - Package name
   - Project name
   - Description
   - APIs/Libraries used

2. The README will be generated automatically in real-time on the right side

3. Click "Copy to Clipboard" to copy the generated README

## Project Structure

```
├── .env                  # Environment variables (API key)
├── package.json          # Node dependencies
├── server.js            # Express server
└── public/
    └── index.html       # Frontend application
```

## Technologies Used

- Node.js
- Express.js
- OpenAI API (GPT-3.5)
- Vanilla JavaScript
