import { useAppStore } from '../../store/useAppStore';
import { Badge } from '../ui/Badge';

const Header = () => {
  const activeBot = useAppStore(state => state.activeBot);
  const isDemo = useAppStore(state => state.isDemoMode);

  return (
    <header className="h-16 border-b border-border bg-surface2 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold">
          {activeBot ? `@${activeBot.username}` : 'Select a Bot'}
        </h1>
        {isDemo && <Badge variant="warning">Demo Mode</Badge>}
      </div>
      <div className="flex items-center">
        {/* Placeholder for user profile or global actions */}
      </div>
    </header>
  );
};

export default Header;
