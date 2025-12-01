const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  profile: {
    firstName: String,
    lastName: String,
    phone: String,
    dateOfBirth: Date,
    country: String
  },
  security: {
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    biometricData: {
      faceId: String,
      voiceId: String,
      fingerprintId: String
    },
    trustedDevices: [{
      deviceId: String,
      deviceName: String,
      publicKey: String,
      addedAt: Date,
      lastSeen: Date
    }],
    securityQuestions: [{
      question: String,
      answer: String
    }]
  },
  pqsFeatures: {
    quantumShield: {
      enabled: { type: Boolean, default: false },
      quantumKeys: {
        kyber: String,
        dilithium: String,
        falcon: String
      }
    },
    threatProtection: {
      level: { type: String, enum: ['basic', 'advanced', 'enterprise'], default: 'basic' },
      lastScan: Date,
      threatScore: { type: Number, default: 0 }
    },
    privacySettings: {
      dataCloaking: { type: Boolean, default: false },
      trackingProtection: { type: Boolean, default: false },
      fingerprintRandomization: { type: Boolean, default: false }
    }
  },
  digitalDNA: {
    typingPattern: {
      wpm: Number,
      rhythm: String,
      pressure: Number,
      accuracy: Number
    },
    voicePattern: {
      frequency: String,
      cadence: String,
      tone: String
    },
    behavioralSignature: String
  },
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    expiresAt: Date,
    features: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get public profile (no sensitive data)
userSchema.methods.toPublicProfile = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.security.biometricData;
  delete obj.pqsFeatures.quantumShield.quantumKeys;
  return obj;
};

module.exports = mongoose.model('User', userSchema);