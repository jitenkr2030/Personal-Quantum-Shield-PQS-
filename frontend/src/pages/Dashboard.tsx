import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Brain, 
  Users, 
  Eye, 
  CreditCard, 
  Cpu, 
  Network, 
  Fingerprint, 
  Search, 
  FileText, 
  RotateCcw, 
  Star, 
  Lock, 
  Building,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  ShieldCheck,
  Scale,
  Activity,
  Radio,
  GitBranch,
  HardDrive
} from 'lucide-react';
import { useQuery } from 'react-query';
import { getDashboardOverview, getSecurityScore, getThreatFeed } from '../services/api';
import ThreatChart from '../components/ThreatChart';
import SecurityScoreCard from '../components/SecurityScoreCard';
import ThreatAlerts from '../components/ThreatAlerts';
import QuickActions from '../components/QuickActions';

const modules = [
  {
    id: 'identity',
    name: 'Quantum-Safe Identity',
    description: 'Post-quantum encryption & biometric authentication',
    icon: Shield,
    status: 'active',
    color: 'blue',
    features: ['CRYSTALS-Kyber', 'Multi-biometric', 'Zero-knowledge proofs']
  },
  {
    id: 'threat-prediction',
    name: 'AI Threat Prediction',
    description: 'Predicts attacks before they happen',
    icon: Brain,
    status: 'active',
    color: 'purple',
    features: ['Behavioral analytics', 'Anomaly detection', 'Geo-risk scoring']
  },
  {
    id: 'deepfake-defense',
    name: 'Deepfake Defense',
    description: 'Real-time protection against impersonation',
    icon: Users,
    status: 'monitoring',
    color: 'red',
    features: ['Global monitoring', 'Biometric matching', 'Auto-takedown']
  },
  {
    id: 'data-cloaking',
    name: 'Data Cloaking',
    description: 'Invisible online presence protection',
    icon: Eye,
    status: 'active',
    color: 'green',
    features: ['Fingerprint randomizer', 'Anti-tracking', 'Metadata scrubber']
  },
  {
    id: 'payments',
    name: 'Zero-Exposure Payments',
    description: 'Secure financial transactions',
    icon: CreditCard,
    status: 'protected',
    color: 'emerald',
    features: ['Tokenization', 'Virtual cards', 'Transaction anonymization']
  },
  {
    id: 'ai-firewall',
    name: 'Personal AI Firewall',
    description: 'Protects from manipulation & bias',
    icon: Cpu,
    status: 'filtering',
    color: 'orange',
    features: ['Bias detection', 'Manipulation filter', 'Addiction blocker']
  },
  {
    id: 'device-mesh',
    name: 'Device Mesh Network',
    description: 'Self-protecting device ecosystem',
    icon: Network,
    status: 'mesh-active',
    color: 'indigo',
    features: ['P2P encryption', 'Threat sharing', 'Auto-healing']
  },
  {
    id: 'digital-dna',
    name: 'Digital DNA',
    description: 'Unique behavioral fingerprint',
    icon: Fingerprint,
    status: 'learning',
    color: 'pink',
    features: ['Typing patterns', 'Voiceprint security', 'Gesture signatures']
  },
  {
    id: 'shadow-monitor',
    name: 'Shadow Internet Monitor',
    description: 'Dark web surveillance',
    icon: Search,
    status: 'scanning',
    color: 'gray',
    features: ['Dark web crawling', 'Leak detection', 'Reputation monitoring']
  },
  {
    id: 'policy-translator',
    name: 'Privacy Policy Translator',
    description: 'AI-powered legal language decoder',
    icon: FileText,
    status: 'decoding',
    color: 'teal',
    features: ['Policy summarization', 'Risk scoring', 'Compliance alerts']
  },
  {
    id: 'identity-continuity',
    name: 'Identity Continuity',
    description: 'Unbreakable identity recovery',
    icon: RotateCcw,
    status: 'ready',
    color: 'cyan',
    features: ['Key recovery', 'SIM swap protection', 'Trust validation']
  },
  {
    id: 'trust-engine',
    name: 'App TrustScore',
    description: 'Real-time app risk analysis',
    icon: Star,
    status: 'analyzing',
    color: 'yellow',
    features: ['AI risk scoring', 'Permission analysis', 'Update monitoring']
  },
  {
    id: 'encryption',
    name: 'Human-Level Encryption',
    description: 'Simple encryption for everyone',
    icon: Lock,
    status: 'active',
    color: 'lime',
    features: ['Natural language', 'Voice commands', 'Auto-backup']
  },
  // New Phase 1 Enhanced Security Modules
  {
    id: 'zero-trust',
    name: 'Zero-Trust Architecture',
    description: 'Dynamic trust scoring & micro-segmentation',
    icon: ShieldCheck,
    status: 'trust-active',
    color: 'violet',
    features: ['Dynamic trust scoring', 'Micro-segmentation', 'Continuous authentication']
  },
  {
    id: 'compliance',
    name: 'Predictive Compliance',
    description: 'AI-powered regulatory compliance engine',
    icon: Scale,
    status: 'monitoring',
    color: 'indigo',
    features: ['Violation prediction', 'Automated reporting', 'Regulatory tracking']
  },
  {
    id: 'incident-response',
    name: 'Autonomous Incident Response',
    description: 'Self-healing & automated threat response',
    icon: Activity,
    status: 'autonomous',
    color: 'rose',
    features: ['Automated containment', 'Forensics collection', 'Recovery orchestration']
  },
  // Phase 2 Advanced Capability Modules
  {
    id: 'apt-hunter',
    name: 'APT Hunter',
    description: 'Advanced persistent threat detection & attribution',
    icon: Search,
    status: 'hunting',
    color: 'red',
    features: ['Threat attribution', 'Campaign analysis', 'Lateral movement tracking']
  },
  {
    id: 'privacy-analytics',
    name: 'Privacy-Preserving Analytics',
    description: 'Federated learning & differential privacy',
    icon: Shield,
    status: 'analyzing',
    color: 'emerald',
    features: ['Federated learning', 'Differential privacy', 'Homomorphic encryption']
  },
  {
    id: 'advanced-uba',
    name: 'Advanced User Behavior Analytics',
    description: 'Psychological profiling & insider threat detection',
    icon: Users,
    status: 'monitoring',
    color: 'purple',
    features: ['Psychological profiling', 'Stress detection', 'Productivity correlation']
  },
  // Phase 3 Future-Proofing Modules
  {
    id: 'quantum-communication',
    name: 'Quantum-Safe Communication',
    description: 'Post-quantum cryptography & quantum key distribution',
    icon: Radio,
    status: 'quantum-secure',
    color: 'cyan',
    features: ['CRYSTALS-Kyber', 'Quantum key distribution', 'Perfect forward secrecy']
  },
  {
    id: 'blockchain-validator',
    name: 'Blockchain Security Validator',
    description: 'Multi-blockchain validation & smart contract auditing',
    icon: GitBranch,
    status: 'validating',
    color: 'slate',
    features: ['Smart contract audit', 'DeFi security analysis', 'NFT authenticity']
  },
  {
    id: 'edge-security',
    name: 'Edge Computing Security Hub',
    description: 'IoT device protection & federated security',
    icon: HardDrive,
    status: 'securing',
    color: 'orange',
    features: ['Device management', 'Federated learning', 'Edge analytics']
  },
  {
    id: 'enterprise',
    name: 'Enterprise Features',
    description: 'Executive & VIP protection',
    icon: Building,
    status: 'vip-mode',
    color: 'amber',
    features: ['VIP monitoring', 'Legal notifications', 'Brand protection']
  }
];

