const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('node:path');
const rateLimit = require('express-rate-limit');
const Stripe = require('stripe');

dotenv.config();
const app = express();
const port = Number(process.env.PORT) || 5000;
const publicDir = path.resolve(__dirname, '..', 'public');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors({ origin: true }));
app.use(express.json({ limit: '16kb' }));
app.use(express.static(publicDir));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

const SYSTEM_PROMPT = 'You are Vera, the AlgoVerse study companion. Help with DSA concepts, coding problems and study plans. Explain clearly and concisely.';

async function sendChatReply(req, res) {
  const message = req.body?.message;
  if (typeof message !== 'string' || !message.trim() || message.length > 4000) {
    return res.status(400).json({ error: 'Enter a message between 1 and 4000 characters.' });
  }
  if (!process.env.GROQ_API_KEY) {
    return res.json({ reply: 'Vera is running in demo mode. Add a Groq API key on the server to enable AI replies.', demo: true });
  }
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.GROQ_API_KEY },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: message.trim() }],
        temperature: 0.7, max_tokens: 500
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return res.status(502).json({ error: 'The AI service is temporarily unavailable.' });
    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: 'The AI service returned no reply.' });
    return res.json({ reply });
  } catch (error) {
    console.error('Groq request failed:', error.name);
    return res.status(502).json({ error: 'Unable to contact the AI service.' });
  }
}

async function createCheckout(req, res) {
  if (!process.env.STRIPE_SECRET_KEY || process.env.ENABLE_LIVE_CHECKOUT !== 'true') {
    if (process.env.DEMO_CHECKOUT === 'true' && process.env.NODE_ENV !== 'production') {
      return res.json({ url: '/payment-success.html?demo=true', demo: true });
    }
    return res.status(503).json({ error: 'Live checkout is not enabled.' });
  }
  try {
    const publicUrl = new URL(process.env.PUBLIC_URL || '');
    if (!['https:', 'http:'].includes(publicUrl.protocol) ||
        (process.env.NODE_ENV === 'production' && publicUrl.protocol !== 'https:')) {
      return res.status(503).json({ error: 'Checkout URL is not configured.' });
    }
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment', payment_method_types: ['card'],
      line_items: [{ price_data: { currency: 'usd', product_data: { name: 'AlgoVerse Pro' }, unit_amount: 1900 }, quantity: 1 }],
      success_url: new URL('/payment-success.html?session_id={CHECKOUT_SESSION_ID}', publicUrl).href,
      cancel_url: new URL('/', publicUrl).href
    });
    return res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout initialization failed:', error.name);
    return res.status(502).json({ error: 'Unable to start checkout right now.' });
  }
}

app.get(['/health', '/api/health'], (_req, res) => res.json({ status: 'ok', service: 'algoverse' }));
app.post(['/chat', '/api/chat'], limiter, sendChatReply);
app.post(['/create-checkout-session', '/api/create-checkout-session'], limiter, createCheckout);

const redirects = require('../vercel.json').redirects;
for (const { source, destination } of redirects) app.get(source, (_req, res) => res.redirect(308, destination));

if (require.main === module) app.listen(port, '0.0.0.0', () => console.log('AlgoVerse is running on http://localhost:' + port));
module.exports = app;
