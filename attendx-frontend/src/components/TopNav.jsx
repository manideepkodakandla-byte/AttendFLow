import { Bell, Search } from 'lucide-react';

export default function TopNav({ userName, userPicture, unreadCount }) {
  const today = new Date();
  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString('en-US', options);

  const firstName = userName ? userName.split(' ')[0] : "Student";
  const getInitials = (name) => name ? name[0].toUpperCase() : "S";

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
      
      {/* Search Bar */}
      <div className="relative w-96 hidden md:block">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text" 
          placeholder="Search courses, attendance..." 
          className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
        />
      </div>

      {/* Right Side Info */}
      <div className="flex items-center gap-6 ml-auto">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-slate-800">{formattedDate}</p>
          <p className="text-xs font-bold text-slate-400">Welcome, {firstName}</p>
        </div>

        <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
          <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
            <Bell size={20} />
            
            {/* DYNAMIC NOTIFICATION BADGE */}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-black h-5 w-5 rounded-full border-2 border-white flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>
          
          {userPicture ? (
            <img src={userPicture} alt="Profile" className="w-10 h-10 rounded-full border border-slate-200 object-cover shadow-sm" />
          ) : (
            <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold border border-indigo-200">
              {getInitials(userName)}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}