const { RateLimiterRedis } = require('rate-limiter-flexible');
const redis = require('redis');

// Create Redis client for rate limiting
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// General API rate limiter
const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl:general',
  points: 1000, // Number of requests
  duration: 60, // Per 60 seconds
});

// Sensitive endpoints rate limiter (for security)
const sensitiveRateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl:sensitive',
  points: 50, // Number of requests
  duration: 60, // Per 60 seconds
});

// Login attempt rate limiter
const loginRateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl:login',
  points: 5, // Number of login attempts
  duration: 900, // Per 15 minutes
  blockDuration: 900, // Block for 15 minutes
});

module.exports = async (req, res, next) => {
  try {
    const key = req.ip || req.connection.remoteAddress;
    const sensitiveEndpoints = ['/api/v1/identity', '/api/v1/payments', '/api/v1/enterprise'];
    const isSensitiveEndpoint = sensitiveEndpoints.some(endpoint => req.path.startsWith(endpoint));
    
    const limiter = isSensitiveEndpoint ? sensitiveRateLimiter : rateLimiter;
    await limiter.consume(key);
    
    next();
  } catch (rejRes) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    res.set('Retry-After', String(secs));
    res.status(429).json({ 
      error: 'Too many requests',
      retryAfter: secs 
    });
  }
};

module.exports.loginRateLimiter = loginRateLimiter;