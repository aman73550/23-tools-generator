import React, { useState, useEffect } from 'react';
import { Loader2, Wand2, CheckCircle2, AlertCircle, Key, BarChart3, Settings, PlusCircle, Lock, User, LogOut, TrendingUp, Users, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const monthlyData = [
  { name: 'Jan', views: 4000, users: 2400 },
  { name: 'Feb', views: 5000, users: 3398 },
  { name: 'Mar', views: 8000, users: 5800 },
  { name: 'Apr', views: 7780, users: 4908 },
  { name: 'May', views: 9890, users: 6800 },
  { name: 'Jun', views: 11390, users: 8800 },
  { name: 'Jul', views: 14490, users: 10300 },
];

const popularTools = [
  { name: 'Background Remover', views: 12450, growth: '+12%' },
  { name: 'PDF Merge', views: 8230, growth: '+8%' },
  { name: 'Image Compressor', views: 6100, growth: '+15%' },
  { name: 'JSON Formatter', views: 4300, growth: '+5%' },
  { name: 'QR Code Generator', views: 3100, growth: '+2%' },
];

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'analytics' | 'generator' | 'settings'>('analytics');

  // Generator State
  const [prompt, setPrompt] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Text');
  const [apiKey, setApiKey] = useState(localStorage.getItem('custom_api_key') || 'AIzaSyBw5-N169UtXfJ3lMbAVFgC_PonltAN6X4');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'owsmboy7383@gmail.com' && password === 'Aman@73550') {
      setIsAuthenticated(true);
      localStorage.setItem('admin_auth', 'true');
      setLoginError('');
    } else {
      setLoginError('Invalid email or password');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('admin_auth');
    setEmail('');
    setPassword('');
  };

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setApiKey(val);
    if (val) {
      localStorage.setItem('custom_api_key', val);
    } else {
      localStorage.removeItem('custom_api_key');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !name) return;

    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/generate-tool', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, name, category, customApiKey: apiKey }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate tool');
      }

      setStatus({ type: 'success', message: `Tool "${data.tool.name}" created successfully!` });
      setPrompt('');
      setName('');
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Access</h1>
            <p className="text-slate-500 mt-2">Sign in to manage your tools factory</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm outline-none transition-all"
                  placeholder="admin@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4" />
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            Manage analytics, generate tools, and control settings.
          </p>
        </div>
        <button 
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors self-start md:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto hide-scrollbar border-b border-slate-200 mb-8">
        <nav className="flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('analytics')}
            className={cn(
              "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors",
              activeTab === 'analytics'
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={cn(
              "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors",
              activeTab === 'generator'
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            )}
          >
            <Wand2 className="w-4 h-4" />
            AI Agent (Tool Generator)
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={cn(
              "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors",
              activeTab === 'settings'
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            )}
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-8">
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center">
                    <Activity className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Total Views</p>
                    <h3 className="text-2xl font-bold text-slate-900">54,940</h3>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-emerald-600 font-medium">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +14.5% from last month
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Active Users</p>
                    <h3 className="text-2xl font-bold text-slate-900">32,406</h3>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-emerald-600 font-medium">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +8.2% from last month
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center">
                    <Wand2 className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Tools Generated</p>
                    <h3 className="text-2xl font-bold text-slate-900">24</h3>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-emerald-600 font-medium">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +3 this week
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Traffic Overview</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="views" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Popular Tools */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Most Popular Tools</h3>
                <div className="space-y-5">
                  {popularTools.map((tool, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{tool.name}</p>
                          <p className="text-xs text-slate-500">{tool.views.toLocaleString()} views</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                        {tool.growth}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'generator' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-slate-900">AI Agent Tool Generator</h2>
              <p className="text-slate-500 mt-1">Describe a tool, and the AI will build it instantly.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                    Tool Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., JSON Formatter"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-2">
                    Category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="Text">Text</option>
                    <option value="Image">Image</option>
                    <option value="PDF">PDF</option>
                    <option value="Security">Security</option>
                    <option value="Utility">Utility</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="apiKey" className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
                  <Key className="w-4 h-4 text-slate-500" />
                  Custom Gemini API Key (Optional)
                </label>
                <input
                  type="password"
                  id="apiKey"
                  value={apiKey}
                  onChange={handleApiKeyChange}
                  placeholder="Leave blank to use default platform key"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
                <p className="mt-1 text-xs text-slate-500">
                  If you hit rate limits, you can provide your own Gemini API key. It will be saved locally in your browser.
                </p>
              </div>

              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-2">
                  Tool Description / Prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what the tool should do in detail..."
                  rows={6}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                <div className="flex-1 w-full">
                  {status && (
                    <div className={cn(
                      "flex items-center gap-2 text-sm p-3 rounded-lg",
                      status.type === 'success' ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"
                    )}>
                      {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                      {status.message}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt || !name}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Generate Tool
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">Platform Settings</h2>
            
            <div className="space-y-6 max-w-2xl">
              <div className="flex items-center justify-between py-4 border-b border-slate-100">
                <div>
                  <h4 className="font-medium text-slate-900">Maintenance Mode</h4>
                  <p className="text-sm text-slate-500">Temporarily disable access to all tools.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between py-4 border-b border-slate-100">
                <div>
                  <h4 className="font-medium text-slate-900">Auto-Deploy New Tools</h4>
                  <p className="text-sm text-slate-500">Automatically add generated tools to the sitemap and homepage.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between py-4 border-b border-slate-100">
                <div>
                  <h4 className="font-medium text-slate-900">Global Ads Enable</h4>
                  <p className="text-sm text-slate-500">Show advertisements across all tool pages.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
