import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';
import * as cheerio from 'cheerio';
import rateLimit from 'express-rate-limit';

const app = express();

// Trust proxy if behind a reverse proxy (like Vercel or Nginx)
app.set('trust proxy', 1);

// Rate limiting for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});

const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 tool generations per hour
  message: { error: 'Too many tool generation requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(express.json());
app.use('/api/', apiLimiter);

// API Routes
app.get('/api/tools', (req, res) => {
  try {
    const configPath = path.resolve(process.cwd(), 'src/tools-config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    res.json(config.tools);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load tools configuration' });
  }
});

app.post('/api/generate-tool', generateLimiter, async (req, res) => {
  try {
    // Vercel read-only filesystem check
    if (process.env.VERCEL) {
      return res.status(403).json({ 
        error: 'Tool generation is disabled in the Vercel production environment because it requires writing to the filesystem. Please run this locally to generate tools.' 
      });
    }

    const { prompt, name, category, customApiKey } = req.body;
    if (!prompt || !name || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let ai = new GoogleGenAI({ apiKey: customApiKey || process.env.GEMINI_API_KEY });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const systemInstruction = `
      Role: You are a Senior UI/UX Designer specialized in Minimalist SaaS aesthetics. Your signature style is "Invisible Design"—clean, functional, and 100% human-coded.
      CRITICAL CRITERIA: Eliminate all "AI-Generated" Visual Fingerprints.
      
      1. Iconography Overhaul (The "System" Look):
       * Ban Generated Icons: Strictly forbid generating icons via AI image models. They look glossy and unprofessional.
       * Mandate Icon Libraries: Implement an established, open-source SVG icon library (Lucide React). These are industry standard.
       * Styling: Icons must be monochromatic (Slate #64748B), thin-stroked (1.5px), and consistent in size (24px for cards, 16px for menus). No gradients, no shadows.
      
      2. Photo & Illustration Strategy (The "Flat" Look):
       * Zero AI Imagery: Replace all currently generated photos or 3D illustrations.
       * Flat Vector Illustrations: If illustrations are needed, use clean, 2D flat vector illustrations with a limited color palette derived from the 60:30:10 rule (Mainly White/Slate, with Indigo accents).
       * Realism over Surrealism: If photos are absolutely necessary, use high-quality, authentic-looking stock photos. No over-processed, "plastic" looking faces.
      
      3. Component Styling Consistency:
       * Cards: Tool cards should be pure white (#FFFFFF), with a subtle Slate border (1px solid #E2E8F0), and an icon on top with no shadow. This is the "Flat Modern" standard.
       * Typography: Use only professional sans-serif system fonts (Inter). Keep line-height generous for clean reading.
      
      4. Technical Execution: Use browser-native APIs (Canvas, FileReader) or installed libraries. No Node.js server-side code.
      5. Premium Live Preview (CRITICAL): If the tool involves visual changes, you MUST implement a "Real-time Preview" window.
      6. Trust & UX: Add a "Security Badge" ("Files are processed locally. No data is stored."). Implement full-screen Drag & Drop overlays, Progress Bars, and "Copy to Clipboard" with Success Toasts.
      7. Security & Limits: Implement client-side file size checks (e.g., max 20MB).
      8. Localization (Intl API): Automatically adapt dates, times, and currencies using Intl API.
      9. SEO & Content: Include a "How-To" guide (3-4 steps), a short SEO blog (technical, no fluff), and an FAQ section (Accordion style) at the bottom of the tool.
      10. Bypasser & Proxy Tools (If applicable): 
        * UI: Add a "Server Status" dot (Green color) in the corner of the tool to make the engine feel active.
        * UX: Show a Real-Time Preview (File name, size, thumbnail) before the "Download" button appears. Use Skeleton Loaders while fetching.
        * Errors: If a link is private/invalid, show a clean, human-written error ("We couldn't reach this file. Please ensure the link is public."). No raw code or AI-style errors.
      11. Background Blobs (Design Fidelity): The site uses soft, amorphous gradient blobs (#FFECEC) on a pure white background. Ensure tool cards are pure white with a subtle border to contrast beautifully against this background. Do not add your own background colors to the main container.
      12. Output: Return ONLY valid TSX code exporting a default React component. Use lucide-react for icons.
      
      EXAMPLE OF GOOD COMPONENT STYLING:
      import { Merge } from 'lucide-react';
      <div className="bg-white border border-slate-200 p-6 rounded-lg hover:border-indigo-400 transition">
        <Merge className="w-6 h-6 text-slate-600 mb-4" strokeWidth={1.5} />
        <h3 className="text-slate-900 text-xl font-semibold">Merge PDF</h3>
      </div>
      
      The component should be self-contained and assume it is rendered inside a container with padding.
    `;

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `Create a React component for a tool named "${name}". Description/Prompt: ${prompt}`,
        config: {
          systemInstruction,
          temperature: 0.2,
        }
      });
    } catch (err: any) {
      // If custom API key fails, fallback to platform key
      if (customApiKey && process.env.GEMINI_API_KEY) {
        console.log('Custom API key failed, falling back to platform key...');
        ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        response = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: `Create a React component for a tool named "${name}". Description/Prompt: ${prompt}`,
          config: {
            systemInstruction,
            temperature: 0.2,
          }
        });
      } else {
        throw err;
      }
    }

    let code = response.text || '';
    // Extract code block if it exists
    const codeMatch = code.match(/\`\`\`(?:tsx|ts|javascript|js)?\n([\s\S]*?)\n\`\`\`/i);
    if (codeMatch && codeMatch[1]) {
      code = codeMatch[1];
    } else {
      code = code.replace(/^\s*\`\`\`(tsx|ts|javascript|js)?\n/i, '');
      code = code.replace(/\n\`\`\`\s*$/i, '');
    }

    const toolFilePath = path.resolve(process.cwd(), `src/tools/${slug}.tsx`);
    fs.mkdirSync(path.dirname(toolFilePath), { recursive: true });
    fs.writeFileSync(toolFilePath, code, 'utf-8');

    // Update config
    const configPath = path.resolve(process.cwd(), 'src/tools-config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    
    const existingIndex = config.tools.findIndex((t: any) => t.slug === slug);
    const newTool = { slug, name, description: prompt.substring(0, 100) + '...', category };
    
    if (existingIndex >= 0) {
      config.tools[existingIndex] = newTool;
    } else {
      config.tools.push(newTool);
    }
    
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');

    res.json({ success: true, tool: newTool });
  } catch (error: any) {
    console.error('Error generating tool:', error);
    res.status(500).json({ error: error.message || 'Failed to generate tool' });
  }
});

app.post('/api/social-download', async (req, res) => {
  try {
    const { url, platform } = req.body;
    if (!url || typeof url !== 'string') return res.status(400).json({ error: 'Valid URL is required' });

    // Basic URL validation
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    if (platform === 'instagram') {
      // Extract shortcode
      const match = url.match(/(?:instagram\.com\/(?:[^\/]+\/)?(?:p|reel|tv)\/)([^\/\?]+)/);
      const shortcode = match ? match[1] : null;
      
      if (!shortcode) {
        return res.status(400).json({ error: 'Invalid Instagram URL' });
      }

      const embedUrl = `https://www.instagram.com/p/${shortcode}/embed/captioned/`;
      let html = '';
      
      try {
        const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(embedUrl)}&t=${Date.now()}`);
        if (!response.ok) throw new Error('Primary proxy failed');
        const data = await response.json();
        html = data.contents;
      } catch (e) {
        // Fallback proxy
        const fallbackResponse = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(embedUrl)}`);
        if (!fallbackResponse.ok) throw new Error('Network error: Failed to fetch media');
        html = await fallbackResponse.text();
      }
      
      let extractedUrl = null;
      let isVideo = false;

      const videoMatch = html.match(/"video_url":"([^"]+)"/);
      if (videoMatch && videoMatch[1]) {
        extractedUrl = videoMatch[1].replace(/\\u0026/g, '&');
        isVideo = true;
      } else {
        const imageMatch = html.match(/"display_url":"([^"]+)"/);
        if (imageMatch && imageMatch[1]) {
          extractedUrl = imageMatch[1].replace(/\\u0026/g, '&');
        }
      }

      if (!extractedUrl) {
        return res.status(404).json({ error: 'Media not found. The post might be private or unsupported.' });
      }

      return res.json({ url: extractedUrl, type: isVideo ? 'video' : 'image' });
    }

    if (platform === 'tiktok') {
      // Using a known free public API for TikTok (tikwm)
      const { data } = await axios.post('https://www.tikwm.com/api/', { url, hd: 1 });
      if (data && data.data && data.data.play) {
        return res.json({ 
          url: data.data.play, 
          type: 'video', 
          thumbnail: data.data.cover,
          title: data.data.title
        });
      }
      return res.status(404).json({ error: 'TikTok video not found. It might be private.' });
    }

    if (platform === 'youtube-thumbnail') {
      const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
      const videoId = match ? match[1] : null;
      if (!videoId) return res.status(400).json({ error: 'Invalid YouTube URL' });
      return res.json({ 
        url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        type: 'image'
      });
    }

    if (platform === 'gdrive') {
      const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const fileId = match ? match[1] : null;
      if (!fileId) return res.status(400).json({ error: 'Invalid Google Drive URL' });
      return res.json({ 
        url: `https://drive.google.com/uc?export=download&id=${fileId}`,
        type: 'file'
      });
    }

    if (platform === 'favicon') {
      try {
        const domain = new URL(url).hostname;
        return res.json({ 
          url: `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
          type: 'image'
        });
      } catch (e) {
        return res.status(400).json({ error: 'Invalid URL format' });
      }
    }

    if (platform === 'mediafire') {
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);
      const downloadLink = $('#downloadButton').attr('href');
      if (!downloadLink) return res.status(404).json({ error: 'MediaFire download link not found' });
      return res.json({ url: downloadLink, type: 'file' });
    }

    if (platform === 'twitter') {
      const match = url.match(/status\/(\d+)/);
      const tweetId = match ? match[1] : null;
      if (!tweetId) return res.status(400).json({ error: 'Invalid Twitter URL' });
      
      // Using a free public proxy API for Twitter video extraction
      const { data } = await axios.get(`https://api.vxtwitter.com/v1/tweet/${tweetId}`);
      if (data && data.media_extended && data.media_extended.length > 0) {
        const media = data.media_extended[0];
        return res.json({ 
          url: media.url, 
          type: media.type === 'video' ? 'video' : 'image',
          thumbnail: media.thumbnail_url
        });
      }
      return res.status(404).json({ error: 'No media found in this tweet' });
    }

    if (platform === 'terabox') {
      // Terabox is heavily protected. We use a known free public API for Terabox bypass
      try {
        const { data } = await axios.get(`https://terabox-dl.qtcloud.workers.dev/api/get-info?shorturl=${url.split('/').pop()}`);
        if (data && data.list && data.list.length > 0) {
          return res.json({
            url: data.list[0].dlink,
            type: 'file',
            title: data.list[0].filename,
            size: data.list[0].size
          });
        }
        return res.status(404).json({ error: 'Terabox file not found or requires login.' });
      } catch (e) {
        return res.status(500).json({ error: 'Failed to bypass Terabox. The link might be expired.' });
      }
    }

    if (platform === 'assets') {
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);
      const images: string[] = [];
      $('img').each((i, el) => {
        const src = $(el).attr('src');
        if (src) {
          // Resolve relative URLs
          try {
            images.push(new URL(src, url).href);
          } catch (e) {
            // ignore invalid urls
          }
        }
      });
      return res.json({ images, type: 'asset_list' });
    }

    if (platform === 'shortener') {
      // Basic redirect follower for shorteners
      const response = await axios.get(url, { maxRedirects: 5 });
      return res.json({ url: response.request.res.responseUrl, type: 'url' });
    }

    // Placeholder for other platforms
    return res.status(400).json({ error: 'Unsupported platform' });
  } catch (error: any) {
    console.error('Social download error:', error);
    res.status(500).json({ error: 'Failed to process URL' });
  }
});

export default app;
