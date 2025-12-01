const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const mongoose = require('mongoose');
const redis = require('redis');
const { Server } = require('socket.io');
const http = require('http');
const cron = require('node-cron');

// Import all 24 PQS modules (original 15 + 3 Phase 1 + 3 Phase 2 + 3 Phase 3 modules)
const IdentityCapsule = require('./modules/identity/IdentityCapsule');
const ThreatPrediction = require('./modules/threat_prediction/ThreatPrediction');
const DeepfakeDefense = require('./modules/deepfake_defense/DeepfakeDefense');
const DataCloaking = require('./modules/data_cloaking/DataCloaking');
const PaymentsSystem = require('./modules/payments/PaymentsSystem');
const AIFirewall = require('./modules/ai_firewall/AIFirewall');
const DeviceMesh = require('./modules/device_mesh/DeviceMesh');
const DigitalDNA = require('./modules/digital_dna/DigitalDNA');
const ShadowMonitor = require('./modules/shadow_monitor/ShadowMonitor');
const PolicyTranslator = require('./modules/policy_translator/PolicyTranslator');
const Dashboard = require('./modules/dashboard/Dashboard');
const IdentityContinuity = require('./modules/identity_continuity/IdentityContinuity');
const TrustEngine = require('./modules/trust_engine/TrustEngine');
const EncryptionAssistant = require('./modules/encryption/EncryptionAssistant');
const EnterpriseFeatures = require('./modules/enterprise/EnterpriseFeatures');

// Phase 1 Enhanced Security Modules
const ZeroTrustEngine = require('./modules/zero_trust/ZeroTrustEngine');
const PredictiveComplianceEngine = require('./modules/compliance/PredictiveComplianceEngine');
const AutonomousIncidentResponse = require('./modules/incident_response/AutonomousIncidentResponse');

// Phase 2 Advanced Capability Modules
const APTHunter = require('./modules/apt_hunter/APTHunter');
const PrivacyPreservingAnalytics = require('./modules/privacy_analytics/PrivacyPreservingAnalytics');
const AdvancedUBA = require('./modules/advanced_uba/AdvancedUBA');

// Phase 3 Future-Proofing Modules
const QuantumSafeCommunicationChannel = require('./modules/quantum_communication/QuantumSafeCommunicationChannel');
const BlockchainSecurityValidator = require('./modules/blockchain_validator/BlockchainSecurityValidator');
const EdgeComputingSecurityHub = require('./modules/edge_security/EdgeComputingSecurityHub');

// Import middleware
const authMiddleware = require('./middleware/auth');
const rateLimiter = require('./middleware/rateLimiter');
const logger = require('./middleware/logger');

