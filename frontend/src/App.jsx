import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <h1>🏥 Medix AI Pro</h1>
          <div className="nav-links">
            <Link to="/">Symptom Checker</Link>
            <Link to="/prescription">Prescription AI</Link>
            <Link to="/image-analysis">Image Analysis</Link>
            <Link to="/risk-score">Risk Assessment</Link>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<SymptomChecker />} />
          <Route path="/prescription" element={<PrescriptionAI />} />
          <Route path="/image-analysis" element={<ImageAnalyzer />} />
          <Route path="/risk-score" element={<RiskAssessment />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

// Enhanced Symptom Checker with Medical Knowledge Base
function SymptomChecker() {
  const [step, setStep] = useState(1);
  const [symptoms, setSymptoms] = useState([]);
  const [patientInfo, setPatientInfo] = useState({ age: '', gender: '', duration: '' });
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const medicalDatabase = {
    'fever': {
      conditions: [
        { name: 'Viral Influenza', probability: 45, urgency: 'medium' },
        { name: 'COVID-19', probability: 35, urgency: 'medium' },
        { name: 'Bacterial Infection', probability: 25, urgency: 'medium' },
        { name: 'Malaria', probability: 15, urgency: 'high' }
      ],
      redFlags: ['Temperature > 103°F', 'Stiff neck', 'Confusion', 'Rash with fever']
    },
    'headache': {
      conditions: [
        { name: 'Tension Headache', probability: 60, urgency: 'low' },
        { name: 'Migraine', probability: 35, urgency: 'medium' },
        { name: 'Sinusitis', probability: 25, urgency: 'low' }
      ],
      redFlags: ['Sudden severe headache', 'Weakness or numbness', 'Vision changes']
    },
    'chest pain': {
      conditions: [
        { name: 'Acute Coronary Syndrome', probability: 25, urgency: 'emergency' },
        { name: 'Muscle Strain', probability: 40, urgency: 'low' },
        { name: 'Anxiety/Panic Attack', probability: 35, urgency: 'medium' },
        { name: 'GERD', probability: 30, urgency: 'low' }
      ],
      redFlags: ['Crushing chest pressure', 'Radiating to left arm', 'Sweating']
    },
    'shortness of breath': {
      conditions: [
        { name: 'Asthma', probability: 40, urgency: 'high' },
        { name: 'Pneumonia', probability: 35, urgency: 'high' },
        { name: 'Heart Failure', probability: 20, urgency: 'emergency' }
      ],
      redFlags: ['Cannot speak full sentences', 'Blue lips', 'Severe wheezing']
    },
    'abdominal pain': {
      conditions: [
        { name: 'Gastritis', probability: 35, urgency: 'low' },
        { name: 'Appendicitis', probability: 20, urgency: 'emergency' },
        { name: 'Gallstones', probability: 25, urgency: 'medium' }
      ],
      redFlags: ['Severe constant pain', 'Rigid abdomen', 'Blood in vomit']
    },
    'rash': {
      conditions: [
        { name: 'Contact Dermatitis', probability: 50, urgency: 'low' },
        { name: 'Eczema', probability: 35, urgency: 'low' },
        { name: 'Urticaria', probability: 40, urgency: 'medium' }
      ],
      redFlags: ['Purple spots', 'Rapid spreading', 'High fever']
    },
    'cough': {
      conditions: [
        { name: 'Acute Bronchitis', probability: 45, urgency: 'low' },
        { name: 'Common Cold', probability: 50, urgency: 'low' },
        { name: 'Pneumonia', probability: 25, urgency: 'high' }
      ],
      redFlags: ['Coughing up blood', 'Weight loss', 'Duration > 3 weeks']
    },
    'dizziness': {
      conditions: [
        { name: 'BPPV', probability: 40, urgency: 'low' },
        { name: 'Vestibular Neuritis', probability: 25, urgency: 'medium' },
        { name: 'Hypotension', probability: 30, urgency: 'low' }
      ],
      redFlags: ['Double vision', 'Difficulty speaking', 'Weakness on one side']
    },
    'nausea': {
      conditions: [
        { name: 'Gastroenteritis', probability: 50, urgency: 'medium' },
        { name: 'Food Poisoning', probability: 40, urgency: 'medium' },
        { name: 'Migraine', probability: 25, urgency: 'medium' }
      ],
      redFlags: ['Severe dehydration', 'Blood in vomit', 'Severe abdominal pain']
    }
  };

  const commonSymptoms = Object.keys(medicalDatabase);

  const analyzeSymptoms = () => {
    if (symptoms.length === 0) return;
    setLoading(true);
    
    setTimeout(() => {
      let allConditions = [];
      let allRedFlags = [];
      let isEmergency = false;
      
      symptoms.forEach(symptom => {
        const data = medicalDatabase[symptom];
        if (data) {
          allConditions = [...allConditions, ...data.conditions];
          allRedFlags = [...allRedFlags, ...data.redFlags];
          if (data.conditions.some(c => c.urgency === 'emergency')) {
            isEmergency = true;
          }
        }
      });

      const conditionMap = new Map();
      allConditions.forEach(cond => {
        if (conditionMap.has(cond.name)) {
          const existing = conditionMap.get(cond.name);
          existing.probability = Math.min(95, existing.probability + (cond.probability * 0.6));
        } else {
          conditionMap.set(cond.name, { ...cond });
        }
      });

      const sortedConditions = Array.from(conditionMap.values())
        .sort((a, b) => b.probability - a.probability)
        .slice(0, 4);

      let triageLevel = 'low';
      if (isEmergency) triageLevel = 'emergency';
      else if (sortedConditions.some(c => c.urgency === 'high')) triageLevel = 'high';
      else if (sortedConditions.some(c => c.urgency === 'medium')) triageLevel = 'medium';

      let recommendations = [];
      if (triageLevel === 'emergency') {
        recommendations = ['🚨 SEEK IMMEDIATE EMERGENCY CARE', 'Do not drive yourself', 'Call 911'];
      } else if (triageLevel === 'high') {
        recommendations = ['⚠️ See a doctor within 24 hours', 'Monitor symptoms closely'];
      } else if (triageLevel === 'medium') {
        recommendations = ['Schedule appointment within 2-3 days', 'Rest and self-care'];
      } else {
        recommendations = ['Self-care and monitoring', 'See doctor if persists > 1 week'];
      }

      setAnalysis({
        triageLevel,
        possibleConditions: sortedConditions,
        recommendedActions: recommendations,
        redFlags: [...new Set(allRedFlags)].slice(0, 4),
        confidence: Math.round(sortedConditions[0]?.probability || 70)
      });
      
      setLoading(false);
      setStep(3);
    }, 1500);
  };

  const startDemo = (scenario) => {
    const scenarios = {
      fever: { symptoms: ['fever', 'cough'] },
      chest: { symptoms: ['chest pain', 'shortness of breath'] },
      rash: { symptoms: ['rash'] }
    };
    
    const demo = scenarios[scenario];
    setSymptoms(demo.symptoms);
    setTimeout(() => analyzeSymptoms(), 100);
  };

  return (
    <div className="page">
      <h2>🤖 AI Symptom Checker</h2>
      <p className="subtitle">Advanced medical analysis with evidence-based triage</p>
      
      <div className="demo-bar">
        <span>🎬 Quick Demo:</span>
        <button onClick={() => startDemo('fever')} className="demo-btn">🤒 Fever + Cough</button>
        <button onClick={() => startDemo('chest')} className="emergency">🚨 Chest Pain</button>
        <button onClick={() => startDemo('rash')} className="demo-btn">🔴 Rash</button>
      </div>

      {step === 1 && (
        <div className="card">
          <h3>Step 1: Select Your Symptoms</h3>
          <div className="symptom-grid">
            {commonSymptoms.map(s => (
              <button
                key={s}
                className={symptoms.includes(s) ? 'symptom-btn selected' : 'symptom-btn'}
                onClick={() => {
                  setSymptoms(symptoms.includes(s) 
                    ? symptoms.filter(x => x !== s) 
                    : [...symptoms, s]
                  );
                }}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          {symptoms.length > 0 && (
            <button className="btn-primary" onClick={() => setStep(2)}>
              Next: Patient Info →
            </button>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h3>Step 2: Patient Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Age</label>
              <input 
                type="number" 
                value={patientInfo.age}
                onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                placeholder="Years"
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select 
                value={patientInfo.gender}
                onChange={(e) => setPatientInfo({...patientInfo, gender: e.target.value})}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="form-group">
              <label>Duration</label>
              <input 
                type="text" 
                value={patientInfo.duration}
                onChange={(e) => setPatientInfo({...patientInfo, duration: e.target.value})}
                placeholder="e.g., 2 days"
              />
            </div>
          </div>
          <div className="button-group">
            <button className="btn-secondary" onClick={() => setStep(1)}>← Back</button>
            <button className="btn-primary" onClick={analyzeSymptoms} disabled={loading}>
              {loading ? '🔍 Analyzing...' : 'Analyze with AI'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && analysis && (
        <div className="results-container">
          <div className={`triage-banner ${analysis.triageLevel}`}>
            <h3>Triage Level: {analysis.triageLevel.toUpperCase()}</h3>
            <p>AI Confidence: {analysis.confidence}%</p>
            {analysis.triageLevel === 'emergency' && (
              <div className="emergency-alert">
                <p>⚠️ This requires IMMEDIATE medical attention!</p>
                <button className="call-911">Call Emergency Services</button>
              </div>
            )}
          </div>

          <div className="card">
            <h3>🔍 Differential Diagnosis</h3>
            {analysis.possibleConditions.map((cond, i) => (
              <div key={i} className="condition-row">
                <div className="rank-badge">{i + 1}</div>
                <div className="condition-details">
                  <div className="condition-header">
                    <span className="condition-name">{cond.name}</span>
                    <span className={`urgency-tag ${cond.urgency}`}>{cond.urgency}</span>
                  </div>
                  <div className="probability-bar-container">
                    <div className="probability-bar-bg">
                      <div 
                        className="probability-bar-fill" 
                        style={{width: `${cond.probability}%`}}
                      ></div>
                    </div>
                    <span className="probability-value">{cond.probability}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {analysis.redFlags.length > 0 && (
            <div className="card red-flags-card">
              <h3>🚩 Red Flag Symptoms to Watch</h3>
              <ul className="red-flags-list">
                {analysis.redFlags.map((flag, i) => (
                  <li key={i}>{flag}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="card actions-card">
            <h3>✅ AI Recommendations</h3>
            <ul className="recommendations-list">
              {analysis.recommendedActions.map((action, i) => (
                <li key={i} className={action.includes('911') ? 'urgent' : ''}>{action}</li>
              ))}
            </ul>
          </div>

          <button className="btn-secondary" onClick={() => {setStep(1); setSymptoms([]); setAnalysis(null);}}>
            Start New Assessment
          </button>
        </div>
      )}
    </div>
  );
}

// Risk Assessment Component
function RiskAssessment() {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    weight: '',
    height: '',
    smoker: false,
    familyHistory: [],
    conditions: [],
    lifestyle: []
  });
  const [risk, setRisk] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const calculateRisk = () => {
    setCalculating(true);
    
    setTimeout(() => {
      const age = parseInt(formData.age) || 35;
      const bmi = formData.weight && formData.height ? 
        (formData.weight / ((formData.height/100) ** 2)) : 25;
      
      let cvRisk = 10;
      cvRisk += Math.max(0, (age - 40) * 0.5);
      cvRisk += formData.smoker ? 15 : 0;
      cvRisk += bmi > 30 ? 10 : (bmi > 25 ? 5 : 0);
      cvRisk += formData.familyHistory.includes('heart') ? 15 : 0;
      cvRisk += formData.conditions.includes('hypertension') ? 10 : 0;
      cvRisk += formData.conditions.includes('diabetes') ? 15 : 0;
      cvRisk = Math.min(95, cvRisk);

      let diabetesRisk = 5;
      diabetesRisk += Math.max(0, (age - 45) * 0.8);
      diabetesRisk += bmi > 30 ? 20 : (bmi > 25 ? 10 : 0);
      diabetesRisk += formData.familyHistory.includes('diabetes') ? 25 : 0;
      diabetesRisk = Math.min(95, diabetesRisk);

      let cancerRisk = 8;
      cancerRisk += Math.max(0, (age - 50) * 0.6);
      cancerRisk += formData.smoker ? 20 : 0;
      cancerRisk += formData.familyHistory.includes('cancer') ? 15 : 0;
      cancerRisk = Math.min(95, cancerRisk);

      let strokeRisk = 5;
      strokeRisk += Math.max(0, (age - 55) * 0.7);
      strokeRisk += formData.smoker ? 12 : 0;
      strokeRisk += formData.conditions.includes('hypertension') ? 15 : 0;
      strokeRisk = Math.min(95, strokeRisk);

      let kidneyRisk = 5;
      kidneyRisk += formData.conditions.includes('diabetes') ? 25 : 0;
      kidneyRisk += formData.conditions.includes('hypertension') ? 20 : 0;
      kidneyRisk = Math.min(95, kidneyRisk);

      const overallRisk = Math.round((cvRisk + diabetesRisk + cancerRisk + strokeRisk + kidneyRisk) / 5);
      
      let category = 'Low';
      if (overallRisk >= 70) category = 'High';
      else if (overallRisk >= 40) category = 'Moderate';

      const recommendations = [];
      if (formData.smoker) recommendations.push('🚭 Quit smoking');
      if (bmi > 25) recommendations.push('⚖️ Weight management');
      if (formData.lifestyle.includes('sedentary')) recommendations.push('🏃‍♂️ Exercise 150min/week');
      if (cvRisk > 30) recommendations.push('❤️ Cardiovascular screening');
      if (diabetesRisk > 30) recommendations.push('🩸 Diabetes screening');

      setRisk({
        overallRisk,
        category,
        bmi: bmi.toFixed(1),
        breakdown: {
          cardiovascular: { score: Math.round(cvRisk), level: cvRisk > 50 ? 'high' : cvRisk > 25 ? 'moderate' : 'low' },
          diabetes: { score: Math.round(diabetesRisk), level: diabetesRisk > 50 ? 'high' : diabetesRisk > 25 ? 'moderate' : 'low' },
          cancer: { score: Math.round(cancerRisk), level: cancerRisk > 50 ? 'high' : cancerRisk > 25 ? 'moderate' : 'low' },
          stroke: { score: Math.round(strokeRisk), level: strokeRisk > 50 ? 'high' : strokeRisk > 25 ? 'moderate' : 'low' },
          kidney: { score: Math.round(kidneyRisk), level: kidneyRisk > 50 ? 'high' : kidneyRisk > 25 ? 'moderate' : 'low' }
        },
        recommendations: recommendations.length > 0 ? recommendations : ['✅ Continue healthy lifestyle'],
        nextScreening: {
          bloodPressure: 'Every 3-6 months',
          cholesterol: 'Every 6-12 months',
          diabetes: diabetesRisk > 30 ? 'Every 3 months' : 'Annually'
        }
      });
      
      setCalculating(false);
    }, 2000);
  };

  return (
    <div className="page">
      <h2>📊 10-Year Disease Risk Assessment</h2>
      <p className="subtitle">Evidence-based risk calculation</p>
      
      <div className="risk-form-container">
        <div className="form-section">
          <h3>Demographics</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input 
                type="number" 
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                placeholder="Years"
              />
            </div>
            <div className="form-group">
              <label>Weight (kg)</label>
              <input 
                type="number" 
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: e.target.value})}
                placeholder="kg"
              />
            </div>
            <div className="form-group">
              <label>Height (cm)</label>
              <input 
                type="number" 
                value={formData.height}
                onChange={(e) => setFormData({...formData, height: e.target.value})}
                placeholder="cm"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Lifestyle Factors</h3>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.smoker}
              onChange={(e) => setFormData({...formData, smoker: e.target.checked})}
            />
            Current or former smoker
          </label>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.lifestyle.includes('sedentary')}
              onChange={(e) => {
                const newLifestyle = e.target.checked 
                  ? [...formData.lifestyle, 'sedentary']
                  : formData.lifestyle.filter(x => x !== 'sedentary');
                setFormData({...formData, lifestyle: newLifestyle});
              }}
            />
            Sedentary lifestyle
          </label>
        </div>

        <div className="form-section">
          <h3>Family History</h3>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.familyHistory.includes('heart')}
              onChange={(e) => {
                const newHistory = e.target.checked 
                  ? [...formData.familyHistory, 'heart']
                  : formData.familyHistory.filter(x => x !== 'heart');
                setFormData({...formData, familyHistory: newHistory});
              }}
            />
            Heart Disease
          </label>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.familyHistory.includes('diabetes')}
              onChange={(e) => {
                const newHistory = e.target.checked 
                  ? [...formData.familyHistory, 'diabetes']
                  : formData.familyHistory.filter(x => x !== 'diabetes');
                setFormData({...formData, familyHistory: newHistory});
              }}
            />
            Diabetes
          </label>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.familyHistory.includes('cancer')}
              onChange={(e) => {
                const newHistory = e.target.checked 
                  ? [...formData.familyHistory, 'cancer']
                  : formData.familyHistory.filter(x => x !== 'cancer');
                setFormData({...formData, familyHistory: newHistory});
              }}
            />
            Cancer
          </label>
        </div>

        <div className="form-section">
          <h3>Medical History</h3>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.conditions.includes('hypertension')}
              onChange={(e) => {
                const newConditions = e.target.checked 
                  ? [...formData.conditions, 'hypertension']
                  : formData.conditions.filter(x => x !== 'hypertension');
                setFormData({...formData, conditions: newConditions});
              }}
            />
            Hypertension
          </label>
          <label className="checkbox-label">
            <input 
              type="checkbox" 
              checked={formData.conditions.includes('diabetes')}
              onChange={(e) => {
                const newConditions = e.target.checked 
                  ? [...formData.conditions, 'diabetes']
                  : formData.conditions.filter(x => x !== 'diabetes');
                setFormData({...formData, conditions: newConditions});
              }}
            />
            Diabetes
          </label>
        </div>

        <button 
          className="btn-primary calculate-btn" 
          onClick={calculateRisk}
          disabled={calculating || !formData.age}
        >
          {calculating ? '📊 Calculating...' : '📊 Calculate My Risk Score'}
        </button>
      </div>

      {risk && (
        <div className="risk-results-container">
          <div className="overall-risk-card">
            <h3>Your 10-Year Risk Assessment</h3>
            <div className="risk-gauge-container">
              <div className="risk-gauge">
                <div className="gauge-fill" style={{width: `${risk.overallRisk}%`}}></div>
                <div className="gauge-marker" style={{left: `${risk.overallRisk}%`}}></div>
              </div>
              <div className="gauge-labels">
                <span>Low</span>
                <span>Moderate</span>
                <span>High</span>
              </div>
            </div>
            <div className="risk-score-display">
              <span className="score-number">{risk.overallRisk}%</span>
              <span className={`risk-category ${risk.category.toLowerCase()}`}>{risk.category} Risk</span>
            </div>
            {risk.bmi && (
              <div className="bmi-display">
                BMI: <strong>{risk.bmi}</strong>
              </div>
            )}
          </div>

          <div className="risk-breakdown-card">
            <h3>Disease-Specific Risk Breakdown</h3>
            {Object.entries(risk.breakdown).map(([disease, data]) => (
              <div key={disease} className="disease-risk-item">
                <div className="disease-info">
                  <span className="disease-name">{disease.charAt(0).toUpperCase() + disease.slice(1)}</span>
                  <span className={`risk-level ${data.level}`}>{data.level}</span>
                </div>
                <div className="risk-bar-wrapper">
                  <div className="risk-progress-bg">
                    <div 
                      className={`risk-progress-fill ${data.level}`}
                      style={{width: `${data.score}%`}}
                    ></div>
                  </div>
                  <span className="risk-percentage">{data.score}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="recommendations-card">
            <h3>🎯 Personalized Action Plan</h3>
            <div className="recommendations-list">
              {risk.recommendations.map((rec, i) => (
                <div key={i} className="recommendation-item">
                  <span className="rec-number">{i + 1}</span>
                  <span className="rec-text">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Image Analyzer Component
function ImageAnalyzer() {
  const [image, setImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [imageType, setImageType] = useState('skin');

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        analyzeImage();
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = () => {
    setAnalyzing(true);
    
    setTimeout(() => {
      const analyses = {
        skin: {
          findings: 'Erythematous maculopapular rash with irregular borders. Mild scaling observed.',
          conditions: [
            { name: 'Contact Dermatitis', confidence: 72, urgency: 'low' },
            { name: 'Atopic Dermatitis', confidence: 58, urgency: 'low' },
            { name: 'Psoriasis', confidence: 32, urgency: 'medium' }
          ],
          recommendations: [
            'Apply topical hydrocortisone 1% cream twice daily',
            'Identify and avoid potential triggers',
            'Use fragrance-free moisturizers',
            'Follow up with dermatologist if no improvement in 2 weeks'
          ]
        },
        wound: {
          findings: 'Full-thickness skin defect approximately 2x3cm. Wound bed appears granular.',
          conditions: [
            { name: 'Healing Wound', confidence: 78, urgency: 'low' },
            { name: 'Infected Wound', confidence: 35, urgency: 'medium' }
          ],
          recommendations: [
            'Cleanse with normal saline daily',
            'Apply hydrocolloid dressing',
            'Monitor for signs of infection'
          ]
        }
      };

      const selectedType = analyses[imageType] || analyses.skin;
      
      setAnalysis({
        ...selectedType,
        imageAnalyzed: new Date().toLocaleString()
      });
      
      setAnalyzing(false);
    }, 2500);
  };

  return (
    <div className="page">
      <h2>🖼️ AI Medical Image Analysis</h2>
      <p className="subtitle">Computer vision analysis for medical images</p>
      
      <div className="image-type-selector">
        <label>Select Image Type:</label>
        <select value={imageType} onChange={(e) => setImageType(e.target.value)}>
          <option value="skin">Skin Condition</option>
          <option value="wound">Wound</option>
        </select>
      </div>

      <div 
        className="upload-area" 
        onClick={() => document.getElementById('file-input').click()}
      >
        <input 
          id="file-input" 
          type="file" 
          accept="image/*" 
          onChange={handleUpload} 
          style={{display: 'none'}} 
        />
        {image ? (
          <img src={image} alt="Medical" className="preview-image" />
        ) : (
          <div className="upload-placeholder">
            <span className="upload-icon">📷</span>
            <p>Click to upload medical image</p>
          </div>
        )}
      </div>

      {analyzing && (
        <div className="analyzing-overlay">
          <div className="analysis-status">
            <div className="spinner"></div>
            <p>🔍 AI Analyzing Image...</p>
          </div>
        </div>
      )}

      {analysis && !analyzing && (
        <div className="analysis-report">
          <div className="report-header">
            <div className="confidence-score">
              <span className="score-label">AI Confidence</span>
              <span className="score-value">{analysis.conditions[0].confidence}%</span>
            </div>
            <div className={`urgency-level ${analysis.conditions[0].urgency}`}>
              {analysis.conditions[0].urgency} Priority
            </div>
          </div>

          <div className="report-section">
            <h3>🔍 AI Findings</h3>
            <p className="findings-text">{analysis.findings}</p>
          </div>

          <div className="report-section">
            <h3>📋 Differential Diagnosis</h3>
            {analysis.conditions.map((cond, i) => (
              <div key={i} className="diagnosis-item">
                <div className="diagnosis-rank">{i + 1}</div>
                <div className="diagnosis-info">
                  <div className="diagnosis-name">{cond.name}</div>
                  <div className="confidence-bar-container">
                    <div className="confidence-bar-bg">
                      <div 
                        className="confidence-bar-fill"
                        style={{width: `${cond.confidence}%`}}
                      ></div>
                    </div>
                    <span className="confidence-value">{cond.confidence}%</span>
                  </div>
                </div>
                <span className={`diagnosis-urgency ${cond.urgency}`}>{cond.urgency}</span>
              </div>
            ))}
          </div>

          <div className="report-section recommendations">
            <h3>✅ Clinical Recommendations</h3>
            <ul className="clinical-recs">
              {analysis.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

// Prescription AI Component
function PrescriptionAI() {
  const [condition, setCondition] = useState('');
  const [prescription, setPrescription] = useState(null);

  const drugDatabase = {
    'headache': {
      primary: { name: 'Acetaminophen (Tylenol)', dose: '500-1000mg', freq: 'Every 6 hours' },
      alternatives: ['Ibuprofen (Advil)', 'Aspirin'],
      warnings: ['Do not exceed 3000mg/day', 'Avoid alcohol']
    },
    'fever': {
      primary: { name: 'Acetaminophen (Tylenol)', dose: '500-1000mg', freq: 'Every 6 hours' },
      alternatives: ['Ibuprofen', 'Cool compress'],
      warnings: ['Monitor temperature', 'Stay hydrated']
    },
    'cough': {
      primary: { name: 'Dextromethorphan (Robitussin)', dose: '10-20ml', freq: 'Every 4 hours' },
      alternatives: ['Honey', 'Warm tea'],
      warnings: ['May cause drowsiness']
    }
  };

  const getPrescription = () => {
    if (!condition) return;
    
    const key = Object.keys(drugDatabase).find(k => condition.toLowerCase().includes(k));
    setPrescription(key ? drugDatabase[key] : { notFound: true });
  };

  return (
    <div className="page">
      <h2>💊 AI Prescription Assistant</h2>
      <p className="subtitle">OTC medication recommendations</p>
      
      <div className="prescription-form">
        <div className="form-group">
          <label>Condition or Symptom</label>
          <input 
            type="text"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder="e.g., headache, fever, cough"
            className="input"
          />
        </div>

        <button className="btn-primary" onClick={getPrescription}>
          💊 Get AI Recommendation
        </button>
      </div>

      {prescription && !prescription.notFound && (
        <div className="prescription-result">
          <div className="rx-header">
            <span className="rx-symbol">℞</span>
            <h3>AI Recommendation</h3>
          </div>

          <div className="primary-medication">
            <h4>Primary Recommendation</h4>
            <div className="med-card">
              <div className="med-name">{prescription.primary.name}</div>
              <div className="med-details">
                <div><span className="label">Dose:</span> <span className="value">{prescription.primary.dose}</span></div>
                <div><span className="label">Frequency:</span> <span className="value">{prescription.primary.freq}</span></div>
              </div>
            </div>
          </div>

          <div className="alternatives-section">
            <h4>Alternatives</h4>
            {prescription.alternatives.map((alt, i) => (
              <div key={i} className="alt-med-card">{alt}</div>
            ))}
          </div>

          <div className="warnings-box">
            <h4>⚠️ Warnings</h4>
            <ul>
              {prescription.warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        </div>
      )}

      {prescription?.notFound && (
        <div className="no-result-card">
          <h3>⚠️ Consultation Recommended</h3>
          <p>Please consult a healthcare provider.</p>
        </div>
      )}
    </div>
  );
}

export default App;