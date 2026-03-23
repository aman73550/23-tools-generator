const fs = require('fs');
const path = require('path');

const tools = [
  { slug: 'terabox-downloader', name: 'Terabox Direct Downloader', desc: 'Bypasses the Terabox app/login requirement to fetch direct download links.', category: 'Downloader', platform: 'terabox', icon: 'HardDrive' },
  { slug: 'tiktok-downloader', name: 'TikTok No-Watermark', desc: 'Downloads TikTok videos without the floating logo.', category: 'Downloader', platform: 'tiktok', icon: 'Video' },
  { slug: 'instagram-reels-downloader', name: 'Instagram Reels/Story', desc: 'Direct MP4 download for Reels and Stories.', category: 'Downloader', platform: 'instagram', icon: 'Instagram' },
  { slug: 'link-shortener-bypasser', name: 'Link Shortener Bypasser', desc: 'Automatically skips "Wait 10s" or "Click to Continue" pages.', category: 'Utility', platform: 'shortener', icon: 'Link' },
  { slug: 'youtube-thumbnail-pro', name: 'YouTube Thumbnail Pro', desc: 'Fetches the max-resolution thumbnail from any YT link.', category: 'Utility', platform: 'youtube-thumbnail', icon: 'Image' },
  { slug: 'gdrive-direct-link', name: 'G-Drive Direct Link', desc: 'Converts a "Sharing" link into a "Direct Download" link.', category: 'Utility', platform: 'gdrive', icon: 'HardDrive' },
  { slug: 'website-asset-scraper', name: 'Website Asset Scraper', desc: 'Downloads all images and CSS from any URL provided.', category: 'Developer', platform: 'assets', icon: 'Globe' },
  { slug: 'twitter-video-downloader', name: 'Twitter (X) Video Downloader', desc: 'Fetches high-quality video links from tweets.', category: 'Downloader', platform: 'twitter', icon: 'Twitter' },
  { slug: 'mediafire-direct-link', name: 'MediaFire Direct Link', desc: 'Bypasses the ad-heavy landing page of MediaFire.', category: 'Downloader', platform: 'mediafire', icon: 'FileDown' },
  { slug: 'favicon-grabber', name: 'Favicon Grabber', desc: 'Downloads the high-res favicon from any website.', category: 'Developer', platform: 'favicon', icon: 'Image' }
];

const configPath = path.join(process.cwd(), 'src', 'tools-config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

tools.forEach(t => {
  if (!config.tools.find(x => x.slug === t.slug)) {
    config.tools.push({
      slug: t.slug,
      name: t.name,
      description: t.desc,
      category: t.category
    });
  }
});

fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

const template = (tool) => `import React, { useState } from 'react';
import { ${tool.icon}, Download, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export default function ${tool.slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')}() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/social-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, platform: '${tool.platform}' })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'We couldn\\'t reach this file. Please ensure the link is public.');
      }
      
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 mb-8 relative overflow-hidden">
        <div className="absolute top-4 right-4 flex items-center space-x-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-medium border border-emerald-100">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span>Engine Active</span>
        </div>
        
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <${tool.icon} className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">${tool.name}</h2>
            <p className="text-slate-500">${tool.desc}</p>
          </div>
        </div>

        <form onSubmit={handleDownload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Paste Link Here</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !url}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                Bypass & Fetch
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-start border border-red-100">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {result && (
          <div className="mt-8 p-6 bg-slate-50 border border-slate-200 rounded-xl">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-2" />
              Ready for Download
            </h3>
            
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {result.thumbnail && (
                <img src={result.thumbnail} alt="Preview" className="w-full md:w-48 rounded-lg object-cover border border-slate-200" referrerPolicy="no-referrer" />
              )}
              
              <div className="flex-1 w-full space-y-4">
                {result.title && (
                  <div>
                    <p className="text-sm text-slate-500 mb-1">File Name</p>
                    <p className="font-medium text-slate-900 line-clamp-2">{result.title}</p>
                  </div>
                )}
                
                {result.size && (
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Size</p>
                    <p className="font-medium text-slate-900">{result.size}</p>
                  </div>
                )}

                {result.type === 'asset_list' && result.images ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
                    {result.images.slice(0, 6).map((img: string, i: number) => (
                      <a key={i} href={img} target="_blank" rel="noreferrer" className="block aspect-square rounded-lg border border-slate-200 overflow-hidden hover:border-indigo-400 transition">
                        <img src={img} alt="Asset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </a>
                    ))}
                    {result.images.length > 6 && (
                      <div className="aspect-square rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500 text-sm font-medium">
                        +{result.images.length - 6} more
                      </div>
                    )}
                  </div>
                ) : (
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center w-full md:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download {result.type === 'video' ? 'Video' : result.type === 'image' ? 'Image' : 'File'}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-4">How to use</h3>
          <ol className="space-y-4 text-slate-600">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">1</span>
              <p>Copy the link you want to bypass or download from.</p>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">2</span>
              <p>Paste the link into the input field above.</p>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">3</span>
              <p>Click "Bypass & Fetch" and wait for the engine to process.</p>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">4</span>
              <p>Download your file directly without ads or waiting.</p>
            </li>
          </ol>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-slate-900">Is this tool free to use?</h4>
              <p className="text-slate-600 text-sm mt-1">Yes, our bypass engine is 100% free and requires no registration.</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">Are my downloads secure?</h4>
              <p className="text-slate-600 text-sm mt-1">Absolutely. We don't store any of your files or history on our servers. The connection is direct.</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900">Why did my link fail?</h4>
              <p className="text-slate-600 text-sm mt-1">The link might be private, expired, or the platform may have updated their security. Ensure the link is publicly accessible.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
`;

tools.forEach(t => {
  const filePath = path.join(process.cwd(), 'src', 'tools', t.slug + '.tsx');
  fs.writeFileSync(filePath, template(t));
});
console.log('Done creating tools');
