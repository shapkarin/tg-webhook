import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { ActivityChart } from '../components/charts/ActivityChart';
import { SatisfactionGauge } from '../components/charts/SatisfactionGauge';
import { Button } from '../components/ui/Button';

const Dashboard = () => {

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* User Info Cards mimicking the top section */}
        <Card className="bg-surface2 border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface border border-border" />
              <div>
                <CardTitle className="text-sm font-medium">Esther Howard</CardTitle>
                <CardDescription className="text-xs">Sale manager USA</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-green text-sm font-bold flex items-center gap-1">
                 ↗ $3490.00
              </div>
              <div className="text-xs text-muted">Last 6 month</div>
            </div>
          </CardHeader>
          <CardContent>
             <div className="w-full bg-background rounded-full h-1.5 mt-2">
                <div className="bg-primary h-1.5 rounded-full" style={{ width: '45%' }}></div>
             </div>
             <div className="text-xs text-muted mt-1">3 from 6 tasks completed</div>
          </CardContent>
        </Card>

        <Card className="bg-surface2 border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface border border-border" />
              <div>
                <CardTitle className="text-sm font-medium">Eleanor Pena</CardTitle>
                <CardDescription className="text-xs">Sale manager Europe</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-red text-sm font-bold flex items-center gap-1">
                 ↘ $590.00
              </div>
              <div className="text-xs text-muted">Last 6 month</div>
            </div>
          </CardHeader>
          <CardContent>
             <div className="w-full bg-background rounded-full h-1.5 mt-2">
                <div className="bg-primary h-1.5 rounded-full" style={{ width: '85%' }}></div>
             </div>
             <div className="text-xs text-muted mt-1">5 from 6 tasks completed</div>
          </CardContent>
        </Card>

        <Card className="bg-surface2 border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
             <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface border border-border" />
              <div>
                <CardTitle className="text-sm font-medium">Robert Fox</CardTitle>
                <CardDescription className="text-xs">Sale manager Asia</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-green text-sm font-bold flex items-center gap-1">
                 ↗ $2600.00
              </div>
              <div className="text-xs text-muted">Last 6 month</div>
            </div>
          </CardHeader>
          <CardContent>
             <div className="w-full bg-background rounded-full h-1.5 mt-2">
                <div className="bg-primary h-1.5 rounded-full" style={{ width: '20%' }}></div>
             </div>
             <div className="text-xs text-muted mt-1">1 from 5 tasks completed</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2 bg-surface2 border-border">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Your work summary</CardTitle>
            <CardDescription className="text-xs">Nov - July</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityChart />
          </CardContent>
        </Card>

        <div className="grid gap-4">
           <Card className="bg-surface2 border-border">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Satisfaction rate</CardTitle>
                <CardDescription className="text-xs">From all projects</CardDescription>
              </CardHeader>
              <CardContent>
                <SatisfactionGauge />
              </CardContent>
            </Card>

            <Card className="bg-surface2 border-border flex items-center justify-center py-6">
              <div className="text-center">
                 <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center mx-auto mb-3">🚀</div>
                 <h4 className="text-sm font-medium mb-1">No components created yet</h4>
                 <p className="text-xs text-muted mb-4">Simply create your first component.<br/>Just click on the button</p>
                 <Button className="rounded-full bg-primary-focus hover:bg-primary">
                    + Add component <span className="ml-2 bg-primary px-1.5 py-0.5 rounded text-[10px]">129</span>
                 </Button>
              </div>
            </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