class PQSBackend {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = new Server(this.server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    
    this.modules = {};
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('🔐 Initializing Personal Quantum Shield (PQS) Backend...');
      
      // Core middleware setup
      this.setupMiddleware();
      
      // Database connections
      await this.connectDatabases();
      
      // Initialize all 24 modules (original 15 + 3 Phase 1 + 3 Phase 2 + 3 Phase 3 modules)
      await this.initializeModules();
      
      // Setup API routes
      this.setupRoutes();
      
      // Setup WebSocket for real-time features
      this.setupWebSocket();
      
      // Start background services
      this.startBackgroundServices();
      
      this.initialized = true;
      console.log('✅ PQS Backend fully operational with all 24 modules!');
      
    } catch (error) {
      console.error('❌ PQS Backend initialization failed:', error);
      process.exit(1);
    }
  }

  setupMiddleware() {
    this.app.use(helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false
    }));
    
    this.app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }));
    
    this.app.use(compression());
    this.app.use(morgan('combined'));
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
    this.app.use(logger);
    
    // Rate limiting
    this.app.use('/api/', rateLimiter);
  }

  async connectDatabases() {
    try {
      // MongoDB connection
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pqs', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('📊 MongoDB connected');

      // Redis connection for caching and real-time features
      this.redisClient = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379'
      });
      await this.redisClient.connect();
      console.log('⚡ Redis connected');

    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }

  async initializeModules() {
    try {
      console.log('🧠 Initializing PQS Modules...');
      
      // Initialize all 24 modules (original 15 + 3 Phase 1 + 3 Phase 2 + 3 Phase 3 modules)
      this.modules.identity = new IdentityCapsule(this.redisClient);
      this.modules.threatPrediction = new ThreatPrediction(this.redisClient);
      this.modules.deepfakeDefense = new DeepfakeDefense();
      this.modules.dataCloaking = new DataCloaking();
      this.modules.payments = new PaymentsSystem();
      this.modules.aiFirewall = new AIFirewall();
      this.modules.deviceMesh = new DeviceMesh(this.io);
      this.modules.digitalDNA = new DigitalDNA(this.redisClient);
      this.modules.shadowMonitor = new ShadowMonitor();
      this.modules.policyTranslator = new PolicyTranslator();
      this.modules.dashboard = new Dashboard(this.redisClient);
      this.modules.identityContinuity = new IdentityContinuity(this.redisClient);
      this.modules.trustEngine = new TrustEngine();
      this.modules.encryption = new EncryptionAssistant();
      this.modules.enterprise = new EnterpriseFeatures();
      
      // Phase 1 Enhanced Security Modules
      this.modules.zeroTrust = new ZeroTrustEngine();
      this.modules.compliance = new PredictiveComplianceEngine();
      this.modules.incidentResponse = new AutonomousIncidentResponse();
      
      // Phase 2 Advanced Capability Modules
      this.modules.aptHunter = new APTHunter();
      this.modules.privacyAnalytics = new PrivacyPreservingAnalytics();
      this.modules.advancedUBA = new AdvancedUBA();
      
      // Phase 3 Future-Proofing Modules
      this.modules.quantumCommunication = new QuantumSafeCommunicationChannel();
      this.modules.blockchainValidator = new BlockchainSecurityValidator();
      this.modules.edgeSecurity = new EdgeComputingSecurityHub();

      // Initialize each module
      for (const [name, module] of Object.entries(this.modules)) {
        await module.initialize();
        console.log(`  ✓ ${name} module initialized`);
      }

    } catch (error) {
      console.error('Module initialization failed:', error);
      throw error;
    }
  }

  setupRoutes() {
    const router = express.Router();

    // Health check
    router.get('/health', (req, res) => {
      res.json({
        status: 'operational',
        modules: Object.keys(this.modules),
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

    // Mount all 24 module routers (original 15 + 3 Phase 1 + 3 Phase 2 + 3 Phase 3 modules)
    router.use('/identity', this.modules.identity.getRoutes());
    router.use('/threat-prediction', this.modules.threatPrediction.getRoutes());
    router.use('/deepfake-defense', this.modules.deepfakeDefense.getRoutes());
    router.use('/data-cloaking', this.modules.dataCloaking.getRoutes());
    router.use('/payments', this.modules.payments.getRoutes());
    router.use('/ai-firewall', this.modules.aiFirewall.getRoutes());
    router.use('/device-mesh', this.modules.deviceMesh.getRoutes());
    router.use('/digital-dna', this.modules.digitalDNA.getRoutes());
    router.use('/shadow-monitor', this.modules.shadowMonitor.getRoutes());
    router.use('/policy-translator', this.modules.policyTranslator.getRoutes());
    router.use('/dashboard', this.modules.dashboard.getRoutes());
    router.use('/identity-continuity', this.modules.identityContinuity.getRoutes());
    router.use('/trust-engine', this.modules.trustEngine.getRoutes());
    router.use('/encryption', this.modules.encryption.getRoutes());
    router.use('/enterprise', this.modules.enterprise.getRoutes());
    
    // Phase 1 Enhanced Security Module Routes
    router.use('/zero-trust', this.modules.zeroTrust.getRoutes());
    router.use('/compliance', this.modules.compliance.getRoutes());
    router.use('/incident-response', this.modules.incidentResponse.getRoutes());
    
    // Phase 2 Advanced Capability Module Routes
    router.use('/apt-hunter', this.modules.aptHunter.getRoutes());
    router.use('/privacy-analytics', this.modules.privacyAnalytics.getRoutes());
    router.use('/advanced-uba', this.modules.advancedUBA.getRoutes());
    
    // Phase 3 Future-Proofing Module Routes
    router.use('/quantum-communication', this.modules.quantumCommunication.getRoutes());
    router.use('/blockchain-validator', this.modules.blockchainValidator.getRoutes());
    router.use('/edge-security', this.modules.edgeSecurity.getRoutes());

    this.app.use('/api/v1', router);
    
    // Global error handler
    this.app.use(this.errorHandler.bind(this));
  }

  setupWebSocket() {
    this.io.on('connection', (socket) => {
      console.log('WebSocket client connected:', socket.id);

      // Real-time threat alerts
      socket.on('subscribe-threats', () => {
        socket.join('threat-alerts');
      });

      // Device mesh updates
      socket.on('join-device-mesh', (deviceId) => {
        socket.join(`device-${deviceId}`);
      });

      socket.on('disconnect', () => {
        console.log('WebSocket client disconnected:', socket.id);
      });
    });
  }

  startBackgroundServices() {
    // Threat monitoring (runs every 30 seconds)
    cron.schedule('*/30 * * * * *', async () => {
      try {
        const threats = await this.modules.threatPrediction.scanForThreats();
        if (threats.length > 0) {
          this.io.to('threat-alerts').emit('threat-alert', threats);
        }
      } catch (error) {
        console.error('Background threat scan failed:', error);
      }
    });

    // Shadow monitor (runs every 5 minutes)
    cron.schedule('*/5 * * * *', async () => {
      try {
        await this.modules.shadowMonitor.performDarkWebScan();
      } catch (error) {
        console.error('Dark web scan failed:', error);
      }
    });

    // Deepfake detection (runs every minute)
    cron.schedule('* * * * *', async () => {
      try {
        await this.modules.deepfakeDefense.monitorSocialMedia();
      } catch (error) {
        console.error('Deepfake monitoring failed:', error);
      }
    });

    console.log('⏰ Background services started');
  }

  errorHandler(err, req, res, next) {
    console.error('Error:', err);
    
    res.status(err.status || 500).json({
      error: {
        message: err.message || 'Internal server error',
        status: err.status || 500,
        timestamp: new Date().toISOString()
      }
    });
  }

  async start(port = process.env.PORT || 8080) {
    await this.initialize();
    
    this.server.listen(port, () => {
      console.log(`
🔐 Personal Quantum Shield (PQS) Backend Server
==============================================
🚀 Server running on port ${port}
🌐 API: http://localhost:${port}/api/v1
📊 Health: http://localhost:${port}/api/v1/health
⚡ WebSocket: ws://localhost:${port}
🧠 24 Modules: ${Object.keys(this.modules).join(', ')}
⏰ Started: ${new Date().toISOString()}
      `);
    });
  }
}

// Start the server
if (require.main === module) {
  const pqs = new PQSBackend();
  pqs.start();
}

module.exports = PQSBackend;