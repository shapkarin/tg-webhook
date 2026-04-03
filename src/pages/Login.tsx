import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAppStore } from '../store/useAppStore';
import { fetchBotInfo, mockBotInfo } from '../lib/telegram';

const Login = () => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const { savedBots, setActiveBot, addSavedBot, setDemoMode, removeSavedBot } = useAppStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setLoading(true);
    setError('');
    try {
      const info = await fetchBotInfo(token);
      if (info) {
        setActiveBot(token, info);
        addSavedBot({
          token,
          username: info.username,
          firstName: info.first_name,
        });
        navigate('/dashboard');
      } else {
        setError('Invalid token or network error');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSavedBotLogin = async (savedToken: string) => {
    setLoading(true);
    try {
      const info = await fetchBotInfo(savedToken);
      if (info) {
        setActiveBot(savedToken, info);
        navigate('/dashboard');
      } else {
        setError('Failed to connect to saved bot');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    setDemoMode(true);
    setActiveBot('demo_token', mockBotInfo);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-surface2 border-border shadow-2xl">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-2xl text-text">Bot Manager</CardTitle>
          <CardDescription>Select a bot or add a new token</CardDescription>
        </CardHeader>
        <CardContent>
          {savedBots.length > 0 && (
            <div className="space-y-2 mb-6">
              {savedBots.map((bot) => (
                <div
                  key={bot.token}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface hover:border-primary hover:bg-surface2 cursor-pointer transition-colors"
                  onClick={() => handleSavedBotLogin(bot.token)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-focus flex items-center justify-center text-white font-bold">
                      {bot.firstName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-sm text-text">@{bot.username}</div>
                      <div className="text-xs text-muted font-mono">{bot.token.slice(0, 6)}...{bot.token.slice(-4)}</div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted hover:text-red"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSavedBot(bot.token);
                    }}
                  >
                    &times;
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface2 px-2 text-muted">Or add new token</span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Input
                type="password"
                placeholder="Bot token (123456:ABC-DEF...)"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                className="bg-background text-text border-border"
              />
            </div>
            {error && <p className="text-sm text-red">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Connecting...' : 'Add Bot'}
            </Button>
          </form>

          <div className="mt-4">
             <Button variant="outline" className="w-full" onClick={handleDemoMode}>
                Enter Demo Mode
             </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
