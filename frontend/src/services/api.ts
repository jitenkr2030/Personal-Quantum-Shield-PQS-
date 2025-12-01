import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pqs_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pqs_token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// API services
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const dashboardAPI = {
  getOverview: () => api.get('/dashboard/overview'),
  getMetrics: () => api.get('/dashboard/metrics'),
  getSecurityScore: () => api.get('/dashboard/security-score'),
  getThreatFeed: (params) => api.get('/dashboard/threat-feed', { params }),
  getPrivacyHeatmap: () => api.get('/dashboard/privacy-heatmap'),
  getDeviceStatus: () => api.get('/dashboard/device-status'),
  getAlerts: (params) => api.get('/dashboard/alerts', { params }),
  dismissAlert: (alertId) => api.post('/dashboard/dismiss-alert', { alertId }),
};

export const identityAPI = {
  generateKeys: () => api.post('/identity/generate-keys'),
  storeDocument: (documentData) => api.post('/identity/store-document', documentData),
  generateZKProof: (data) => api.post('/identity/zk-proof', data),
  biometricAuth: (biometricData) => api.post('/identity/biometric-auth', biometricData),
  verifyIdentity: (factors) => api.post('/identity/verify-identity', { factors }),
  syncDevice: (deviceData) => api.post('/identity/sync-device', deviceData),
  getStatus: () => api.get('/identity/status'),
};

export const threatPredictionAPI = {
  predict: (behaviorData) => api.post('/threat-prediction/predict', behaviorData),
  monitorLogin: (loginData) => api.post('/threat-prediction/monitor-login', loginData),
  scan: () => api.get('/threat-prediction/scan'),
  autoBlock: (data) => api.post('/threat-prediction/auto-block', data),
  isolateDevice: (data) => api.post('/threat-prediction/isolate-device', data),
  getHistory: (params) => api.get('/threat-prediction/history', { params }),
  behavioralAnalysis: (data) => api.post('/threat-prediction/behavioral-analysis', data),
};

export const deepfakeDefenseAPI = {
  detectDeepfake: (mediaData) => api.post('/deepfake-defense/detect', mediaData),
  scanSocialMedia: () => api.post('/deepfake-defense/scan-social'),
  requestTakedown: (data) => api.post('/deepfake-defense/request-takedown', data),
  getMonitoringStatus: () => api.get('/deepfake-defense/status'),
  getDetectedThreats: () => api.get('/deepfake-defense/threats'),
};

export const dataCloakingAPI = {
  enableCloaking: (settings) => api.post('/data-cloaking/enable', settings),
  disableCloaking: () => api.post('/data-cloaking/disable'),
  getStatus: () => api.get('/data-cloaking/status'),
  updateSettings: (settings) => api.put('/data-cloaking/settings', settings),
  getTrackingBlocks: () => api.get('/data-cloaking/tracking-blocks'),
};

export const paymentsAPI = {
  createVirtualCard: (data) => api.post('/payments/create-card', data),
  makePayment: (paymentData) => api.post('/payments/make-payment', paymentData),
  getTransactionHistory: () => api.get('/payments/transactions'),
  enableTokenization: () => api.post('/payments/enable-tokenization'),
  getSecurityStatus: () => api.get('/payments/security-status'),
};

export const aiFirewallAPI = {
  filterContent: (content) => api.post('/ai-firewall/filter', { content }),
  getBiasReport: (data) => api.post('/ai-firewall/bias-report', data),
  blockManipulation: (data) => api.post('/ai-firewall/block-manipulation', data),
  getProtectionSettings: () => api.get('/ai-firewall/settings'),
  updateProtectionLevel: (level) => api.put('/ai-firewall/level', { level }),
};

export const deviceMeshAPI = {
  addDevice: (deviceData) => api.post('/device-mesh/add-device', deviceData),
  removeDevice: (deviceId) => api.delete(`/device-mesh/device/${deviceId}`),
  shareThreatData: (data) => api.post('/device-mesh/share-threat', data),
  isolateDevice: (deviceId, reason) => api.post('/device-mesh/isolate', { deviceId, reason }),
  getMeshStatus: () => api.get('/device-mesh/status'),
  getConnectedDevices: () => api.get('/device-mesh/devices'),
};

export const digitalDNAAPI = {
  recordBehavior: (behaviorData) => api.post('/digital-dna/record', behaviorData),
  generateSignature: () => api.post('/digital-dna/generate-signature'),
  verifyIdentity: (signature) => api.post('/digital-dna/verify', { signature }),
  getTypingPattern: () => api.get('/digital-dna/typing-pattern'),
  getVoicePattern: () => api.get('/digital-dna/voice-pattern'),
  updateBehavioralData: (data) => api.put('/digital-dna/behavioral', data),
};

