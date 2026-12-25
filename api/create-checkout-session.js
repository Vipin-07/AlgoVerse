const app = require('./index');
module.exports = (req, res) => { req.url = '/api/create-checkout-session'; return app(req, res); };
