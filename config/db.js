const mongoose = require('mongoose');

const connectDB = async () => {
    const maxRetries = 5;
    let retries = 0;

    while (retries < maxRetries) {
        try {
            await mongoose.connect(process.env.MONGO_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('MongoDB connected');
            break;
        } catch (error) {
            retries++;
            console.error(`MongoDB connection error (${retries}/${maxRetries}):`, error.message);
            if (retries === maxRetries) process.exit(1);
            await new Promise((res) => setTimeout(res, 5000)); // Retry after 5 seconds
        }
    }
};

module.exports = connectDB;