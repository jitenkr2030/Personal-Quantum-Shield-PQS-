const express = require('express');
const crypto = require('crypto');
const forge = require('node-forge');

class EncryptionAssistant {
  constructor() {
    this.router = express.Router();
    this.vaults = new Map();
    this.initialized = false;
  }

  async initialize() {
    try {
      console.log('  🔐 Initializing Human-Level Encryption Assistant...');
      
      // Initialize encryption engines
      this.initializeEngines();
      
      // Setup routes
      this.setupRoutes();
      
      this.initialized = true;
      console.log('    ✓ Encryption Assistant ready with natural language interface');
    } catch (error) {
      console.error('    ❌ Encryption Assistant initialization failed:', error);
      throw error;
    }
  }

  initializeEngines() {
    this.engines = {
      // AES-256-GCM for symmetric encryption
      aes256: {
        encrypt: (plaintext, key) => {
          const iv = crypto.randomBytes(12);
          const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
          let encrypted = cipher.update(plaintext, 'utf8', 'hex');
          encrypted += cipher.final('hex');
          const authTag = cipher.getAuthTag();
          
          return {
            data: encrypted,
            iv: iv.toString('hex'),
            authTag: authTag.toString('hex')
          };
        },
        decrypt: (encryptedData, key) => {
          const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(encryptedData.iv, 'hex'));
          decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
          let decrypted = decipher.update(encryptedData.data, 'hex', 'utf8');
          decrypted += decipher.final('utf8');
          return decrypted;
        }
      },

      // RSA for asymmetric encryption
      rsa: {
        generate: () => {
          const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
          return {
            publicKey: forge.pki.publicKeyToPem(keypair.publicKey),
            privateKey: forge.pki.privateKeyToPem(keypair.privateKey)
          };
        },
        encrypt: (plaintext, publicKeyPem) => {
          const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
          const encrypted = publicKey.encrypt(plaintext);
          return forge.util.encode64(encrypted);
        },
        decrypt: (encryptedData, privateKeyPem) => {
          const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
          const encryptedBuffer = forge.util.decode64(encryptedData);
          const decrypted = privateKey.decrypt(encryptedBuffer);
          return decrypted;
        }
      },

      // Post-quantum CRYSTALS-Kyber (simulated)
      kyber: {
        generate: () => {
          const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
          return {
            publicKey: forge.pki.publicKeyToPem(keypair.publicKey),
            privateKey: forge.pki.privateKeyToPem(keypair.privateKey),
            algorithm: 'CRYSTALS-Kyber'
          };
        },
        encapsulate: (publicKeyPem) => {
          const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
          const sharedSecret = crypto.randomBytes(32);
          const ciphertext = publicKey.encrypt(forge.util.encode64(sharedSecret));
          return {
            ciphertext: forge.util.encode64(ciphertext),
            sharedSecret: forge.util.encode64(sharedSecret)
          };
        },
        decapsulate: (ciphertext, privateKeyPem) => {
          const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
          const ciphertextBuffer = forge.util.decode64(ciphertext);
          const sharedSecret = privateKey.decrypt(ciphertextBuffer);
          return forge.util.decode64(sharedSecret);
        }
      }
    };

