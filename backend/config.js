// MongoDB connection config
module.exports = {
  mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/supermarket',
  jwtSecret: process.env.JWT_SECRET || 'yoursecretkey',
};
