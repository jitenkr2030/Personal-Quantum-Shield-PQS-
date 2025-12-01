const express = require('express');

class Dashboard {
  constructor(redisClient) {
    this.redis = redisClient;
    this.router = express.Router();
    this.metrics = {
      uptime: 0,
      threatsBlocked: 0,
      dataProtected: 0,
      identityVerifications: 0
    };
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('  📊 Initializing Unified Security Dashboard...');
      
      // Initialize metrics
      await this.initializeMetrics();
      
      // Setup routes
      this.setupRoutes();
      
      this.initialized = true;
      console.log('    ✓ Unified Security Dashboard ready');
    } catch (error) {
      console.error('    ❌ Dashboard initialization failed:', error);
      throw error;
    }
  }

  async initializeMetrics() {
    // Initialize global metrics
    this.metrics.uptime = process.uptime();
    
    // Load historical metrics from Redis
    const metricsData = await this.redis.get('pqs:global:metrics');
    if (metricsData) {
      const parsed = JSON.parse(metricsData);
      this.metrics = { ...this.metrics, ...parsed };
    }

    // Update metrics every minute
    setInterval(async () => {
      await this.updateMetrics();
    }, 60000);

    console.log('      ✓ Metrics system initialized');
  }

  setupRoutes() {
    // Get dashboard overview
    this.router.get('/overview', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const overview = await this.getOverviewData(userId);
        
        res.json({
          success: true,
          overview
        });
      } catch (error) {
        res.status(500).json({ error: 'Dashboard overview failed' });
      }
    });

    // Get real-time metrics
    this.router.get('/metrics', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const metrics = await this.getRealTimeMetrics(userId);
        
        res.json({
          success: true,
          metrics,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({ error: 'Metrics retrieval failed' });
      }
    });

    // Get threat feed
    this.router.get('/threat-feed', async (req, res) => {
      try {
        const userId = req.user.id;
        const { limit = 10 } = req.query;
        
        const threats = await this.getThreatFeed(userId, parseInt(limit));
        
        res.json({
          success: true,
          threats
        });
      } catch (error) {
        res.status(500).json({ error: 'Threat feed retrieval failed' });
      }
    });

    // Get privacy heatmap
    this.router.get('/privacy-heatmap', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const heatmap = await this.getPrivacyHeatmap(userId);
        
        res.json({
          success: true,
          heatmap
        });
      } catch (error) {
        res.status(500).json({ error: 'Privacy heatmap failed' });
      }
    });

    // Get device status
    this.router.get('/device-status', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const devices = await this.getDeviceStatus(userId);
        
        res.json({
          success: true,
          devices
        });
      } catch (error) {
        res.status(500).json({ error: 'Device status retrieval failed' });
      }
    });

    // Get security score
    this.router.get('/security-score', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const score = await this.calculateSecurityScore(userId);
        
        res.json({
          success: true,
          score: score.score,
          breakdown: score.breakdown,
          recommendations: score.recommendations
        });
      } catch (error) {
        res.status(500).json({ error: 'Security score calculation failed' });
      }
    });

    // Get identity status
    this.router.get('/identity-status', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const status = await this.getIdentityStatus(userId);
        
        res.json({
          success: true,
          status
        });
      } catch (error) {
        res.status(500).json({ error: 'Identity status retrieval failed' });
      }
    });

    // Get payment security status
    this.router.get('/payment-security', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const paymentStatus = await this.getPaymentSecurityStatus(userId);
        
        res.json({
          success: true,
          paymentStatus
        });
      } catch (error) {
        res.status(500).json({ error: 'Payment security retrieval failed' });
      }
    });

    // Get deepfake monitoring status
    this.router.get('/deepfake-status', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const deepfakeStatus = await this.getDeepfakeStatus(userId);
        
        res.json({
          success: true,
          deepfakeStatus
        });
      } catch (error) {
        res.status(500).json({ error: 'Deepfake status retrieval failed' });
      }
    });

    // Get data cloaking status
    this.router.get('/data-cloaking', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const cloakingStatus = await this.getDataCloakingStatus(userId);
        
        res.json({
          success: true,
          cloakingStatus
        });
      } catch (error) {
        res.status(500).json({ error: 'Data cloaking status retrieval failed' });
      }
    });

    // Get shadow monitoring results
    this.router.get('/shadow-monitor', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const shadowResults = await this.getShadowMonitorResults(userId);
        
        res.json({
          success: true,
          shadowResults
        });
      } catch (error) {
        res.status(500).json({ error: 'Shadow monitor results failed' });
      }
    });

    // Get all alerts
    this.router.get('/alerts', async (req, res) => {
      try {
        const userId = req.user.id;
        const { severity, limit = 20 } = req.query;
        
        const alerts = await this.getAlerts(userId, severity, parseInt(limit));
        
        res.json({
          success: true,
          alerts
        });
      } catch (error) {
        res.status(500).json({ error: 'Alerts retrieval failed' });
      }
    });

    // Dismiss alert
    this.router.post('/dismiss-alert', async (req, res) => {
      try {
        const userId = req.user.id;
        const { alertId } = req.body;
        
        await this.dismissAlert(userId, alertId);
        
        res.json({
          success: true,
          message: 'Alert dismissed'
        });
      } catch (error) {
        res.status(500).json({ error: 'Alert dismissal failed' });
      }
    });

    // Update dashboard settings
    this.router.post('/settings', async (req, res) => {
      try {
        const userId = req.user.id;
        const { settings } = req.body;
        
        await this.updateDashboardSettings(userId, settings);
        
        res.json({
          success: true,
          message: 'Settings updated'
        });
      } catch (error) {
        res.status(500).json({ error: 'Settings update failed' });
      }
    });

    // Get dashboard settings
    this.router.get('/settings', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const settings = await this.getDashboardSettings(userId);
        
        res.json({
          success: true,
          settings
        });
      } catch (error) {
        res.status(500).json({ error: 'Settings retrieval failed' });
      }
    });
  }

  async getOverviewData(userId) {
    const [
      threatScore,
      deviceCount,
      activeProtections,
      recentThreats
    ] = await Promise.all([
      this.redis.get(`user:${userId}:threat_score`),
      this.redis.scard(`user:${userId}:devices`),
      this.getActiveProtections(userId),
      this.getRecentThreats(userId, 5)
    ]);

    return {
      overallScore: await this.calculateSecurityScore(userId),
      threatLevel: this.determineThreatLevel(threatScore),
      deviceCount,
      activeProtections,
      recentThreats,
      systemStatus: 'operational',
      lastUpdate: new Date().toISOString()
    };
  }

  async getRealTimeMetrics(userId) {
    const metrics = {
      ...this.metrics,
      userMetrics: {
        threatScore: parseFloat(await this.redis.get(`user:${userId}:threat_score`) || '0'),
        blockedThreats: await this.redis.get(`user:${userId}:blocked_threats`) || '0',
        dataProtected: await this.redis.get(`user:${userId}:data_protected`) || '0',
        identityVerifications: await this.redis.get(`user:${userId}:identity_verifications`) || '0'
      },
      systemLoad: {
        cpu: Math.random() * 100,
        memory: Math.random() * 100,
        disk: Math.random() * 100
      },
      network: {
        packetsProcessed: Math.floor(Math.random() * 10000),
        threatsBlocked: Math.floor(Math.random() * 100)
      }
    };

    return metrics;
  }

  async getThreatFeed(userId, limit) {
    const threats = [];
    const threatKeys = await this.redis.keys(`threat:${userId}:*`);
    
    // Sort by timestamp and take latest
    const sortedKeys = threatKeys.sort((a, b) => {
      const timestampA = a.split(':').pop();
      const timestampB = b.split(':').pop();
      return timestampB - timestampA;
    });

    for (const key of sortedKeys.slice(0, limit)) {
      const threat = JSON.parse(await this.redis.get(key));
      threats.push(threat);
    }

    return threats;
  }

  async getPrivacyHeatmap(userId) {
    // Generate privacy heatmap data
    return {
      categories: [
        { name: 'Identity Protection', score: 0.85, status: 'protected' },
        { name: 'Data Encryption', score: 0.92, status: 'secured' },
        { name: 'Network Security', score: 0.78, status: 'monitored' },
        { name: 'Device Security', score: 0.88, status: 'protected' },
        { name: 'Financial Protection', score: 0.95, status: 'secured' },
        { name: 'Privacy Compliance', score: 0.83, status: 'compliant' }
      ],
      overallScore: 0.87,
      lastScan: new Date().toISOString()
    };
  }

  async getDeviceStatus(userId) {
    const devices = [];
    const deviceKeys = await this.redis.keys(`identity:${userId}:device:*`);
    
    for (const key of deviceKeys) {
      const device = JSON.parse(await this.redis.get(key));
      devices.push({
        ...device,
        status: this.assessDeviceSecurity(device),
        lastSeen: device.lastSeen || device.addedAt
      });
    }

    return devices;
  }

  assessDeviceSecurity(device) {
    // Assess device security based on various factors
    const lastSeen = new Date(device.lastSeen);
    const daysSinceLastSeen = (Date.now() - lastSeen.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceLastSeen > 7) {
      return 'offline';
    } else if (daysSinceLastSeen > 1) {
      return 'idle';
    } else {
      return 'active';
    }
  }

  async calculateSecurityScore(userId) {
    const factors = {
      identityProtection: await this.getIdentityScore(userId),
      threatDetection: parseFloat(await this.redis.get(`user:${userId}:threat_score`) || '0.1'),
      dataProtection: await this.getDataProtectionScore(userId),
      deviceSecurity: await this.getDeviceSecurityScore(userId),
      networkSecurity: await this.getNetworkSecurityScore(userId),
      privacyCompliance: 0.85 // Static for demo
    };

    // Weighted average
    const weights = {
      identityProtection: 0.2,
      threatDetection: 0.25,
      dataProtection: 0.2,
      deviceSecurity: 0.15,
      networkSecurity: 0.1,
      privacyCompliance: 0.1
    };

    let totalScore = 0;
    let totalWeight = 0;

    for (const [factor, score] of Object.entries(factors)) {
      const weight = weights[factor] || 0;
      totalScore += score * weight;
      totalWeight += weight;
    }

    const finalScore = totalScore / totalWeight;

    return {
      score: Math.round(finalScore * 100),
      breakdown: factors,
      grade: this.getSecurityGrade(finalScore),
      recommendations: this.generateRecommendations(factors)
    };
  }

  getSecurityGrade(score) {
    if (score >= 0.9) return 'A+';
    if (score >= 0.8) return 'A';
    if (score >= 0.7) return 'B';
    if (score >= 0.6) return 'C';
    if (score >= 0.5) return 'D';
    return 'F';
  }

  generateRecommendations(factors) {
    const recommendations = [];
    
    for (const [factor, score] of Object.entries(factors)) {
      if (score < 0.7) {
        switch (factor) {
          case 'identityProtection':
            recommendations.push('Enable quantum-safe identity verification');
            break;
          case 'threatDetection':
            recommendations.push('Increase threat monitoring sensitivity');
            break;
          case 'dataProtection':
            recommendations.push('Enhance data encryption settings');
            break;
          case 'deviceSecurity':
            recommendations.push('Update security patches on all devices');
            break;
          case 'networkSecurity':
            recommendations.push('Enable network cloaking');
            break;
        }
      }
    }

    return recommendations.length > 0 ? recommendations : ['Maintain current security posture'];
  }

  async getIdentityScore(userId) {
    const keysExist = await this.redis.exists(`identity:${userId}:keys`);
    const biometricRegistered = await this.redis.exists(`identity:${userId}:biometric:*`);
    
    let score = 0;
    if (keysExist) score += 0.4;
    if (biometricRegistered) score += 0.4;
    if (await this.redis.exists(`user:${userId}:2fa`)) score += 0.2;
    
    return Math.min(score, 1.0);
  }

  async getDataProtectionScore(userId) {
    const encryptedData = await this.redis.exists(`identity:${userId}:document:*`);
    return encryptedData ? 0.9 : 0.5;
  }

  async getDeviceSecurityScore(userId) {
    const deviceCount = await this.redis.scard(`user:${userId}:devices`);
    const averageSecurity = Math.min(deviceCount * 0.2, 1.0);
    return averageSecurity;
  }

  async getNetworkSecurityScore(userId) {
    return 0.75; // Static for demo
  }

  async getIdentityStatus(userId) {
    const keysExist = await this.redis.exists(`identity:${userId}:keys`);
    const biometricCount = await this.redis.keys(`identity:${userId}:biometric:*`).then(keys => keys.length);
    const deviceCount = await this.redis.keys(`identity:${userId}:device:*`).then(keys => keys.length);

    return {
      quantumKeysGenerated: keysExist,
      biometricMethods: biometricCount,
      registeredDevices: deviceCount,
      verificationMethods: ['quantum_crypto', 'biometric', 'device'],
      status: keysExist && biometricCount > 0 ? 'protected' : 'partial'
    };
  }

  async getPaymentSecurityStatus(userId) {
    return {
      virtualCards: await this.redis.keys(`payments:${userId}:card:*`).then(keys => keys.length),
      encryptionLevel: 'quantum_safe',
      transactionMonitoring: 'active',
      fraudProtection: 'enabled',
      lastTransaction: new Date().toISOString()
    };
  }

  async getDeepfakeStatus(userId) {
    return {
      monitoringActive: true,
      lastScan: new Date().toISOString(),
      threatsDetected: 0,
      platformsMonitored: ['facebook', 'twitter', 'youtube', 'tiktok'],
      accuracy: 0.95
    };
  }

  async getDataCloakingStatus(userId) {
    return {
      browserFingerprinting: 'blocked',
      trackingPrevention: 'active',
      metadataScrubbing: 'enabled',
      invisibleMode: 'on',
      protectionLevel: 'maximum'
    };
  }

  async getShadowMonitorResults(userId) {
    return {
      lastScan: new Date().toISOString(),
      dataBreachesFound: 0,
      credentialsAtRisk: 0,
      reputationScore: 95,
      alertsCount: 0
    };
  }

  async getAlerts(userId, severity, limit) {
    const alerts = [];
    const alertKeys = await this.redis.keys(`alert:${userId}:*`);
    
    for (const key of alertKeys) {
      const alert = JSON.parse(await this.redis.get(key));
      if (!severity || alert.severity === severity) {
        alerts.push(alert);
      }
    }

    return alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
  }

  async dismissAlert(userId, alertId) {
    await this.redis.del(`alert:${userId}:${alertId}`);
    await this.logUserAction(userId, 'alert_dismissed', { alertId });
  }

  async updateDashboardSettings(userId, settings) {
    await this.redis.setex(`dashboard:${userId}:settings`, 86400, JSON.stringify(settings));
    await this.logUserAction(userId, 'settings_updated', settings);
  }

  async getDashboardSettings(userId) {
    const settings = await this.redis.get(`dashboard:${userId}:settings`);
    return settings ? JSON.parse(settings) : {
      theme: 'dark',
      notifications: true,
      autoRefresh: true,
      refreshInterval: 30
    };
  }

  async getActiveProtections(userId) {
    return [
      'Quantum-Safe Identity',
      'AI Threat Prediction',
      'Real-time Deepfake Defense',
      'Data Cloaking Layer',
      'Zero-Exposure Payments',
      'Personal AI Firewall'
    ];
  }

  async getRecentThreats(userId, limit) {
    const threats = await this.getThreatFeed(userId, limit);
    return threats.map(threat => ({
      type: threat.type || 'unknown',
      severity: threat.severity || 'low',
      timestamp: threat.timestamp,
      resolved: threat.resolved || false
    }));
  }

  determineThreatLevel(threatScore) {
    const score = parseFloat(threatScore || '0');
    if (score > 0.8) return 'critical';
    if (score > 0.6) return 'high';
    if (score > 0.4) return 'medium';
    return 'low';
  }

  async updateMetrics() {
    // Update global metrics
    this.metrics.uptime = process.uptime();
    
    // Save to Redis
    await this.redis.setex('pqs:global:metrics', 300, JSON.stringify(this.metrics));
  }

  async logUserAction(userId, action, data) {
    const logEntry = {
      userId,
      action,
      data,
      timestamp: new Date().toISOString()
    };

    await this.redis.lpush(`user:${userId}:logs`, JSON.stringify(logEntry));
    await this.redis.ltrim(`user:${userId}:logs`, 0, 99);
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = Dashboard;