export const shadowMonitorAPI = {
  performScan: () => api.post('/shadow-monitor/perform-scan'),
  getBreachAlerts: () => api.get('/shadow-monitor/breach-alerts'),
  checkCredentials: (credentials) => api.post('/shadow-monitor/check-credentials', credentials),
  getReputationScore: () => api.get('/shadow-monitor/reputation'),
  requestDataRemoval: (data) => api.post('/shadow-monitor/remove-data', data),
  getMonitoringResults: () => api.get('/shadow-monitor/results'),
};

export const policyTranslatorAPI = {
  translatePolicy: (policyText) => api.post('/policy-translator/translate', { policyText }),
  analyzePermissions: (appData) => api.post('/policy-translator/analyze-permissions', appData),
  getRiskScore: (data) => api.post('/policy-translator/risk-score', data),
  getRecommendations: (appId) => api.get(`/policy-translator/recommendations/${appId}`),
};

export const identityContinuityAPI = {
  setupRecovery: (data) => api.post('/identity-continuity/setup-recovery', data),
  verifyRecovery: (data) => api.post('/identity-continuity/verify-recovery', data),
  restoreIdentity: (recoveryData) => api.post('/identity-continuity/restore-identity', recoveryData),
  getRecoveryStatus: () => api.get('/identity-continuity/status'),
  updateRecoveryMethods: (methods) => api.put('/identity-continuity/methods', { methods }),
};

export const trustEngineAPI = {
  analyzeApp: (appData) => api.post('/trust-engine/analyze-app', appData),
  getAppScore: (appId) => api.get(`/trust-engine/score/${appId}`),
  blockRiskyApp: (appId) => api.post('/trust-engine/block-app', { appId }),
  getPermissions: (appId) => api.get(`/trust-engine/permissions/${appId}`),
  getUpdateAlerts: () => api.get('/trust-engine/update-alerts'),
};

export const encryptionAPI = {
  naturalEncrypt: (data) => api.post('/encryption/natural-encrypt', data),
  createVault: (vaultData) => api.post('/encryption/create-vault', vaultData),
  addFileToVault: (vaultId, fileData) => api.post(`/encryption/vault/${vaultId}/add-file`, fileData),
  encryptVoice: (data) => api.post('/encryption/voice-encrypt', data),
  autoBackupEncrypt: (data) => api.post('/encryption/auto-backup-encrypt', data),
  generateKey: (params) => api.post('/encryption/generate-key', params),
  encryptFile: (fileData) => api.post('/encryption/encrypt-file', fileData),
  decryptFile: (encryptedFile) => api.post('/encryption/decrypt-file', encryptedFile),
  secureMessage: (data) => api.post('/encryption/secure-message', data),
  getVaults: () => api.get('/encryption/vaults'),
  encryptChat: (data) => api.post('/encryption/encrypt-chat', data),
  encryptEmail: (data) => api.post('/encryption/encrypt-email', data),
};

export const enterpriseAPI = {
  enableVIPMonitoring: (data) => api.post('/enterprise/enable-vip-monitoring', data),
  getReputationDefense: () => api.get('/enterprise/reputation-defense'),
  notifyLegalTeam: (data) => api.post('/enterprise/notify-legal', data),
  getBrandMonitoring: () => api.get('/enterprise/brand-monitoring'),
  enableSpearPhishingProtection: () => api.post('/enterprise/enable-spear-phishing'),
};

// New Phase 1 Enhanced Security Module APIs
export const zeroTrustAPI = {
  initializeSession: (data) => api.post('/zero-trust/initialize-session', data),
  assessRisk: (data) => api.post('/zero-trust/assess-risk', data),
  verifyAuth: (data) => api.post('/zero-trust/verify-auth', data),
  enforceSegmentation: (data) => api.post('/zero-trust/enforce-segmentation', data),
  getTrustScore: (userId) => api.get(`/zero-trust/trust-score/${userId}`),
};

export const complianceAPI = {
  assessCompliance: (data) => api.post('/compliance/assess', data),
  predictViolations: (data) => api.post('/compliance/predict-violations', data),
  monitorRealTime: (data) => api.post('/compliance/monitor', data),
  generateReport: (data) => api.post('/compliance/generate-report', data),
  translateRequirements: (data) => api.post('/compliance/translate-requirements', data),
  getRegulatoryChanges: (framework) => api.get(`/compliance/regulatory-changes/${framework}`),
  getFrameworks: () => api.get('/compliance/frameworks'),
};

export const incidentResponseAPI = {
  detectAndRespond: (data) => api.post('/incident-response/detect-and-respond', data),
  processIncident: (data) => api.post('/incident-response/process-incident', data),
  selfHealing: (data) => api.post('/incident-response/self-healing', data),
  contain: (data) => api.post('/incident-response/contain', data),
  collectForensics: (data) => api.post('/incident-response/collect-forensics', data),
  orchestrateRecovery: (data) => api.post('/incident-response/orchestrate-recovery', data),
  getActiveIncidents: () => api.get('/incident-response/active-incidents'),
  getIncident: (incidentId) => api.get(`/incident-response/incident/${incidentId}`),
  getPlaybooks: () => api.get('/incident-response/playbooks'),
};

