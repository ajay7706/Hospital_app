const mongoose = require("mongoose");
const dns = require("dns");

// ---- Reliable DNS ----
// Fixes intermittent "getaddrinfo ENOTFOUND ...mongodb.net" caused by the
// local ISP/router DNS dropping Atlas lookups. We resolve through public DNS.
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");

// Force IPv4 host lookups through the reliable resolvers above.
// (dns.setServers alone does not affect dns.lookup, which net uses to connect.)
const originalLookup = dns.lookup;
dns.lookup = (hostname, options, callback) => {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  const opts = options || {};

  if (opts.family === 6) {
    return originalLookup(hostname, options, callback);
  }

  dns.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      // Fall back to the OS resolver if public DNS fails
      return originalLookup(hostname, options, callback);
    }
    if (opts.all) {
      callback(null, addresses.map((address) => ({ address, family: 4 })));
    } else {
      callback(null, addresses[0], 4);
    }
  });
};

const connectDB = async () => {
  const options = {
    // Force IPv4: on NAT64/IPv6 networks the driver's IPv6 attempt hangs (ETIMEDOUT)
    family: 4,
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 10000,
  };

  const maxAttempts = 5;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await mongoose.connect(process.env.MONGO_URI, options);
      console.log("MongoDB Connected");
      return;
    } catch (error) {
      console.log(`MongoDB connection failed (attempt ${attempt}/${maxAttempts}):`, error.message);
      await mongoose.disconnect().catch(() => {});
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }
  }

  console.error("❌ Could not connect to MongoDB after multiple attempts.");
  process.exit(1);
};

module.exports = connectDB;
