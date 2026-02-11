const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PatientSchema = new mongoose.Schema({
  name: String,
  symptoms: [String],
  analysis: Object
});
const Patient = mongoose.model('Patient', PatientSchema);

app.post('/api/analyze-symptoms', async (req, res) => {
  try {
    const { symptoms } = req.body;
    const isEmergency = symptoms.some(s => 
      s.includes('chest') || s.includes('heart') || s.includes('breath')
    );
    
    const analysis = {
      triageLevel: isEmergency ? 'emergency' : 'medium',
      possibleConditions: [
        { 
          name: isEmergency ? 'Possible Cardiac Event' : 'Viral Infection', 
          probability: isEmergency ? 92 : 78, 
          urgency: isEmergency ? 'emergency' : 'medium' 
        },
        { name: 'Anxiety', probability: 30, urgency: 'low' }
      ],
      recommendedActions: isEmergency ? 
        ['🚨 Call 911 IMMEDIATELY', 'Chew aspirin', 'Stay calm'] : 
        ['Rest', 'Hydrate', 'Monitor symptoms'],
      confidence: isEmergency ? 94 : 82
    };
    
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Medix AI Pro is running' });
});

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medix_ai_pro')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));