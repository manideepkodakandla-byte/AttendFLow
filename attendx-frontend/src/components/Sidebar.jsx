import { LayoutDashboard, BookOpen, Calendar as CalendarIcon, User } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, setActiveCalendarSubject }) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'subjects', icon: BookOpen, label: 'Subjects' },
    { id: 'timetable', icon: CalendarIcon, label: 'Timetable' },
    { id: 'profile', icon: User, label: 'Profile' }, // <-- NEW PROFILE BUTTON
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0">
      <div>
        <div className="h-20 flex items-center px-8 border-b border-slate-100">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3 shadow-md">
            <span className="text-white font-black text-xl">A</span>
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-800">AttendFlow</h1>
        </div>
        <nav className="p-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); if(setActiveCalendarSubject) setActiveCalendarSubject(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === item.id ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}