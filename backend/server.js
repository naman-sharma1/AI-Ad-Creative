import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import adRouter from './controllers/adController.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS to allow cross-origin requests from the React frontend
app.use(cors({
  origin: '*', // Allows all origins in development; can be narrowed in production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request bodies
app.use(express.json());

// Log incoming requests for easy debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Register the ad creative generator API routes
app.use('/api', adRouter);

// Service Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    mode: process.env.GEMINI_API_KEY ? 'production' : 'simulated'
  });
});

// Fallback global error-catching middleware
app.use((err, req, res, next) => {
  console.error(`[ERROR] Internal Server Error: ${err.message}`);
  if (err.stack) {
    console.error(err.stack);
  }
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'An unexpected error occurred on the server.',
      status: err.status || 500,
      timestamp: new Date().toISOString()
    }
  });
});

// Start listening for traffic
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🚀 AI Ad Creative Generator Server running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🔧 Mode: ${process.env.GEMINI_API_KEY ? 'Google Gemini API' : 'Simulated (Mock Sandbox)'}`);
  console.log(`==================================================`);
});
