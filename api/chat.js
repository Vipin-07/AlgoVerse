const app = require('./index');
module.exports = (req, res) => { req.url = '/api/chat'; return app(req, res); };
