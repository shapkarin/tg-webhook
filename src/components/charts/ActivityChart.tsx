import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { name: 'Nov', messages: 1200 },
  { name: 'Dec', messages: 2100 },
  { name: 'Jan', messages: 800 },
  { name: 'Feb', messages: 1600 },
  { name: 'Mar', messages: 900 },
  { name: 'Apr', messages: 1700 },
  { name: 'May', messages: 3000 },
  { name: 'Jun', messages: 1300 },
];

export const ActivityChart = () => {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#8b949e"
            tick={{ fill: '#8b949e', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#8b949e"
            tick={{ fill: '#8b949e', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '8px' }}
            itemStyle={{ color: '#e6edf3' }}
          />
          <Line
            type="monotone"
            dataKey="messages"
            stroke="#58a6ff"
            strokeWidth={3}
            dot={{ r: 4, fill: '#161b22', stroke: '#58a6ff', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#58a6ff' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
