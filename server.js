const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get all feedback submissions
app.get('/api/feedback', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('app_126c_feedback')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch feedback submissions' 
    });
  }
});

// Submit new feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { name, message } = req.body;
    
    // Basic validation
    if (!name || !name.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name is required' 
      });
    }
    
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Message is required' 
      });
    }
    
    const { data, error } = await supabase
      .from('app_126c_feedback')
      .insert([
        {
          name: name.trim(),
          message: message.trim()
        }
      ])
      .select()
      .single();

    if (error) throw error;
    
    res.status(201).json({ 
      success: true, 
      data,
      message: 'Feedback submitted successfully' 
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to submit feedback' 
    });
  }
});

// Export the Express app for Vercel serverless
module.exports = app;