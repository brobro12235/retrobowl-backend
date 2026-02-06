// api/saves.js - Vercel Serverless Function
import crypto from 'crypto';

// Simple in-memory storage (for demo - will be replaced with Vercel KV)
const saves = new Map();

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export default async function handler(req, res) {
  // Enable CORS for all origins
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    // LOAD SAVE
    if (req.method === 'GET') {
      const { username, password } = req.query;
      
      if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Missing username or password' });
      }
      
      const passHash = hashPassword(password);
      const saveId = `${username.toLowerCase()}_${passHash}`;
      
      if (saves.has(saveId)) {
        const saveData = saves.get(saveId);
        return res.status(200).json({ success: true, saveData });
      } else {
        return res.status(404).json({ success: false, message: 'No save found' });
      }
    }
    
    // SAVE DATA
    if (req.method === 'POST') {
      const { username, password, saveData } = req.body;
      
      if (!username || !password || !saveData) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      
      const passHash = hashPassword(password);
      const saveId = `${username.toLowerCase()}_${passHash}`;
      
      saves.set(saveId, {
        username: username.toLowerCase(),
        saveData: saveData,
        lastSaved: new Date().toISOString()
      });
      
      return res.status(200).json({ 
        success: true, 
        message: 'Save successful',
        saveId: saveId.substring(0, 8) + '...' // Return partial ID for debugging
      });
    }
    
    return res.status(405).json({ success: false, message: 'Method not allowed' });
    
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