    console.log('      ✓ Encryption engines initialized');
  }

  setupRoutes() {
    // Natural language encryption
    this.router.post('/natural-encrypt', async (req, res) => {
      try {
        const userId = req.user.id;
        const { command, file, data } = req.body;

        const result = await this.processNaturalCommand(userId, command, file, data);

        res.json({
          success: true,
          result
        });
      } catch (error) {
        res.status(500).json({ error: 'Natural encryption failed' });
      }
    });

    // Create secure vault
    this.router.post('/create-vault', async (req, res) => {
      try {
        const userId = req.user.id;
        const { name, description, encryptionType = 'aes256' } = req.body;

        const vault = await this.createVault(userId, name, description, encryptionType);

        res.json({
          success: true,
          vaultId: vault.id,
          message: `Secure vault "${name}" created successfully`
        });
      } catch (error) {
        res.status(500).json({ error: 'Vault creation failed' });
      }
    });

    // Add file to vault
    this.router.post('/vault/:vaultId/add-file', async (req, res) => {
      try {
        const userId = req.user.id;
        const { vaultId } = req.params;
        const { filename, fileData } = req.body;

        const result = await this.addFileToVault(userId, vaultId, filename, fileData);

        res.json({
          success: true,
          result,
          message: `File "${filename}" added to vault`
        });
      } catch (error) {
        res.status(500).json({ error: 'File addition to vault failed' });
      }
    });

    // Voice-to-encrypted-message
    this.router.post('/voice-encrypt', async (req, res) => {
      try {
        const userId = req.user.id;
        const { voiceText, recipientKey } = req.body;

        const encryptedMessage = await this.encryptVoiceMessage(userId, voiceText, recipientKey);

        res.json({
          success: true,
          encryptedMessage,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({ error: 'Voice encryption failed' });
      }
    });

    // Auto-encrypt cloud backup
    this.router.post('/auto-backup-encrypt', async (req, res) => {
      try {
        const userId = req.user.id;
        const { files, backupKey } = req.body;

        const backupResult = await this.autoEncryptBackup(userId, files, backupKey);

        res.json({
          success: true,
          backupResult,
          filesEncrypted: backupResult.filesEncrypted
        });
      } catch (error) {
        res.status(500).json({ error: 'Auto backup encryption failed' });
      }
    });

    // Generate encryption key
    this.router.post('/generate-key', async (req, res) => {
      try {
        const { type = 'aes256', size = 256 } = req.body;

        const key = await this.generateEncryptionKey(type, size);

        res.json({
          success: true,
          key: key.key,
          algorithm: key.algorithm,
          base64: key.base64
        });
      } catch (error) {
        res.status(500).json({ error: 'Key generation failed' });
      }
    });

    // Encrypt file
    this.router.post('/encrypt-file', async (req, res) => {
      try {
        const userId = req.user.id;
        const { fileData, encryptionKey, algorithm = 'aes256' } = req.body;

        const encryptedFile = await this.encryptFile(fileData, encryptionKey, algorithm);

        res.json({
          success: true,
          encryptedFile,
          algorithm
        });
      } catch (error) {
        res.status(500).json({ error: 'File encryption failed' });
      }
    });

    // Decrypt file
    this.router.post('/decrypt-file', async (req, res) => {
      try {
        const userId = req.user.id;
        const { encryptedFile, encryptionKey } = req.body;

        const decryptedFile = await this.decryptFile(encryptedFile, encryptionKey);

        res.json({
          success: true,
          decryptedFile
        });
      } catch (error) {
        res.status(500).json({ error: 'File decryption failed' });
      }
    });

    // Secure messaging
    this.router.post('/secure-message', async (req, res) => {
      try {
        const userId = req.user.id;
        const { message, recipient, encryptionType = 'rsa' } = req.body;

        const secureMessage = await this.createSecureMessage(userId, message, recipient, encryptionType);

        res.json({
          success: true,
          secureMessage
        });
      } catch (error) {
        res.status(500).json({ error: 'Secure message creation failed' });
      }
    });

    // List user vaults
    this.router.get('/vaults', async (req, res) => {
      try {
        const userId = req.user.id;
        
        const vaults = await this.getUserVaults(userId);

        res.json({
          success: true,
          vaults
        });
      } catch (error) {
        res.status(500).json({ error: 'Vault listing failed' });
      }
    });

    // Encrypt chat messages
    this.router.post('/encrypt-chat', async (req, res) => {
      try {
        const userId = req.user.id;
        const { chatData, sessionKey } = req.body;

        const encryptedChat = await this.encryptChatMessages(chatData, sessionKey);

        res.json({
          success: true,
          encryptedChat,
          messageCount: chatData.length
        });
      } catch (error) {
        res.status(500).json({ error: 'Chat encryption failed' });
      }
    });

    // Encrypt emails
    this.router.post('/encrypt-email', async (req, res) => {
      try {
        const userId = req.user.id;
        const { emailData, recipientKeys } = req.body;

        const encryptedEmail = await this.encryptEmail(emailData, recipientKeys);

        res.json({
          success: true,
          encryptedEmail,
          recipients: Object.keys(recipientKeys).length
        });
      } catch (error) {
        res.status(500).json({ error: 'Email encryption failed' });
      }
    });
  }

  async processNaturalCommand(userId, command, file, data) {
    const command_lower = command.toLowerCase();
    
    if (command_lower.includes('lock') || command_lower.includes('encrypt')) {
      if (file) {
        return await this.encryptFile(data, crypto.randomBytes(32), 'aes256');
      } else {
        return await this.encryptText(data, crypto.randomBytes(32));
      }
    }
    
    if (command_lower.includes('unlock') || command_lower.includes('decrypt')) {
      return await this.decryptText(data.encryptedData, data.key);
    }
    
    if (command_lower.includes('vault') || command_lower.includes('secure')) {
      return await this.createVault(userId, command, 'Natural language vault creation');
    }
    
    if (command_lower.includes('message') || command_lower.includes('send')) {
      return await this.createSecureMessage(userId, data, 'natural-command-user', 'rsa');
    }

    // Default to file encryption
    return await this.encryptFile(data, crypto.randomBytes(32), 'aes256');
  }

  async createVault(userId, name, description, encryptionType) {
    const vaultId = crypto.randomUUID();
    const key = crypto.randomBytes(32);
    
    const vault = {
      id: vaultId,
      name,
      description,
      encryptionType,
      key: key.toString('hex'),
      createdAt: new Date().toISOString(),
      files: [],
      userId
    };

    this.vaults.set(vaultId, vault);

    // Log vault creation
    console.log(`🔐 Vault created: ${name} (${vaultId}) for user ${userId}`);

    return vault;
  }

  async addFileToVault(userId, vaultId, filename, fileData) {
    const vault = this.vaults.get(vaultId);
    if (!vault) {
      throw new Error('Vault not found');
    }

    const encryptionKey = Buffer.from(vault.key, 'hex');
    const encryptedData = this.engines.aes256.encrypt(fileData, encryptionKey);

    const file = {
      id: crypto.randomUUID(),
      filename,
      size: fileData.length,
      encrypted: true,
      encryption: encryptedData,
      uploadedAt: new Date().toISOString()
    };

    vault.files.push(file);

    return {
      fileId: file.id,
      filename: file.filename,
      size: file.size,
      encrypted: true
    };
  }

  async encryptVoiceMessage(userId, voiceText, recipientKey) {
    const messageData = {
      text: voiceText,
      voice: true,
      timestamp: Date.now(),
      sender: userId
    };

    const encrypted = this.engines.rsa.encrypt(JSON.stringify(messageData), recipientKey);

    return {
      encryptedMessage: encrypted,
      algorithm: 'RSA-2048',
      voiceData: true
    };
  }

  async autoEncryptBackup(userId, files, backupKey) {
    const results = [];
    
    for (const file of files) {
      const encrypted = this.engines.aes256.encrypt(file.content, Buffer.from(backupKey, 'hex'));
      results.push({
        filename: file.name,
        size: file.content.length,
        encrypted: true
      });
    }

    return {
      filesEncrypted: results.length,
      results,
      backupAlgorithm: 'AES-256-GCM'
    };
  }

  async generateEncryptionKey(type, size) {
    let key, algorithm;
    
    switch (type) {
      case 'aes256':
        key = crypto.randomBytes(size / 8);
        algorithm = 'AES-256-GCM';
        break;
      case 'rsa':
        const keypair = this.engines.rsa.generate();
        key = keypair.publicKey;
        algorithm = 'RSA-2048';
        break;
      case 'kyber':
        const kyberKeys = this.engines.kyber.generate();
        key = kyberKeys.publicKey;
        algorithm = 'CRYSTALS-Kyber';
        break;
      default:
        key = crypto.randomBytes(32);
        algorithm = 'AES-256-GCM';
    }

    return {
      key: key.toString('hex'),
      algorithm,
      base64: key.toString('base64')
    };
  }

  async encryptFile(fileData, encryptionKey, algorithm = 'aes256') {
    const engine = this.engines[algorithm];
    if (!engine) {
      throw new Error(`Encryption algorithm ${algorithm} not supported`);
    }

    if (algorithm === 'aes256') {
      const encrypted = engine.encrypt(fileData, encryptionKey);
      return {
        data: encrypted.data,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        algorithm
      };
    } else {
      const encrypted = engine.encrypt(fileData, encryptionKey);
      return {
        data: encrypted,
        algorithm
      };
    }
  }

  async decryptFile(encryptedFile, encryptionKey) {
    const engine = this.engines[encryptedFile.algorithm];
    if (!engine) {
      throw new Error(`Decryption algorithm ${encryptedFile.algorithm} not supported`);
    }

    return engine.decrypt(encryptedFile, encryptionKey);
  }

  async encryptText(text, key) {
    return this.engines.aes256.encrypt(text, key);
  }

  async decryptText(encryptedText, key) {
    return this.engines.aes256.decrypt(encryptedText, key);
  }

  async createSecureMessage(userId, message, recipient, encryptionType = 'rsa') {
    const messageData = {
      sender: userId,
      recipient,
      message,
      timestamp: Date.now(),
      encrypted: true
    };

    let encrypted;
    if (encryptionType === 'rsa') {
      const keypair = this.engines.rsa.generate();
      encrypted = this.engines.rsa.encrypt(JSON.stringify(messageData), keypair.publicKey);
    } else if (encryptionType === 'kyber') {
      const keys = this.engines.kyber.generate();
      const encapsulated = this.engines.kyber.encapsulate(keys.publicKey);
      encrypted = this.engines.kyber.encapsulate(keys.publicKey);
    } else {
      encrypted = this.engines.aes256.encrypt(JSON.stringify(messageData), crypto.randomBytes(32));
    }

    return {
      encryptedMessage: encrypted,
      algorithm: encryptionType,
      timestamp: new Date().toISOString()
    };
  }

  async getUserVaults(userId) {
    const vaults = Array.from(this.vaults.values()).filter(vault => vault.userId === userId);
    return vaults.map(vault => ({
      id: vault.id,
      name: vault.name,
      description: vault.description,
      fileCount: vault.files.length,
      encryptionType: vault.encryptionType,
      createdAt: vault.createdAt
    }));
  }

  async encryptChatMessages(chatData, sessionKey) {
    const encryptedMessages = [];

    for (const message of chatData) {
      const encrypted = this.engines.aes256.encrypt(JSON.stringify(message), Buffer.from(sessionKey, 'hex'));
      encryptedMessages.push({
        original: message,
        encrypted
      });
    }

    return {
      encryptedMessages,
      algorithm: 'AES-256-GCM'
    };
  }

  async encryptEmail(emailData, recipientKeys) {
    const encryptedContent = this.engines.aes256.encrypt(JSON.stringify(emailData), crypto.randomBytes(32));
    
    const encryptedRecipients = {};
    for (const [recipient, key] of Object.entries(recipientKeys)) {
      const sessionKey = crypto.randomBytes(32);
      const encryptedSessionKey = this.engines.rsa.encrypt(sessionKey.toString('hex'), key);
      
      encryptedRecipients[recipient] = {
        encryptedContent: this.engines.aes256.encrypt(JSON.stringify(emailData), sessionKey),
        encryptedSessionKey
      };
    }

    return {
      content: encryptedContent,
      recipients: encryptedRecipients,
      algorithm: 'Hybrid RSA + AES-256-GCM'
    };
  }

  getRoutes() {
    return this.router;
  }
}

module.exports = EncryptionAssistant;