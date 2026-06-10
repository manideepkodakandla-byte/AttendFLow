import { PieChart, TrendingUp, Flame, XCircle, Clock, CheckCircle, BookOpen } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock trend for the chart (Building a real historical trend requires a much heavier SQL query, so we keep the chart visual for now)
const monthlyTrend = [
  { month: 'Jan', attendance: 85 }, { month: 'Feb', attendance: 82 },
  { month: 'Mar', attendance: 78 }, { month: 'Apr', attendance: 88 },
  { month: 'May', attendance: 84 },
];

export default function OverviewTab({ myCourses }) {
  // 1. DYNAMIC MATH ENGINE
  let totalClasses = 0;
  let totalAttended = 0;
  let shortageRiskCount = 0;

  myCourses.forEach(sub => {
    totalClasses += sub.total;
    totalAttended += sub.attended;
    if (sub.total > 0 && (sub.attended / sub.total) < 0.75) {
      shortageRiskCount++;
    }
  });

  const overallPercentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100 * 10) / 10 : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Your Academic Overview</h2>
        <p className="text-slate-500 mt-1 font-medium">Keep track of your classes and stay above the 75% threshold.</p>
      </div>

      {/* DYNAMIC KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1">Overall Attendance</p>
            <h3 className={`text-4xl font-black ${overallPercentage >= 75 ? 'text-slate-900' : 'text-rose-600'}`}>
              {totalClasses === 0 ? "N/A" : `${overallPercentage}%`}
            </h3>
            <p className="text-sm font-medium text-slate-400 mt-2">
              {totalAttended} of {totalClasses} classes attended
            </p>
          </div>
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center"><PieChart size={28} className="text-indigo-600" /></div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-slate-500 mb-1">Active Subjects</p>
            <h3 className="text-4xl font-black text-slate-900">{myCourses.length}</h3>
            <p className="text-sm font-medium text-slate-400 mt-2">Registered this semester</p>
          </div>
          <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center"><BookOpen size={28} className="text-amber-500" /></div>
        </div>
        
        <div className={`p-6 rounded-3xl border shadow-sm flex items-center justify-between ${shortageRiskCount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'}`}>
          <div>
            <p className={`text-sm font-bold mb-1 ${shortageRiskCount > 0 ? 'text-rose-700' : 'text-slate-500'}`}>Shortage Risk</p>
            <h3 className={`text-4xl font-black ${shortageRiskCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{shortageRiskCount}</h3>
            <p className={`text-sm font-medium mt-2 ${shortageRiskCount > 0 ? 'text-rose-600' : 'text-emerald-500'}`}>
              {shortageRiskCount > 0 ? "Subjects below 75%" : "All subjects are safe!"}
            </p>
          </div>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${shortageRiskCount > 0 ? 'bg-rose-100' : 'bg-emerald-50'}`}>
            {shortageRiskCount > 0 ? <XCircle size={28} className="text-rose-600" /> : <CheckCircle size={28} className="text-emerald-500" />}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* REAL-TIME SUBJECT PROGRESS BARS */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2"><BookOpen size={20} className="text-indigo-500"/> Subject Breakdown</h3>
          
          {myCourses.length === 0 ? (
             <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 font-bold">No courses registered yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCourses.map(sub => {
                const pct = sub.total > 0 ? Math.round((sub.attended / sub.total) * 100) : 0;
                let color = "bg-emerald-500";
                let bgLight = "bg-emerald-50";
                let textCol = "text-emerald-700";
                
                if (sub.status === 'warning') { color = "bg-amber-400"; bgLight = "bg-amber-50"; textCol = "text-amber-700"; }
                if (sub.status === 'danger') { color = "bg-rose-500"; bgLight = "bg-rose-50"; textCol = "text-rose-700"; }

                return (
                  <div key={sub.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div className="pr-2">
                        <h4 className="font-bold text-slate-900 leading-tight truncate">{sub.name}</h4>
                        <p className="text-xs text-slate-500 font-bold mt-1">Slot {sub.slot} • {sub.code}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-md text-xs font-black ${bgLight} ${textCol}`}>
                        {sub.total === 0 ? "N/A" : `${pct}%`}
                      </span>
                    </div>
                    
                    <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                      <div className={`${color} h-2 rounded-full transition-all duration-1000`} style={{ width: `${sub.total === 0 ? 0 : pct}%` }}></div>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-slate-500">{sub.attended}/{sub.total} Classes</span>
                      {sub.status === 'danger' && <span className="text-rose-600">Action Needed</span>}
                      {sub.status === 'warning' && <span className="text-amber-600">Careful</span>}
                      {sub.status === 'safe' && <span className="text-emerald-600">On Track</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* STATIC CHART FOR VISUAL BALANCE */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2"><TrendingUp size={20} className="text-indigo-500"/> Semester Trend</h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis domain={[60, 100]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none'}} />
                <Area type="monotone" dataKey="attendance" stroke="#4f46e5" strokeWidth={3} fillOpacity={0.1} fill="#4f46e5" activeDot={{r: 6}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}