// Phase 2 Advanced Capability Module APIs
export const aptHunterAPI = {
  hunt: (data) => api.post('/apt-hunter/hunt', data),
  analyzeCampaign: (data) => api.post('/apt-hunter/analyze-campaign', data),
  detectSupplyChain: (data) => api.post('/apt-hunter/detect-supply-chain', data),
  trackLateralMovement: (data) => api.post('/apt-hunter/track-lateral-movement', data),
  getThreatIntelligence: () => api.get('/apt-hunter/threat-intelligence'),
  getActiveHunts: () => api.get('/apt-hunter/active-hunts'),
  getHunt: (huntId) => api.get(`/apt-hunter/hunt/${huntId}`),
  getAttackPatterns: () => api.get('/apt-hunter/attack-patterns'),
};

export const privacyAnalyticsAPI = {
  federatedLearning: (data) => api.post('/privacy-analytics/federated-learning', data),
  differentialPrivacy: (data) => api.post('/privacy-analytics/differential-privacy', data),
  secureComputation: (data) => api.post('/privacy-analytics/secure-computation', data),
  homomorphicAnalysis: (data) => api.post('/privacy-analytics/homomorphic-analysis', data),
  privacyThreatIntel: (data) => api.post('/privacy-analytics/privacy-threat-intel', data),
  validateCompliance: (data) => api.post('/privacy-analytics/validate-compliance', data),
  getFederatedSessions: () => api.get('/privacy-analytics/federated-sessions'),
  getDPAnalyses: () => api.get('/privacy-analytics/dp-analyses'),
};

export const advancedUBAAPI = {
  createProfile: (data) => api.post('/advanced-uba/create-profile', data),
  psychologicalAnalysis: (data) => api.post('/advanced-uba/psychological-analysis', data),
  detectInsiderThreat: (data) => api.post('/advanced-uba/detect-insider-threat', data),
  productivityAnalysis: (data) => api.post('/advanced-uba/productivity-analysis', data),
  monitorStress: (data) => api.post('/advanced-uba/monitor-stress', data),
  getProfile: (userId) => api.get(`/advanced-uba/profile/${userId}`),
  getProfiles: () => api.get('/advanced-uba/profiles'),
  getInsiderThreats: () => api.get('/advanced-uba/insider-threats'),
  getStressMonitoring: () => api.get('/advanced-uba/stress-monitoring'),
};

// Phase 3 Future-Proofing Module APIs
export const quantumCommunicationAPI = {
  generateKeys: (data) => api.post('/quantum-communication/generate-keys', data),
  establishChannel: (data) => api.post('/quantum-communication/establish-channel', data),
  keyDistributionStatus: () => api.get('/quantum-communication/key-distribution/status'),
  vpnStatus: () => api.get('/quantum-communication/vpn/status'),
  sideChannelAudit: () => api.get('/quantum-communication/side-channel/audit'),
  securityAssessment: () => api.get('/quantum-communication/security/assessment'),
  transmit: (data) => api.post('/quantum-communication/transmit', data),
};

export const blockchainValidatorAPI = {
  auditContract: (data) => api.post('/blockchain-validator/audit/contract', data),
  analyzeTransaction: (data) => api.post('/blockchain-validator/analyze/transaction', data),
  verifyNFT: (tokenId, contract) => api.get(`/blockchain-validator/verify/nft/${tokenId}/${contract}`),
  assessDeFi: (protocolName) => api.get(`/blockchain-validator/assess/defi/${protocolName}`),
  bridgeSecurity: (bridgeName) => api.get(`/blockchain-validator/security/bridge/${bridgeName}`),
  networkStatus: () => api.get('/blockchain-validator/network/status'),
  verifyDID: (data) => api.post('/blockchain-validator/verify/did', data),
  oracleMonitoring: () => api.get('/blockchain-validator/monitor/oracles'),
  securityDashboard: () => api.get('/blockchain-validator/dashboard/security'),
};

export const edgeSecurityAPI = {
  getDevices: () => api.get('/edge-security/devices'),
  assessDevice: (deviceId) => api.post(`/edge-security/assess/device/${deviceId}`),
  networkStatus: () => api.get('/edge-security/networks/status'),
  federatedStatus: () => api.get('/edge-security/federated/status'),
  getIoTDevices: () => api.get('/edge-security/iot/devices'),
  detectThreats: (data) => api.post('/edge-security/detect/threats', data),
  secureCommunication: (data) => api.post('/edge-security/secure/communication', data),
  analyticsDashboard: () => api.get('/edge-security/analytics/dashboard'),
  quarantineDevice: (deviceId) => api.post(`/edge-security/quarantine/device/${deviceId}`),
  getTopology: () => api.get('/edge-security/topology'),
};

export default api;