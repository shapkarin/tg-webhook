import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Satisfied', value: 97.78 },
  { name: 'Unsatisfied', value: 2.22 },
];
const COLORS = ['#1f6feb', '#30363d'];

export const SatisfactionGauge = () => {
  return (
    <div className="h-[200px] w-full relative flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={80}
            outerRadius={100}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute bottom-4 flex flex-col items-center">
        <span className="text-3xl font-bold text-primary">97.78%</span>
        <span className="text-xs text-muted">Based on Likes</span>
      </div>
    </div>
  );
};
