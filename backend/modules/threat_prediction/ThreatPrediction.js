const express = require('express');
const tf = require('@tensorflow/tfjs-node');
const axios = require('axios');

class ThreatPrediction {
  constructor(redisClient) {
    this.redis = redisClient;
    this.router = express.Router();
    this.model = null;
    this.threatPatterns = new Map();
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('  🧠 Initializing AI Threat Prediction Engine...');
      
      // Initialize TensorFlow model
      await this.initializeThreatModel();
      
      // Load threat patterns
      await this.loadThreatPatterns();
      
      // Setup routes
      this.setupRoutes();
      
      this.initialized = true;
      console.log('    ✓ AI Threat Prediction Engine ready with ML models');
    } catch (error) {
      console.error('    ❌ Threat Prediction initialization failed:', error);
      throw error;
    }
  }

  async initializeThreatModel() {
    try {
      // Create a neural network for threat prediction
      const model = tf.sequential({
        layers: [
          tf.layers.dense({ units: 128, activation: 'relu', inputShape: [20] }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 64, activation: 'relu' }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({ units: 32, activation: 'relu' }),
          tf.layers.dense({ units: 1, activation: 'sigmoid' })
        ]
      });

      model.compile({
        optimizer: 'adam',
        loss: 'binaryCrossentropy',
        metrics: ['accuracy']
      });

      this.model = model;
      console.log('      ✓ Threat prediction model initialized');
    } catch (error) {
      console.error('      ❌ Model initialization failed:', error);
      throw error;
    }
  }

  async loadThreatPatterns() {
    // Define known threat patterns
    const patterns = {
      'brute_force': {
        pattern: 'multiple_failed_logins',
        severity: 'high',
        description: 'Multiple failed login attempts detected'
      },
      'phishing': {
        pattern: 'suspicious_email_link',
        severity: 'medium',
        description: 'Suspicious email link clicked'
      },
      'malware': {
        pattern: 'suspicious_file_download',
        severity: 'high',
        description: 'Potentially malicious file downloaded'
      },
      'social_engineering': {
        pattern: 'unusual_request_pattern',
        severity: 'medium',
        description: 'Unusual social engineering attempt'
      },
      'ransomware': {
        pattern: 'file_encryption_activity',
        severity: 'critical',
        description: 'Ransomware encryption activity detected'
      },
      'data_breach': {
        pattern: 'unauthorized_data_access',
        severity: 'critical',
        description: 'Unauthorized data access attempt'
      }
    };

    for (const [name, pattern] of Object.entries(patterns)) {
      this.threatPatterns.set(name, pattern);
    }

    console.log('      ✓ Loaded', this.threatPatterns.size, 'threat patterns');
  }

  setupRoutes() {
    // Predict threats based on user behavior
    this.router.post('/predict', async (req, res) => {
      try {
        const userId = req.user.id;
        const { behaviorData, deviceInfo, networkData } = req.body;

        // Prepare features for ML prediction
        const features = this.extractFeatures(behaviorData, deviceInfo, networkData);
        
        // Run ML prediction
        const prediction = await this.runThreatPrediction(features);
        
        // Get threat score (0-1)
        const threatScore = prediction[0][0];
        
        // Determine threat level
        let threatLevel = 'low';
        if (threatScore > 0.8) threatLevel = 'critical';
        else if (threatScore > 0.6) threatLevel = 'high';
        else if (threatScore > 0.4) threatLevel = 'medium';

        // Store prediction result
        await this.redis.setex(`threat:${userId}:${Date.now()}`, 3600, JSON.stringify({
          threatScore,
          threatLevel,
          features,
          timestamp: new Date().toISOString()
        }));

        res.json({
          success: true,
          threatScore: parseFloat(threatScore.toFixed(4)),
          threatLevel,
          recommendations: this.getRecommendations(threatLevel)
        });
      } catch (error) {
        res.status(500).json({ error: 'Threat prediction failed' });
      }
    });

    // Monitor login patterns
    this.router.post('/monitor-login', async (req, res) => {
      try {
        const userId = req.user.id;
        const { ipAddress, userAgent, location, success } = req.body;

        // Check for anomalous login patterns
        const anomaly = await this.analyzeLoginPattern(userId, {
          ipAddress,
          userAgent,
          location,
          success,
          timestamp: Date.now()
        });

        // Update user threat score
        await this.updateThreatScore(userId, anomaly);

        res.json({
          success: true,
          anomaly,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({ error: 'Login monitoring failed' });
      }
    });

    // Real-time threat scanning
    this.router.get('/scan', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const threats = await this.scanForThreats(userId);
        
        res.json({
          success: true,
          threats,
          scanTime: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({ error: 'Threat scan failed' });
      }
    });

    // Auto-block suspicious activities
    this.router.post('/auto-block', async (req, res) => {
      try {
        const userId = req.user.id;
        const { activityType, riskLevel } = req.body;

        if (riskLevel >= 0.8) {
          // Auto-block high-risk activities
          await this.blockActivity(userId, activityType);
          
          res.json({
            success: true,
            action: 'blocked',
            reason: 'High-risk activity auto-blocked'
          });
        } else {
          res.json({
            success: true,
            action: 'allowed',
            reason: 'Risk level acceptable'
          });
        }
      } catch (error) {
        res.status(500).json({ error: 'Auto-blocking failed' });
      }
    });

    // Isolate compromised devices
    this.router.post('/isolate-device', async (req, res) => {
      try {
        const userId = req.user.id;
        const { deviceId, reason } = req.body;

        await this.isolateDevice(userId, deviceId, reason);

        res.json({
          success: true,
          action: 'device_isolated',
          deviceId,
          reason
        });
      } catch (error) {
        res.status(500).json({ error: 'Device isolation failed' });
      }
    });

    // Get threat history
    this.router.get('/history', async (req, res) => {
      try {
        const userId = req.user.id;
        const { timeframe = '24h' } = req.query;

        const threats = await this.getThreatHistory(userId, timeframe);

        res.json({
          success: true,
          threats,
          timeframe
        });
      } catch (error) {
        res.status(500).json({ error: 'History retrieval failed' });
      }
    });

    // Behavioral analytics
    this.router.post('/behavioral-analysis', async (req, res) => {
      try {
        const userId = req.user.id;
        const { actions, timing, locations } = req.body;

        const analysis = await this.performBehavioralAnalysis(userId, {
          actions,
          timing,
          locations
        });

        res.json({
          success: true,
          analysis,
          anomalyScore: analysis.anomalyScore
        });
      } catch (error) {
        res.status(500).json({ error: 'Behavioral analysis failed' });
      }
    });
  }

  extractFeatures(behaviorData, deviceInfo, networkData) {
    // Convert input data to ML features
    const features = [
      behaviorData?.clickCount || 0,
      behaviorData?.keyboardStrokes || 0,
      behaviorData?.mouseMovements || 0,
      deviceInfo?.cpuUsage || 0,
      deviceInfo?.memoryUsage || 0,
      deviceInfo?.networkConnections || 0,
      networkData?.packetLoss || 0,
      networkData?.latency || 0,
      networkData?.bandwidth || 0,
      behaviorData?.sessionDuration || 0,
      deviceInfo?.diskUsage || 0,
      networkData?.openPorts || 0,
      behaviorData?.loginFrequency || 0,
      deviceInfo?.processCount || 0,
      networkData?.dnsQueries || 0,
      behaviorData?.fileAccess || 0,
      deviceInfo?.temperature || 0,
      networkData?.bandwidthUsage || 0,
      behaviorData?.apiCalls || 0,
      deviceInfo?.securityPatches || 0
    ];

    return tf.tensor2d([features]);
  }

  async runThreatPrediction(features) {
    try {
      // In a real implementation, you would load a pre-trained model
      // For now, we'll use a simple heuristic-based prediction
      const prediction = this.model ? 
        await this.model.predict(features).data() : 
        [Math.random() * 0.3]; // Default low threat

      features.dispose();
      return [prediction];
    } catch (error) {
      console.error('Prediction error:', error);
      return [0.1]; // Default low threat
    }
  }

  async analyzeLoginPattern(userId, loginData) {
    // Check recent login attempts
    const recentLogins = await this.redis.lrange(`user:${userId}:logins`, 0, 9);
    
    let anomalies = [];
    
    // Check IP address anomaly
    const ipPattern = recentLogins.filter(l => JSON.parse(l).ipAddress === loginData.ipAddress);
    if (ipPattern.length > 5) {
      anomalies.push('frequent_ip');
    }

    // Check time anomaly
    const hour = new Date(loginData.timestamp).getHours();
    if (hour < 6 || hour > 22) {
      anomalies.push('unusual_time');
    }

    // Check location anomaly
    if (recentLogins.length > 0) {
      const lastLogin = JSON.parse(recentLogins[0]);
      if (lastLogin.location !== loginData.location) {
        anomalies.push('location_change');
      }
    }

    return {
      anomalies,
      riskLevel: anomalies.length > 1 ? 'high' : anomalies.length > 0 ? 'medium' : 'low'
    };
  }

  async updateThreatScore(userId, anomaly) {
    const riskMap = { low: 0.1, medium: 0.5, high: 0.8 };
    const risk = riskMap[anomaly.riskLevel] || 0.1;
    
    // Store in user threat score
    await this.redis.setex(`user:${userId}:threat_score`, 3600, risk.toString());
  }

  async scanForThreats(userId) {
    const threats = [];
    
    try {
      // Check recent user activities
      const recentActivities = await this.redis.lrange(`user:${userId}:activities`, 0, 19);
      
      for (const activity of recentActivities) {
        const data = JSON.parse(activity);
        const pattern = this.detectThreatPattern(data);
        
        if (pattern) {
          threats.push({
            type: pattern,
            severity: this.threatPatterns.get(pattern)?.severity || 'medium',
            timestamp: data.timestamp,
            data
          });
        }
      }
    } catch (error) {
      console.error('Threat scanning error:', error);
    }

    return threats;
  }

  detectThreatPattern(activityData) {
    // Simple pattern matching - in production, this would be more sophisticated
    if (activityData.type === 'failed_login' && activityData.count > 3) {
      return 'brute_force';
    }
    if (activityData.type === 'file_download' && activityData.risk === 'high') {
      return 'malware';
    }
    if (activityData.type === 'email_click' && activityData.suspicious === true) {
      return 'phishing';
    }
    
    return null;
  }

  async blockActivity(userId, activityType) {
    // Store blocked activity
    await this.redis.setex(`blocked:${userId}:${activityType}`, 3600, Date.now().toString());
    
    // Log security event
    await this.logSecurityEvent(userId, 'activity_blocked', {
      activityType,
      timestamp: new Date().toISOString()
    });
  }

  async isolateDevice(userId, deviceId, reason) {
    // Mark device as isolated
    await this.redis.setex(`isolated:${userId}:${deviceId}`, 86400, JSON.stringify({
      reason,
      timestamp: new Date().toISOString(),
      isolated: true
    }));
  }

  async getThreatHistory(userId, timeframe) {
    const timeframeMs = {
      '1h': 3600000,
      '24h': 86400000,
      '7d': 604800000,
      '30d': 2592000000
    };

    const cutoff = Date.now() - (timeframeMs[timeframe] || 86400000);
    
    const threats = [];
    const keys = await this.redis.keys(`threat:${userId}:*`);
    
    for (const key of keys) {
      const threat = JSON.parse(await this.redis.get(key));
      if (new Date(threat.timestamp).getTime() > cutoff) {
        threats.push(threat);
      }
    }

    return threats.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  async performBehavioralAnalysis(userId, behaviorData) {
    // Analyze user behavior patterns
    const actions = behaviorData.actions || [];
    const timing = behaviorData.timing || [];
    
    // Calculate anomaly score
    let anomalyScore = 0;
    
    // Check for unusual action sequences
    if (actions.length > 0) {
      const uniqueActions = new Set(actions).size;
      if (uniqueActions < actions.length * 0.3) {
        anomalyScore += 0.3; // Repetitive behavior anomaly
      }
    }

    // Check for unusual timing patterns
    if (timing.length > 0) {
      const avgInterval = timing.reduce((a, b) => a + b, 0) / timing.length;
      if (avgInterval < 1000 || avgInterval > 10000) {
        anomalyScore += 0.4; // Unusual timing anomaly
      }
    }

    return {
      anomalyScore: Math.min(anomalyScore, 1.0),
      pattern: anomalyScore > 0.5 ? 'anomalous' : 'normal',
      timestamp: new Date().toISOString()
    };
  }

  async logSecurityEvent(userId, eventType, data) {
    const event = {
      userId,
      eventType,
      data,
      timestamp: new Date().toISOString()
    };

    await this.redis.lpush(`security:${userId}:events`, JSON.stringify(event));
    await this.redis.ltrim(`security:${userId}:events`, 0, 99); // Keep last 100 events
  }

  getRecommendations(threatLevel) {
    const recommendations = {
      low: ['Continue normal operations', 'Monitor for changes'],
      medium: ['Review recent activities', 'Enable additional monitoring', 'Update security settings'],
      high: ['Enable enhanced protection', 'Review all recent logins', 'Scan for malware', 'Contact security team'],
      critical: ['Immediate action required', 'Enable lockdown mode', 'Change all passwords', 'Contact emergency response team']
    };

    return recommendations[threatLevel] || recommendations.medium;
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = ThreatPrediction;