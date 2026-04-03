import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAppStore } from '../store/useAppStore';
import { getWebhookInfo, mockWebhookInfo, tgApi, deleteWebhook } from '../lib/telegram';
import type { WebhookInfo } from '../lib/telegram';
import type { Preset } from '../store/useAppStore';

const ALL_UPDATES = [
  'message', 'edited_message', 'channel_post', 'edited_channel_post',
  'callback_query', 'inline_query', 'chosen_inline_result',
  'my_chat_member', 'chat_member', 'chat_join_request'
];

const WebhookManager = () => {
  const { activeToken, activeBot, isDemoMode, presets, savePreset, deletePreset, addLog } = useAppStore();
  const [webhookInfo, setWebhookInfo] = useState<WebhookInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [url, setUrl] = useState('');
  const [maxConnections, setMaxConnections] = useState('');
  const [secretToken, setSecretToken] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [allowedUpdates, setAllowedUpdates] = useState<string[]>([]);
  const [dropPending, setDropPending] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      if (isDemoMode) {
        setWebhookInfo(mockWebhookInfo);
        setUrl(mockWebhookInfo.url);
        setAllowedUpdates(mockWebhookInfo.allowed_updates || []);
        setMaxConnections(mockWebhookInfo.max_connections?.toString() || '40');
        setLoading(false);
        return;
      }

      if (activeToken) {
        const info = await getWebhookInfo(activeToken);
        if (info) {
          setWebhookInfo(info);
          setUrl(info.url || '');
          setIpAddress(info.ip_address || '');
          setMaxConnections(info.max_connections?.toString() || '');
          setAllowedUpdates(info.allowed_updates || ['message', 'edited_channel_post', 'callback_query']);
        }
        setLoading(false);
      }
    };
    fetchInfo();
  }, [activeToken, isDemoMode]);

  const handleUpdateToggle = (update: string) => {
    setAllowedUpdates(prev =>
      prev.includes(update)
        ? prev.filter(u => u !== update)
        : [...prev, update]
    );
  };

  const logChange = (action: string, oldState: any, newState: any) => {
    if (!activeBot?.username) return;
    addLog(activeBot.username, {
      type: 'change',
      time: new Date().toLocaleTimeString('en-GB'),
      msg: `${action}`,
      html: `<strong>${action}</strong><br/><span class="text-xs text-muted">Old:</span> <pre class="text-xs bg-surface2 p-1 rounded">${JSON.stringify(oldState, null, 2)}</pre><span class="text-xs text-muted">New:</span> <pre class="text-xs bg-surface2 p-1 rounded">${JSON.stringify(newState, null, 2)}</pre>`,
      ts: Date.now()
    });
  };

  const logError = (action: string, err: any) => {
    if (!activeBot?.username) return;
    addLog(activeBot.username, {
      type: 'error',
      time: new Date().toLocaleTimeString('en-GB'),
      msg: `${action}: ${err.message || 'Unknown error'}`,
      ts: Date.now()
    });
  }

  const handleApply = async () => {
    if (isDemoMode) {
      alert("In Demo Mode, changes are not saved to Telegram.");
      return;
    }

    if (!activeToken || !url) return;

    try {
        const params: any = { url };
        if (maxConnections) params.max_connections = maxConnections;
        if (allowedUpdates.length) params.allowed_updates = JSON.stringify(allowedUpdates);
        if (secretToken) params.secret_token = secretToken;
        if (ipAddress) params.ip_address = ipAddress;
        if (dropPending) params.drop_pending_updates = 'true';

        const oldState = { ...webhookInfo };
        await tgApi(activeToken, 'setWebhook', params);

        // Refresh info
        const info = await getWebhookInfo(activeToken);
        if (info) setWebhookInfo(info);

        logChange('setWebhook', oldState, info);
    } catch (e: any) {
        logError('setWebhook', e);
        console.error("Failed to apply webhook", e);
    }
  };

  const handleRemove = async () => {
     if (isDemoMode) return;
     if (!activeToken) return;
     if (!confirm("Remove webhook for this bot?")) return;

     try {
       const oldState = { ...webhookInfo };
       await deleteWebhook(activeToken, dropPending);
       const info = await getWebhookInfo(activeToken);
       if (info) setWebhookInfo(info);

       setUrl('');

       logChange('deleteWebhook', oldState, info);
     } catch (e: any) {
       logError('deleteWebhook', e);
     }
  };

  const handleSavePreset = () => {
    if (!activeBot?.username) return;
    const name = prompt("Enter preset name:");
    if (!name) return;

    const preset: Preset = {
      name,
      url,
      max_connections: maxConnections ? parseInt(maxConnections) : undefined,
      secret_token: secretToken,
      ip_address: ipAddress,
      allowed_updates: allowedUpdates,
      drop_pending: dropPending
    };

    savePreset(activeBot.username, preset);
  };

  const loadPreset = (preset: Preset) => {
    setUrl(preset.url);
    setMaxConnections(preset.max_connections?.toString() || '');
    setSecretToken(preset.secret_token || '');
    setIpAddress(preset.ip_address || '');
    setAllowedUpdates(preset.allowed_updates || []);
    setDropPending(preset.drop_pending || false);
  };

  if (loading) return <div className="p-4 text-muted">Loading webhook settings...</div>;

  const currentPresets = activeBot?.username ? (presets[activeBot.username] || []) : [];

  return (
    <div className="space-y-6">
      {webhookInfo?.url && (
        <Card className="bg-surface2 border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <CardTitle className="text-lg">Current Webhook</CardTitle>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1">URL</span>
                <span className="text-sm break-all">{webhookInfo.url}</span>
              </div>
              <div>
                <span className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1">Pending Updates</span>
                <span className="text-sm">{webhookInfo.pending_update_count}</span>
              </div>
            </div>

            <div className="mt-4">
              <Button variant="destructive" onClick={handleRemove}>Remove Webhook</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-surface2 border-border">
        <CardHeader>
          <CardTitle className="text-lg">Webhook Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">

          {currentPresets.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">Saved Presets</label>
              <div className="flex flex-wrap gap-2">
                {currentPresets.map(preset => (
                  <Badge
                     key={preset.name}
                     className="cursor-pointer hover:bg-primary-focus flex items-center gap-1"
                     onClick={() => loadPreset(preset)}
                  >
                    {preset.name}
                    <span
                       className="text-muted hover:text-white ml-1 px-1"
                       onClick={(e) => { e.stopPropagation(); deletePreset(activeBot!.username, preset.name); }}
                    >×</span>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Webhook URL</label>
            <Input
              type="url"
              placeholder="https://example.com/tg/"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Max Connections (1-100)</label>
              <Input
                type="number"
                min="1" max="100"
                placeholder="40"
                value={maxConnections}
                onChange={(e) => setMaxConnections(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Secret Token</label>
              <Input
                type="text"
                placeholder="Optional"
                value={secretToken}
                onChange={(e) => setSecretToken(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Allowed Updates</label>
            <div className="flex flex-wrap gap-2">
              {ALL_UPDATES.map(update => (
                <label key={update} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
                  <input
                    type="checkbox"
                    className="rounded border-border bg-background"
                    checked={allowedUpdates.includes(update)}
                    onChange={() => handleUpdateToggle(update)}
                  />
                  {update}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary mt-2">
              <input
                type="checkbox"
                className="rounded border-border bg-background"
                checked={dropPending}
                onChange={(e) => setDropPending(e.target.checked)}
              />
              Drop pending updates
            </label>
          </div>

          <div className="pt-4 flex gap-3">
             <Button className="bg-green hover:bg-green-bright text-white" onClick={handleApply}>
                Apply
             </Button>
             <Button variant="secondary" onClick={handleSavePreset} disabled={!activeBot?.username}>
                Save as Preset
             </Button>
          </div>
        </CardContent>
      </Card>

      {/* Shared Log panel */}
      {activeBot?.username && (
         <Card className="bg-surface2 border-border mt-6">
           <CardHeader>
             <div className="flex justify-between items-center w-full">
               <CardTitle className="text-lg">Event Log</CardTitle>
               <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().clearLogs(activeBot!.username)}>
                 Clear
               </Button>
             </div>
           </CardHeader>
           <CardContent>
             <div className="max-h-60 overflow-y-auto font-mono text-xs space-y-2">
               {(useAppStore.getState().logs[activeBot.username] || []).map((log, i) => (
                 <div key={i} className={`flex gap-3 pb-2 border-b border-border/50 ${log.type === 'error' ? 'text-danger' : log.type === 'success' ? 'text-green' : 'text-text'}`}>
                   <span className="text-muted shrink-0">{log.time}</span>
                   <div className="flex-1 overflow-hidden break-words">
                     {log.html ? (
                       <div dangerouslySetInnerHTML={{ __html: log.html }} />
                     ) : (
                       <span>{log.msg}</span>
                     )}
                   </div>
                 </div>
               ))}
               {(useAppStore.getState().logs[activeBot.username] || []).length === 0 && (
                 <div className="text-muted italic">No logs yet.</div>
               )}
             </div>
           </CardContent>
         </Card>
      )}

    </div>
  );
};

export default WebhookManager;
