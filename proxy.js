require('dotenv').config();

const express = require('express');
const fetch = require('node-fetch');
const app = express();

app.use(express.json());

// 🔐 Load the real AI API key from environment variables
const AI_API_KEY = process.env.AI_API_KEY;
if (!AI_API_KEY) {
    console.error('❌ ERROR: AI_API_KEY is not set in environment variables.');
    process.exit(1);
}

// 🔐 Load the secret that protects your proxy
const PROXY_SECRET = process.env.PROXY_SECRET;
if (!PROXY_SECRET) {
    console.error('❌ ERROR: PROXY_SECRET is not set in environment variables.');
    process.exit(1);
}

// ✅ Proxy endpoint (DeepSeek-compatible)
app.post('/v1/chat/completions', async (req, res) => {
    try {
        // 🔒 Verify the secret before processing the request
        const requestSecret = req.headers['x-proxy-secret'];
        if (requestSecret !== PROXY_SECRET) {
            console.warn('[Proxy] ⚠️ Unauthorized request attempt (invalid secret)');
            return res.status(401).json({ error: 'Unauthorized' });
        }

        console.log('[Proxy] 🔄 Forwarding request to AI API...');
        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AI_API_KEY}`
            },
            body: JSON.stringify(req.body)
        });
        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('[Proxy] ❌ AI API error:', error.message);
        res.status(500).json({ error: 'AI Proxy failed' });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`✅ Secure AI Proxy running on port ${PORT}`);
    console.log(`✅ AI API key is ${AI_API_KEY ? 'SET' : 'MISSING'}`);
    console.log(`✅ Proxy secret is ${PROXY_SECRET ? 'SET' : 'MISSING'}`);
});