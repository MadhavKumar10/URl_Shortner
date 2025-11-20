import express from 'express';
import validUrl from 'valid-url';
import shortid from 'shortid';
import Url from '../models/Url.js';

const router = express.Router();

// Shorten URL
router.post('/shorten', async (req, res) => {
  try {
    console.log('Received request to shorten URL:', req.body);
    
    const { originalUrl, customCode } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'URL is required' });
    }

    if (!validUrl.isWebUri(originalUrl)) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    let shortCode;
    if (customCode) {
      // Validate custom code
      if (!/^[a-zA-Z0-9_-]+$/.test(customCode)) {
        return res.status(400).json({ 
          error: 'Custom code can only contain letters, numbers, hyphens, and underscores' 
        });
      }
      
      const existingUrl = await Url.findOne({ shortCode: customCode });
      if (existingUrl) {
        return res.status(400).json({ error: 'Custom code already in use' });
      }
      shortCode = customCode;
    } else {
      shortCode = shortid.generate();
    }

    const url = new Url({
      originalUrl,
      shortCode,
    });

    await url.save();

    console.log('URL shortened successfully:', shortCode);

    res.json({
      originalUrl,
      shortCode,
      shortUrl: `${process.env.BASE_URL || 'http://localhost:3000'}/${shortCode}`,
      clicks: url.clicks,
      createdAt: url.createdAt,
    });
  } catch (error) {
    console.error('Error shortening URL:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Redirect to original URL
router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const url = await Url.findOne({ shortCode: code });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    url.clicks += 1;
    url.clickData.push({
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
    await url.save();

    res.redirect(url.originalUrl);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get analytics
router.get('/analytics/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const url = await Url.findOne({ shortCode: code });

    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      clicks: url.clicks,
      createdAt: url.createdAt,
      clickData: url.clickData,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all URLs
router.get('/', async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 }).limit(50);
    res.json(urls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;