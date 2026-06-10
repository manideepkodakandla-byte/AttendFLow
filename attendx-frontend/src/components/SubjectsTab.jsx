import { useState, useEffect } from 'react';
import { Plus, Clock, AlertTriangle, UserCheck, Trash2, Ban } from 'lucide-react';

export default function SubjectsTab({ myCourses, setMyCourses }) {
  // --- DATABASE STATE ---
  const [masterCollegeCourses, setMasterCollegeCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  // --- UI MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  
  // --- VALIDATION STATES ---
  const [conflictWarning, setConflictWarning] = useState(null);
  const [crApprovalNeeded, setCrApprovalNeeded] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false); 

  // --- CUSTOM COURSE STATE ---
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customCourse, setCustomCourse] = useState({ name: "", code: "", slot: "A", faculty: "" });

  // 1. FETCH COURSES FROM POSTGRESQL ON LOAD
  useEffect(() => {
    // Grab the ID card!
    const token = localStorage.getItem("attendx_token");

    fetch('http://localhost:8080/api/enrollment/courses', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}` // <-- SHOW ID TO BOUNCER
      }
    })
      .then(res => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then(data => {
        const formattedCourses = data.map(c => ({
          id: c.id,
          name: c.courseName,
          code: c.courseCode,
          slot: c.slotLetter,
          faculty: c.facultyName || "TBA"
        }));
        setMasterCollegeCourses(formattedCourses);
        setIsLoadingCourses(false);
      })
      .catch(err => {
        console.error("Failed to fetch courses:", err);
        setIsLoadingCourses(false);
      });
  }, []);

  // 2. THE MASTER VALIDATION ENGINE
  useEffect(() => {
    setIsDuplicate(false);
    setCrApprovalNeeded(false);
    setConflictWarning(null);

    if (isCustomMode) {
      if (!customCourse.name && !customCourse.code) return; 

      const duplicate = myCourses.find(c => 
        (c.code && c.code.toUpperCase() === customCourse.code.toUpperCase()) || 
        (c.name && c.name.toLowerCase() === customCourse.name.toLowerCase())
      );
      if (duplicate) {
        setIsDuplicate(true);
        setConflictWarning(`Duplicate! You are already registered for "${duplicate.name}".`);
        return; 
      }

      if (customCourse.slot) {
        const clash = myCourses.find(c => c.slot.toUpperCase() === customCourse.slot.toUpperCase());
        if (clash) {
          setCrApprovalNeeded(true);
          setConflictWarning(`Slot Clash! You are already taking "${clash.name}" during Slot ${customCourse.slot.toUpperCase()}.`);
        }
      }

    } else {
      if (!selectedCourseId) return;

      const duplicate = myCourses.find(c => c.id === selectedCourseId);
      if (duplicate) {
        setIsDuplicate(true);
        setConflictWarning(`Duplicate! You are already registered for this exact course.`);
        return; 
      }

      const targetCourse = masterCollegeCourses.find(c => c.id === selectedCourseId);
      if (targetCourse) {
        const clash = myCourses.find(c => c.slot === targetCourse.slot);
        if (clash) {
          setCrApprovalNeeded(true);
          setConflictWarning(`Slot Clash! You are already taking "${clash.name}" during Slot ${targetCourse.slot}.`);
        }
      }
    }
  }, [selectedCourseId, customCourse, isCustomMode, myCourses, masterCollegeCourses]);

  // 3. HANDLE DROPDOWN SELECTION
  const handleCourseSelectionChange = (val) => {
    if (val === "custom") {
      setIsCustomMode(true);
      setSelectedCourseId("custom");
    } else {
      setIsCustomMode(false);
      setSelectedCourseId(val);
    }
  };

  // 4. CONFIRM ENROLLMENT (Sends data to DB)
  const handleConfirmEnrollment = async () => {
    let payload;

    if (isCustomMode) {
      payload = { courseName: customCourse.name, courseCode: customCourse.code.toUpperCase(), slotLetter: customCourse.slot.toUpperCase(), facultyName: customCourse.faculty };
    } else {
      const courseToAdd = masterCollegeCourses.find(c => c.id === selectedCourseId);
      payload = { id: courseToAdd.id, courseName: courseToAdd.name, courseCode: courseToAdd.code, slotLetter: courseToAdd.slot, facultyName: courseToAdd.faculty };
    }

    try {
      // Grab the ID card!
      const token = localStorage.getItem("attendx_token");

      const response = await fetch('http://localhost:8080/api/enrollment/enroll', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // <-- SHOW ID TO BOUNCER
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error("Backend blocked request");
      
      const savedCourse = await response.json();
      
      const newCourseObj = { id: savedCourse.id, name: savedCourse.courseName, code: savedCourse.courseCode, slot: savedCourse.slotLetter, faculty: savedCourse.facultyName, attended: 0, total: 0, status: crApprovalNeeded ? "pending" : "safe" };
      setMyCourses([...myCourses, newCourseObj]);
      closeModal();
    } catch (error) {
      console.error(error);
      alert("Failed to save to database!");
    }
  };

  // 5. REMOVE COURSE
  const handleRemoveCourse = async (courseId, courseName) => {
    const isConfirmed = window.confirm(`Are you sure you want to drop "${courseName}"?\n\nWARNING: All attendance history will be deleted.`);
    if (isConfirmed) {
      try {
        // Grab the ID card!
        const token = localStorage.getItem("attendx_token");

        const response = await fetch(`http://localhost:8080/api/enrollment/drop/${courseId}`, { 
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}` // <-- SHOW ID TO BOUNCER
          }
        });
        
        if (!response.ok) throw new Error("Backend blocked request");

        setMyCourses(prevCourses => prevCourses.filter(c => c.id !== courseId));
      } catch (error) {
        console.error(error);
        alert("Failed to delete from database!");
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCourseId("");
    setIsCustomMode(false);
    setConflictWarning(null);
    setCustomCourse({ name: "", code: "", slot: "A", faculty: "" });
  };

  const isFormValid = isCustomMode 
    ? (customCourse.name && customCourse.code && customCourse.slot) 
    : selectedCourseId;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Registered Subjects</h1>
          <p className="text-slate-500 font-medium mt-1">Manage your course loading configuration.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold shadow-md transition-all flex items-center gap-2">
          <Plus size={18} /> Register
        </button>
      </div>

      {/* COURSE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myCourses.length === 0 && (
          <div className="col-span-full p-8 text-center bg-white border border-slate-200 rounded-3xl">
            <p className="text-slate-500 font-bold">You haven't registered for any courses yet. Click "Register" to begin.</p>
          </div>
        )}

        {myCourses.map(sub => {
          const isPending = sub.status === "pending";
          return (
            <div key={sub.id} className={`p-6 rounded-2xl bg-white border shadow-sm group ${isPending ? 'border-dashed border-amber-400 bg-amber-50' : 'border-slate-200 hover:border-indigo-300'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="pr-4">
                  <h4 className="font-bold text-slate-900 text-lg leading-tight">{sub.name}</h4>
                  <p className="text-xs text-slate-500 font-bold mt-1">{sub.code} • Slot: <span className="text-indigo-600">{sub.slot}</span></p>
                </div>
                
                <button 
                  onClick={() => handleRemoveCourse(sub.id, sub.name)}
                  className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  title="Drop Course"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="flex justify-between items-end mt-4">
                <p className="text-sm font-medium text-slate-600">Faculty: {sub.faculty}</p>
                {isPending ? <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-black rounded-md flex items-center gap-1"><Clock size={12} /> Pending</span>
                           : <span className="px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-md">Active</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* REGISTRATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-6 z-50">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-lg">
            <header className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-slate-900">Course Selector</h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-rose-500 text-3xl font-black">×</button>
            </header>
            
            <div className="space-y-4">
              <label className="text-sm font-bold text-slate-700">Course Source</label>
              <select 
                value={selectedCourseId} 
                onChange={(e) => handleCourseSelectionChange(e.target.value)} 
                disabled={isLoadingCourses}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
              >
                <option value="">{isLoadingCourses ? "Loading from DB..." : "-- Select Compulsory Course --"}</option>
                {masterCollegeCourses.map(c => <option key={c.id} value={c.id}>{c.name} [Slot {c.slot}]</option>)}
                <option disabled>──────────</option>
                <option value="custom" className="font-bold text-indigo-600">✨ Add Custom Course Manually</option>
              </select>

              {isCustomMode && (
                <div className="p-4 border border-indigo-100 bg-indigo-50/30 rounded-xl space-y-4 animate-in slide-in-from-top-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Course Name</label>
                      <input type="text" placeholder="e.g. Intro to Psychology" value={customCourse.name} onChange={e => setCustomCourse({...customCourse, name: e.target.value})} className="w-full p-3 mt-1 border border-slate-200 rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Course Code</label>
                      <input type="text" placeholder="e.g. HS201" value={customCourse.code} onChange={e => setCustomCourse({...customCourse, code: e.target.value})} className="w-full p-3 mt-1 border border-slate-200 rounded-lg text-sm uppercase" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase">Slot Letter</label>
                      <input type="text" placeholder="e.g. A, B, L1" value={customCourse.slot} onChange={e => setCustomCourse({...customCourse, slot: e.target.value})} className="w-full p-3 mt-1 border border-slate-200 rounded-lg text-sm uppercase font-bold text-indigo-600" />
                    </div>
                  </div>
                </div>
              )}

              {/* DYNAMIC WARNING */}
              {conflictWarning && (
                <div className={`p-4 border rounded-xl ${isDuplicate ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  <div className="flex gap-2 font-bold text-sm">
                    {isDuplicate ? <Ban size={18} className="text-rose-600 shrink-0 mt-0.5"/> : <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5"/>}
                    {conflictWarning}
                  </div>
                </div>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <button 
              onClick={handleConfirmEnrollment} 
              disabled={!isFormValid || isDuplicate} 
              className={`w-full mt-6 py-3.5 font-bold rounded-xl text-white shadow-lg flex justify-center gap-2 transition-all ${
                (!isFormValid || isDuplicate) ? 'bg-slate-300 shadow-none cursor-not-allowed' : 
                crApprovalNeeded ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-100' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
              }`}
            >
              {isDuplicate ? <Ban size={18}/> : crApprovalNeeded ? <UserCheck size={18}/> : <Plus size={18}/>}
              {isDuplicate ? "Already Registered" : crApprovalNeeded ? "Request Override" : "Confirm Course"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}