import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { LayoutDashboard, MessageSquare, Settings } from 'lucide-react';

const Sidebar = () => {
  return (
    <div className="w-64 border-r border-border bg-surface2 h-screen flex flex-col hidden md:flex">
      <div className="p-4 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-primary-focus flex items-center justify-center">
          <span className="text-white font-bold text-sm">TG</span>
        </div>
        <span className="font-semibold text-lg tracking-tight">Bot Manager</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-2">
          <p className="px-4 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Main</p>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md",
                isActive ? "bg-primary-focus/10 text-primary" : "text-muted hover:bg-surface hover:text-text"
              )
            }
          >
            <LayoutDashboard className="mr-3 h-5 w-5" />
            Dashboard
          </NavLink>
          <NavLink
            to="/webhook"
            className={({ isActive }) =>
              cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md",
                isActive ? "bg-primary-focus/10 text-primary" : "text-muted hover:bg-surface hover:text-text"
              )
            }
          >
            <Settings className="mr-3 h-5 w-5" />
            Webhook
          </NavLink>
          <NavLink
            to="/messaging"
            className={({ isActive }) =>
              cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md",
                isActive ? "bg-primary-focus/10 text-primary" : "text-muted hover:bg-surface hover:text-text"
              )
            }
          >
            <MessageSquare className="mr-3 h-5 w-5" />
            Messaging
          </NavLink>
        </nav>
      </div>

      <div className="p-4 border-t border-border">
         <NavLink
            to="/"
            className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-surface transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-xs">
              M
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-medium">Switch Bot</span>
              <span className="text-xs text-muted">Go to login</span>
            </div>
          </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
