const app = require('./index');
module.exports = (req, res) => { req.url = '/api/health'; return app(req, res); };
