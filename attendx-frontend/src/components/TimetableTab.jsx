import { useState, useEffect } from 'react';
import { CalendarIcon, ArrowLeft, SaveIcon, BookOpen, ChevronLeft, ChevronRight, CheckCircle, XCircle, RotateCcw } from 'lucide-react';

const formatDateForDB = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const dayMap = { "Sunday": 0, "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6 };
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function TimetableTab({ myCourses, activeCalendarSubject, setActiveCalendarSubject }) {
  const [selectedDate, setSelectedDate] = useState(null);
  const [dailyNoteText, setDailyNoteText] = useState("");
  const [modalStatus, setModalStatus] = useState("NONE");
  const [isSaving, setIsSaving] = useState(false);
  
  const [validDays, setValidDays] = useState([]);
  const [attendanceData, setAttendanceData] = useState({}); 
  
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1)); 

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();

  // FETCH REAL DATA
  useEffect(() => {
    if (activeCalendarSubject && activeCalendarSubject.slot) {
      const token = localStorage.getItem("attendx_token");

      // Fetch valid days for the slot
      fetch(`http://localhost:8080/api/slots/${activeCalendarSubject.slot}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setValidDays(data.map(slot => dayMap[slot.dayOfWeek])))
        .catch(err => console.error("Error fetching slots", err));

      // Fetch attendance history
      fetch(`http://localhost:8080/api/attendance/${activeCalendarSubject.id}/${currentYear}/${currentMonth + 1}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          const formattedData = {};
          data.forEach(record => {
            formattedData[record.class_date] = {
              status: record.status,
              note: record.note_text || ""
            };
          });
          setAttendanceData(formattedData);
        })
        .catch(err => console.error("Error fetching attendance", err));
    }
  }, [activeCalendarSubject, currentYear, currentMonth]);

  const handleDayClick = (day) => {
    const dateObj = new Date(currentYear, currentMonth, day);
    const dbDateString = formatDateForDB(dateObj);
    
    const existingRecord = attendanceData[dbDateString] || { status: "NONE", note: "" };
    
    setSelectedDate(dateObj);
    setModalStatus(existingRecord.status);
    setDailyNoteText(existingRecord.note);
  };

  const handleSaveData = async () => {
    setIsSaving(true);
    const dbDateString = formatDateForDB(selectedDate);
    const token = localStorage.getItem("attendx_token");

    try {
        await fetch('http://localhost:8080/api/attendance/save', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                courseId: activeCalendarSubject.id,
                date: dbDateString, 
                status: modalStatus, 
                noteText: dailyNoteText 
            })
        });
        
        setAttendanceData(prev => ({
          ...prev, 
          [dbDateString]: { status: modalStatus, note: dailyNoteText }
        }));
        
        setSelectedDate(null); 
    } catch (error) { 
        alert("Error saving to database."); 
    } finally { 
        setIsSaving(false); 
    }
  };

  const isMinMonth = currentYear === 2026 && currentMonth === 4; 
  const isMaxMonth = currentYear === 2026 && currentMonth === 11; 

  const handlePrevMonth = () => { if (!isMinMonth) setViewDate(new Date(currentYear, currentMonth - 1, 1)); };
  const handleNextMonth = () => { if (!isMaxMonth) setViewDate(new Date(currentYear, currentMonth + 1, 1)); };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  let presentCount = 0;
  let totalMarkedClasses = 0;
  
  Object.values(attendanceData).forEach(record => {
    if (record.status === 'PRESENT') presentCount++;
    if (record.status === 'PRESENT' || record.status === 'ABSENT') totalMarkedClasses++;
  });
  
  const monthlyPercentage = totalMarkedClasses > 0 ? Math.round((presentCount / totalMarkedClasses) * 100) : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {!activeCalendarSubject ? (
        <div>
          <h1 className="text-3xl font-black mb-6">Select Subject Calendar</h1>
          {myCourses.length === 0 ? (
            <div className="p-8 text-center bg-white border border-slate-200 rounded-3xl">
              <p className="text-slate-500 font-bold">Go to the Subjects tab and register for a course first.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {myCourses.filter(c => c.status !== 'pending').map(sub => (
                <button key={sub.id} onClick={() => setActiveCalendarSubject(sub)} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-500 text-left transition-all group">
                  <h3 className="text-xl font-bold text-slate-800 mb-2 leading-tight">{sub.name}</h3>
                  <p className="text-sm font-bold text-indigo-600 mb-4">Slot {sub.slot}</p>
                  <div className="flex items-center text-slate-400 group-hover:text-indigo-500 text-sm font-bold gap-2">
                    <CalendarIcon size={16} /> View Schedule
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 max-w-4xl mx-auto">
          <button onClick={() => setActiveCalendarSubject(null)} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold mb-8 transition-colors">
              <ArrowLeft size={20} /> Back to Subjects
          </button>
          
          <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
              <div>
                <h2 className="text-3xl font-black text-slate-900 leading-tight">{activeCalendarSubject.name}</h2>
                <p className="text-lg text-slate-500 font-medium flex items-center gap-2 mt-1">
                  <BookOpen size={18}/> Slot {activeCalendarSubject.slot}
                </p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-right">
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Monthly Attendance</p>
                  <p className="text-xl font-black text-indigo-700">
                    {presentCount} / {totalMarkedClasses} <span className="text-sm opacity-75">({monthlyPercentage}%)</span>
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-2">
                  <button onClick={handlePrevMonth} disabled={isMinMonth} className={`p-2 rounded-lg transition-all ${isMinMonth ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white hover:shadow-sm text-slate-500 hover:text-indigo-600'}`}>
                    <ChevronLeft size={20} />
                  </button>
                  <span className="w-32 text-center font-bold text-slate-800">
                    {monthNames[currentMonth]} {currentYear}
                  </span>
                  <button onClick={handleNextMonth} disabled={isMaxMonth} className={`p-2 rounded-lg transition-all ${isMaxMonth ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white hover:shadow-sm text-slate-500 hover:text-indigo-600'}`}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
          </div>
          
          <div className="grid grid-cols-7 gap-4 mb-4 text-center font-black text-slate-400 text-sm">
              <div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div><div>SAT</div>
          </div>
          
          <div className="grid grid-cols-7 gap-4">
              {[...Array(firstDayOfMonth).keys()].map(i => (
                <div key={`empty-${i}`} className="col-span-1"></div>
              ))}
              
              {[...Array(daysInMonth).keys()].map(i => {
                  const day = i + 1;
                  const dateObj = new Date(currentYear, currentMonth, day); 
                  const dbDateString = formatDateForDB(dateObj);
                  const isClassDay = validDays.includes(dateObj.getDay());
                  
                  const dbRecord = attendanceData[dbDateString];
                  let status = dbRecord ? dbRecord.status : "NONE";

                  let bgClass = "bg-slate-50 text-slate-300 pointer-events-none"; 
                  
                  if (isClassDay) {
                    if (status === "PRESENT") bgClass = "bg-emerald-500 text-white shadow-md hover:scale-105 cursor-pointer";
                    else if (status === "ABSENT") bgClass = "bg-rose-500 text-white shadow-md hover:scale-105 cursor-pointer";
                    else bgClass = "bg-white text-indigo-600 border-2 border-indigo-200 hover:border-indigo-500 shadow-sm hover:scale-105 cursor-pointer"; 
                  }

                  return (
                      <button key={day} onClick={() => handleDayClick(day)} disabled={!isClassDay} className={`aspect-square rounded-xl flex items-center justify-center text-xl font-black transition-all ${bgClass}`}>
                          {day}
                      </button>
                  );
              })}
          </div>
        </div>
      )}

      {selectedDate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-lg">
                <header className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                        <CalendarIcon className="text-indigo-500"/> {monthNames[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                    </h3>
                    <button onClick={()=>setSelectedDate(null)} className="text-slate-400 hover:text-rose-500 text-3xl font-black">×</button>
                </header>
                
                <div className="mb-6">
                  <label className="text-sm font-bold text-slate-500 mb-2 block uppercase tracking-wider">Mark Attendance</label>
                  
                  {selectedDate > new Date() ? (
                    <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl text-center text-slate-500 font-bold flex flex-col items-center gap-2">
                      <CalendarIcon size={24} className="text-slate-400" />
                      Cannot mark attendance for future dates.
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <button onClick={() => setModalStatus('PRESENT')} className={`flex-1 py-3 flex items-center justify-center gap-2 rounded-xl font-black transition-all border-2 ${modalStatus === 'PRESENT' ? 'bg-emerald-500 border-emerald-500 text-white shadow-md' : 'bg-white border-slate-200 text-slate-400 hover:border-emerald-200'}`}>
                        <CheckCircle size={18} /> Present
                      </button>
                      <button onClick={() => setModalStatus('ABSENT')} className={`flex-1 py-3 flex items-center justify-center gap-2 rounded-xl font-black transition-all border-2 ${modalStatus === 'ABSENT' ? 'bg-rose-500 border-rose-500 text-white shadow-md' : 'bg-white border-slate-200 text-slate-400 hover:border-rose-200'}`}>
                        <XCircle size={18} /> Absent
                      </button>
                      
                      <button onClick={() => setModalStatus('NONE')} className={`flex-1 py-3 flex items-center justify-center gap-2 rounded-xl font-black transition-all border-2 ${modalStatus === 'NONE' ? 'bg-slate-100 border-slate-300 text-slate-600 shadow-inner' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}>
                        <RotateCcw size={18} /> Clear
                      </button>
                    </div>
                  )}
                </div>

                <label className="text-sm font-bold text-slate-500 mb-2 block uppercase tracking-wider">Class Notes</label>
                <textarea rows={4} value={dailyNoteText} onChange={(e)=>setDailyNoteText(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl mb-6 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Add specific notes, assignments, or faculty remarks for this class..." />
                
                <button onClick={handleSaveData} disabled={isSaving} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl flex justify-center gap-2 transition-colors shadow-lg shadow-indigo-100">
                    <SaveIcon size={20} /> {isSaving ? "Saving to Database..." : "Save Record"}
                </button>
            </div>
        </div>
      )}
    </div>
  );
}