import { useDashboardSummary } from "@/hooks/use-dashboard";
import { Card } from "@/components/ui";
import { 
  Server, Shield, Clock, Cpu, 
  Power, Wifi, AlertCircle, MapPin 
} from "lucide-react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from "recharts";

export default function Dashboard() {
  const { data, isLoading } = useDashboardSummary();

  if (isLoading) return <div className="h-96 flex items-center justify-center text-primary"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div></div>;
  if (!data) return <div>No data available</div>;

  const statCards = [
    { label: "Total Assets", value: data.total_assets, icon: Server, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "ME Installed", value: data.me_installed_count, icon: Shield, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Tenable Installed", value: data.tenable_installed_count, icon: Shield, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Auto Patching", value: data.auto_patch_count, icon: Clock, color: "text-purple-400", bg: "bg-purple-400/10" },
    { label: "Manual Patching", value: data.manual_patch_count, icon: Clock, color: "text-orange-400", bg: "bg-orange-400/10" },
    { label: "Alive Servers", value: data.alive_servers, icon: Wifi, color: "text-green-400", bg: "bg-green-400/10" },
    { label: "Powered Off", value: data.powered_off_servers, icon: Power, color: "text-amber-400", bg: "bg-amber-400/10" },
    { label: "Not Alive", value: data.not_alive_servers, icon: AlertCircle, color: "text-red-400", bg: "bg-red-400/10" },
  ];

  const typeData = [
    { name: 'Virtual', value: data.vm_count },
    { name: 'Physical', value: data.physical_server_count },
  ];
  const patchData = [
    { name: 'Auto', value: data.auto_patch_count },
    { name: 'Manual', value: data.manual_patch_count },
  ];
  const statusData = [
    { name: 'Alive', value: data.alive_servers },
    { name: 'Powered Off', value: data.powered_off_servers },
    { name: 'Not Alive', value: data.not_alive_servers },
  ];

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-3 rounded-xl shadow-xl">
          <p className="text-white font-medium">{`${payload[0].name} : ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="p-5 flex items-center gap-4 hover:-translate-y-1 transition-transform duration-200">
            <div className={`p-3 rounded-xl ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white font-display mt-1">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6 font-display flex items-center gap-2"><Cpu size={18} className="text-primary"/> VM vs Physical</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {typeData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6 font-display flex items-center gap-2"><MapPin size={18} className="text-primary"/> Location Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.location_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="location" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip cursor={{fill: '#ffffff05'}} content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6 font-display flex items-center gap-2"><Clock size={18} className="text-primary"/> Patching Methods</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={patchData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {patchData.map((_, index) => <Cell key={`cell-${index}`} fill={['#8b5cf6', '#f59e0b'][index]} />)}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6 font-display flex items-center gap-2"><Wifi size={18} className="text-primary"/> Server Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" horizontal={false} />
                <XAxis type="number" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip cursor={{fill: '#ffffff05'}} content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Alive' ? '#10b981' : entry.name === 'Powered Off' ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
