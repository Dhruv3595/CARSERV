const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'No token provided' });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.user.role !== 2) return res.status(403).json({ message: 'Admin access required' });
    next();
};

const providerOnly = (req, res, next) => {
    if (req.user.role !== 3) return res.status(403).json({ message: 'Provider access required' });
    next();
};

const adminOrProvider = (req, res, next) => {
    if (req.user.role !== 2 && req.user.role !== 3)
        return res.status(403).json({ message: 'Admin or Provider access required' });
    next();
};

module.exports = { auth, adminOnly, providerOnly, adminOrProvider };
