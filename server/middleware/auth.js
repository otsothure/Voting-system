export const isAuthenticated = (req, res, next) => {
	if (!req.session.user) {
		return res.status(403).json({ message: 'Forbidden: You must be logged in to access this resource.' });
	}
	next();
};