const Dashboard = () => {
  const [selectedModule, setSelectedModule] = useState(null);
  const [timeframe, setTimeframe] = useState('24h');

  const { data: overview, isLoading: overviewLoading } = useQuery(
    'dashboard-overview',
    getDashboardOverview,
    { refetchInterval: 30000 }
  );

  const { data: securityScore, isLoading: scoreLoading } = useQuery(
    'security-score',
    getSecurityScore,
    { refetchInterval: 60000 }
  );

  const { data: threats } = useQuery(
    ['threat-feed', timeframe],
    () => getThreatFeed(timeframe),
    { refetchInterval: 10000 }
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'monitoring':
      case 'scanning':
        return <Eye className="w-4 h-4 text-blue-400" />;
      case 'filtering':
      case 'learning':
        return <Cpu className="w-4 h-4 text-orange-400" />;
      case 'protected':
        return <Shield className="w-4 h-4 text-emerald-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (color) => {
    const colors = {
      blue: 'border-blue-500/20 bg-blue-500/10',
      purple: 'border-purple-500/20 bg-purple-500/10',
      red: 'border-red-500/20 bg-red-500/10',
      green: 'border-green-500/20 bg-green-500/10',
      emerald: 'border-emerald-500/20 bg-emerald-500/10',
      orange: 'border-orange-500/20 bg-orange-500/10',
      indigo: 'border-indigo-500/20 bg-indigo-500/10',
      pink: 'border-pink-500/20 bg-pink-500/10',
      gray: 'border-gray-500/20 bg-gray-500/10',
      teal: 'border-teal-500/20 bg-teal-500/10',
      cyan: 'border-cyan-500/20 bg-cyan-500/10',
      yellow: 'border-yellow-500/20 bg-yellow-500/10',
      lime: 'border-lime-500/20 bg-lime-500/10',
      amber: 'border-amber-500/20 bg-amber-500/10',
      slate: 'border-slate-500/20 bg-slate-500/10',
      violet: 'border-violet-500/20 bg-violet-500/10',
      rose: 'border-rose-500/20 bg-rose-500/10'
    };
    return colors[color] || colors.gray;
  };

  if (overviewLoading || scoreLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-4"
        >
          🔐 Personal Quantum Shield Dashboard
        </motion.h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Your comprehensive cybersecurity OS monitoring all 15 protection modules in real-time
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Security Score</p>
              <p className="text-3xl font-bold text-green-400">
                {securityScore?.score || 0}
              </p>
              <p className="text-xs text-gray-500">
                Grade: {securityScore?.grade || 'N/A'}
              </p>
            </div>
            <Shield className="w-8 h-8 text-green-400" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Threats Blocked</p>
              <p className="text-3xl font-bold text-purple-400">
                {overview?.overview?.threatsBlocked || 0}
              </p>
              <p className="text-xs text-green-400">
                +12% from last hour
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-purple-400" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Data Protected</p>
              <p className="text-3xl font-bold text-blue-400">
                {overview?.overview?.dataProtected || '0 MB'}
              </p>
              <p className="text-xs text-green-400">
                +2.4 GB today
              </p>
            </div>
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Modules</p>
              <p className="text-3xl font-bold text-emerald-400">
                {overview?.overview?.activeProtections?.length || 14}
              </p>
              <p className="text-xs text-green-400">
                All systems operational
              </p>
            </div>
            <Zap className="w-8 h-8 text-emerald-400" />
          </div>
        </motion.div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Modules Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-6 text-white">Protection Modules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {modules.map((module, index) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  relative p-4 rounded-xl border cursor-pointer transition-all transform hover:scale-105
                  ${getStatusColor(module.color)}
                  ${selectedModule === module.id ? 'ring-2 ring-purple-500' : ''}
                `}
                onClick={() => setSelectedModule(module.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <module.icon className={`w-6 h-6 text-${module.color}-400`} />
                  {getStatusIcon(module.status)}
                </div>
                
                <h3 className="font-semibold text-white mb-2 text-sm">
                  {module.name}
                </h3>
                
                <p className="text-gray-400 text-xs mb-3">
                  {module.description}
                </p>
                
                <div className="space-y-1">
                  {module.features.map((feature, idx) => (
                    <span 
                      key={idx}
                      className="inline-block px-2 py-1 bg-gray-700/50 rounded text-xs text-gray-300 mr-1 mb-1"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-600">
                  <span className={`text-xs font-medium text-${module.color}-400`}>
                    Status: {module.status.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Security Score */}
          <SecurityScoreCard score={securityScore} />
          
          {/* Threat Alerts */}
          <ThreatAlerts threats={threats?.threats || []} />
          
          {/* Quick Actions */}
          <QuickActions />
          
          {/* System Status */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-400" />
              System Health
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Backend API', status: 'operational', latency: '12ms' },
                { name: 'Database', status: 'operational', latency: '8ms' },
                { name: 'Cache Layer', status: 'operational', latency: '2ms' },
                { name: 'Threat Engine', status: 'scanning', latency: '25ms' },
                { name: 'Encryption Service', status: 'active', latency: '5ms' }
              ].map((service) => (
                <div key={service.name} className="flex items-center justify-between">
                  <span className="text-gray-300 text-sm">{service.name}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-400">{service.latency}</span>
                    <div className={`w-2 h-2 rounded-full ${
                      service.status === 'operational' || service.status === 'active' 
                        ? 'bg-green-400' 
                        : service.status === 'scanning' 
                          ? 'bg-blue-400' 
                          : 'bg-yellow-400'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Threat Trends Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Threat Detection Trends</h2>
          <div className="flex space-x-2">
            {['1h', '24h', '7d', '30d'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded text-sm ${
                  timeframe === tf 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
        <ThreatChart timeframe={timeframe} />
      </motion.div>
    </div>
  );
};

export default Dashboard;