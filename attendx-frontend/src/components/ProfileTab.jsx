import { User, Mail, LogOut, Shield } from 'lucide-react';

export default function ProfileTab({ userProfile, onLogout }) {
  // Read the data passed from Google Login
  const name = userProfile?.name || "Student Name";
  const email = userProfile?.email || "No email provided";
  const pictureUrl = userProfile?.picture; 

  // Generate fallback initials (e.g. "Manideep Kodakandla" -> "MK")
  const getInitials = (nameStr) => {
    return nameStr.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="max-w-3xl animate-in fade-in duration-300">
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight">Your Profile</h1>
        <p className="text-slate-500 font-medium mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        
        {/* Dynamic Avatar & Basic Info */}
        <div className="flex items-center gap-6 mb-10">
          {pictureUrl ? (
            <img src={pictureUrl} alt="Profile" className="w-24 h-24 rounded-2xl shadow-md object-cover border border-slate-100" />
          ) : (
            <div className="w-24 h-24 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-md shadow-emerald-200">
              {getInitials(name)}
            </div>
          )}
          <div>
            <h2 className="text-2xl font-black text-slate-900">{name}</h2>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mt-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-100">
              <Shield size={14} /> Standard User
            </div>
          </div>
        </div>

        {/* Form Fields (Read-Only) */}
        <div className="space-y-6">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                value={name}
                readOnly
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none cursor-default"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="email" 
                value={email}
                readOnly
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-slate-400 mt-2 font-medium">Your email is linked to your Google Account and cannot be changed here.</p>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100">
          <button 
            onClick={onLogout}
            className="w-full py-4 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors border border-rose-100"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}