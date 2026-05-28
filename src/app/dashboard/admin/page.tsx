"use client";

import { useState, useEffect } from "react";
import { createBrowserClient } from '@supabase/ssr';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("courses");
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  
  // Form State
  const [selectedCourseId, setSelectedCourseId] = useState<string>("new");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [upiId, setUpiId] = useState("");
  
  // New features
  const [schedules, setSchedules] = useState<string[]>([]);
  const [newSchedule, setNewSchedule] = useState("");
  const [meetLink, setMeetLink] = useState("");
  const [mobileNumbers, setMobileNumbers] = useState(""); // comma separated
  const [qrFile, setQrFile] = useState<File | null>(null);

  // Lists for new components
  const [sessions, setSessions] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [courseStudents, setCourseStudents] = useState<any[]>([]);
  const [filterCourseId, setFilterCourseId] = useState<string>("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchCourses();
    fetchEnrollments();

    // Set up Real-time subscriptions for admin
    const channel = supabase
      .channel('admin-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enrollments' }, () => {
        fetchEnrollments();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, () => {
        fetchCourses();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const fetchCourses = async () => {
    const { data, error } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
    if (data) setCourses(data);
  };

  const fetchEnrollments = async () => {
    const { data, error } = await supabase
      .from("enrollments")
      .select(`
        id,
        course_id,
        utr_number,
        payment_screenshot,
        referral_id_used,
        status,
        created_at,
        courses ( id, title ),
        profiles ( full_name, mobile_number, email:id )
      `)
      .order("created_at", { ascending: false });
      
    if (data) setEnrollments(data);
  };

  const handleVerifyAndReward = async (enrollmentId: number) => {
    // 1. Update status to 'verified'
    const { error: updateError } = await supabase
      .from("enrollments")
      .update({ status: 'verified' })
      .eq("id", enrollmentId);
      
    if (updateError) {
      alert("Error updating status: " + updateError.message);
      return;
    }
    
    // 2. Call the verify_enrollment_and_reward RPC
    const { error: rpcError } = await supabase.rpc("verify_enrollment_and_reward", { p_enrollment_id: enrollmentId });
    
    if (rpcError) {
      alert("Reward process error: " + rpcError.message);
    } else {
      alert("Enrollment verified and referral rewards processed successfully!");
      fetchEnrollments();
    }
  };

  const handleRejectEnrollment = async (enrollmentId: number) => {
    const { error: updateError } = await supabase
      .from("enrollments")
      .update({ status: 'rejected' })
      .eq("id", enrollmentId);
      
    if (updateError) {
      alert("Error rejecting enrollment: " + updateError.message);
    } else {
      alert("Enrollment rejected.");
      fetchEnrollments();
    }
  };

  const handleCourseSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedCourseId(val);
    
    if (val === "new") {
      setTitle("");
      setDescription("");
      setPrice("");
      setQrCodeUrl("");
      setUpiId("");
      setSchedules([]);
      setMeetLink("");
      setMobileNumbers("");
      setQrFile(null);
    } else {
      const c = courses.find((course) => String(course.id) === val);
      if (c) {
        setTitle(c.title || "");
        setDescription(c.description || "");
        setPrice(c.price || "");
        setQrCodeUrl(c.qr_code_url || "");
        setUpiId(c.upi_id || "");
        setSchedules(c.schedules || []);
        setMeetLink(c.meet_link || "");
        setMobileNumbers((c.allowed_mobile_numbers || []).join(", "));
        setQrFile(null);
      }
    }
  };

  const handleAddSchedule = () => {
    if (newSchedule.trim() !== "") {
      setSchedules([...schedules, newSchedule.trim()]);
      setNewSchedule("");
    }
  };

  const handleRemoveSchedule = (index: number) => {
    setSchedules(schedules.filter((_, i) => i !== index));
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const numbersArray = mobileNumbers.split(",").map((num) => num.trim()).filter(n => n.length > 0);
    
    let uploadedQrUrl = qrCodeUrl;

    if (qrFile) {
      const fileExt = qrFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('courses').upload(fileName, qrFile);
      if (uploadError) {
        alert("QR Upload failed: " + uploadError.message);
        return;
      }
      const { data } = supabase.storage.from('courses').getPublicUrl(fileName);
      uploadedQrUrl = data.publicUrl;
    }

    const coursePayload = {
      title,
      description,
      price,
      qr_code_url: uploadedQrUrl,
      upi_id: upiId,
      schedules,
      meet_link: meetLink,
      allowed_mobile_numbers: numbersArray,
      category: "General", // Default value
      duration: schedules.length > 0 ? `${schedules.length} Sessions` : "Self-paced", // Dynamic basic
    };

    if (selectedCourseId === "new") {
      // Insert
      const { error } = await supabase.from("courses").insert([coursePayload]);
      if (error) {
        alert("Error creating course: " + error.message);
      } else {
        alert("Course created successfully!");
        fetchCourses();
        setSelectedCourseId("new"); // reset
        setTitle(""); setDescription(""); setPrice(""); setSchedules([]); setMeetLink(""); setMobileNumbers(""); setQrFile(null); setQrCodeUrl(""); setUpiId("");
      }
    } else {
      // Update
      const { error } = await supabase.from("courses").update(coursePayload).eq("id", selectedCourseId);
      if (error) {
        alert("Error updating course: " + error.message);
      } else {
        alert("Course updated successfully!");
        fetchCourses();
      }
    }
  };

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500">Manage platform users and course configurations.</p>
        </div>
        <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full font-bold text-sm">Role: Administrator</span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8">
        <button 
          onClick={() => setActiveTab("courses")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "courses" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Manage Courses
        </button>
        <button 
          onClick={() => setActiveTab("enrollments")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "enrollments" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Enrollment Approvals
        </button>
        <button 
          onClick={() => setActiveTab("sessions")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "sessions" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Live Sessions
        </button>
        <button 
          onClick={() => setActiveTab("announcements")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "announcements" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Announcements
        </button>
        <button 
          onClick={() => setActiveTab("students")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "students" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Student List
        </button>
      </div>

      {/* Manage Courses Section */}
      {activeTab === "courses" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Course & Session Management</h2>
          <p className="text-gray-500 mb-6 text-sm">Create courses, manage pricing, set schedules, and distribute Google Meet URLs securely.</p>
          <form className="space-y-6" onSubmit={handleSaveCourse}>
            
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6">
              <label className="block text-sm font-semibold text-blue-900 mb-2">Select Course to Edit or Create New</label>
              <select 
                value={selectedCourseId} 
                onChange={handleCourseSelection} 
                className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-white text-blue-900"
              >
                <option value="new">+ Create New Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Course Title</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="Ex: Full-Stack Web Dev" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Price</label>
                <input type="text" value={price} onChange={e => setPrice(e.target.value)} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="Ex: ₹2999 or 'Free'" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" rows={3} placeholder="Course description..."></textarea>
            </div>

            {/* Todo-App Style Schedules */}
            <div className="pt-4 border-t border-gray-100">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Schedules & Timings</label>
              <div className="flex space-x-2 mb-3">
                <input 
                  type="text" 
                  value={newSchedule}
                  onChange={e => setNewSchedule(e.target.value)}
                  onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); handleAddSchedule(); } }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" 
                  placeholder="Ex: Monday 6:00 PM - Frontend Setup" 
                />
                <button type="button" onClick={handleAddSchedule} className="bg-gray-800 text-white px-4 py-2 rounded-xl font-semibold hover:bg-gray-900 transition">
                  Add Timing
                </button>
              </div>
              
              {schedules.length > 0 ? (
                <ul className="space-y-2 mt-2">
                  {schedules.map((sched, index) => (
                    <li key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <span className="text-sm text-gray-700">{sched}</span>
                      <button type="button" onClick={() => handleRemoveSchedule(index)} className="text-red-500 text-xs font-bold hover:text-red-700">Remove</button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400 italic">No schedules added yet.</p>
              )}
            </div>

            {/* Session / Gmeet Access */}
            <div className="pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Google Meet Link</label>
                <input type="url" value={meetLink} onChange={e => setMeetLink(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="https://meet.google.com/xyz" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Allowed Mobile Numbers (Comma separated)</label>
                <textarea value={mobileNumbers} onChange={e => setMobileNumbers(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" rows={3} placeholder="9876543210, 9998887776"></textarea>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Payment QR Image Upload</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={e => {
                    if (e.target.files && e.target.files.length > 0) {
                      setQrFile(e.target.files[0]);
                      setQrCodeUrl(""); // clear URL if new file uploaded
                    }
                  }} 
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50 text-sm" 
                />
                {(qrCodeUrl || qrFile) && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 mb-1">Current/Preview QR:</p>
                    <img 
                      src={qrFile ? URL.createObjectURL(qrFile) : qrCodeUrl} 
                      alt="QR Preview" 
                      className="h-24 w-24 object-cover rounded-lg border border-gray-200" 
                    />
                    {qrCodeUrl && !qrFile && (
                      <button type="button" onClick={() => setQrCodeUrl("")} className="mt-1 text-xs text-red-500 hover:underline">
                        Remove QR Image
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Associated UPI ID</label>
                <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="admin@upi" />
              </div>
            </div>

            <button type="submit" className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md w-full">
              {selectedCourseId === "new" ? "Create New Course & Schedule" : "Save Course Updates"}
            </button>
          </form>
        </div>
      )}

      {/* Enrollments & Approvals Section */}
      {activeTab === "enrollments" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Enrollment Approvals</h2>
          <p className="text-gray-500 mb-6 text-sm">Verify student UTR records. Approving an enrollment here will automatically trigger a 25% reward to the referring student if a valid Referral ID was used.</p>
          
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Info</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Details</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {enrollments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500 text-sm">No enrollments found.</td>
                  </tr>
                ) : (
                  enrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-gray-50 transition">
                      <td className="py-3 px-4 text-sm text-gray-500">{new Date(enr.created_at).toLocaleDateString()}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-gray-900 text-sm">{enr.profiles?.full_name}</p>
                        <p className="text-xs text-gray-500">{enr.profiles?.mobile_number}</p>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-800">{enr.courses?.title}</td>
                      <td className="py-3 px-4">
                        <p className="text-xs text-gray-600"><span className="font-semibold">UTR:</span> {enr.utr_number || 'N/A'}</p>
                        {enr.payment_screenshot && (
                          <a href={enr.payment_screenshot} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 block">View Screenshot</a>
                        )}
                        {enr.referral_id_used && (
                          <p className="text-xs text-purple-600 font-semibold mt-1">Ref Used: {enr.referral_id_used}</p>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {enr.status === 'verified' ? (
                          <span className="bg-green-100 text-green-700 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">Verified</span>
                        ) : enr.status === 'rejected' ? (
                          <span className="bg-red-100 text-red-700 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">Rejected</span>
                        ) : (
                          <div className="flex space-x-2">
                            <span className="bg-yellow-100 text-yellow-700 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider self-center">Pending</span>
                            <button 
                              onClick={() => handleVerifyAndReward(enr.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1 rounded-lg transition"
                              title="Approve"
                            >
                              ✓
                            </button>
                            <button 
                              onClick={() => handleRejectEnrollment(enr.id)}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1 rounded-lg transition"
                              title="Reject"
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Live Sessions Section */}
      {activeTab === "sessions" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Live Sessions</h2>
          <p className="text-gray-500 mb-6 text-sm">Publish a Google Meet link to all students enrolled in a particular course.</p>
          
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const courseId = (form.elements.namedItem("courseId") as HTMLSelectElement).value;
            if (!courseId) { alert("Please select a course"); return; }
            
            const payload = {
              course_id: parseInt(courseId),
              session_title: (form.elements.namedItem("title") as HTMLInputElement).value,
              description: (form.elements.namedItem("description") as HTMLInputElement).value,
              meet_link: (form.elements.namedItem("meetLink") as HTMLInputElement).value,
              date_time: (form.elements.namedItem("dateTime") as HTMLInputElement).value,
            };
            
            const { error } = await supabase.from("course_sessions").insert([payload]);
            if (error) alert("Error publishing session: " + error.message);
            else { alert("Session published successfully!"); form.reset(); }
          }}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Select Course</label>
              <select name="courseId" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none">
                <option value="">-- Choose Course --</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Session Title</label>
              <input name="title" type="text" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" placeholder="Ex: React Native Interview Prep" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description (Optional)</label>
              <input name="description" type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" placeholder="Any message to go with the link..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Google Meet Link</label>
                <input name="meetLink" type="url" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" placeholder="https://meet.google.com/xyz" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Session Date & Time</label>
                <input name="dateTime" type="datetime-local" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
            </div>
            <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md">
              Publish Session
            </button>
          </form>
        </div>
      )}

      {/* Announcements Section */}
      {activeTab === "announcements" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Announcements</h2>
          <p className="text-gray-500 mb-6 text-sm">Send a broadcast message to all students enrolled in a specific course.</p>
          
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const courseId = (form.elements.namedItem("courseId") as HTMLSelectElement).value;
            if (!courseId) { alert("Please select a course"); return; }
            
            const payload = {
              course_id: parseInt(courseId),
              title: (form.elements.namedItem("title") as HTMLInputElement).value,
              message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
            };
            
            const { error } = await supabase.from("announcements").insert([payload]);
            if (error) alert("Error sending announcement: " + error.message);
            else { alert("Announcement sent to all students!"); form.reset(); }
          }}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Select Course</label>
              <select name="courseId" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none">
                <option value="">-- Choose Course --</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Message Title</label>
              <input name="title" type="text" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" placeholder="Ex: Today's Class Update" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Message Content</label>
              <textarea name="message" rows={4} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none" placeholder="Class starts at 7 PM today..."></textarea>
            </div>
            <button type="submit" className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md">
              Send to All Students
            </button>
          </form>
        </div>
      )}

      {/* Student List Section */}
      {activeTab === "students" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Enrolled Students</h2>
              <p className="text-gray-500 text-sm">View students course-wise.</p>
            </div>
            <select 
              value={filterCourseId}
              onChange={e => setFilterCourseId(e.target.value)}
              className="px-4 py-2 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none font-medium bg-blue-50 text-blue-900"
            >
              <option value="">All Courses</option>
              {courses.map(c => <option key={c.id} value={c.id.toString()}>{c.title}</option>)}
            </select>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Name</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {enrollments.filter(e => filterCourseId ? String(e.courses?.id || e.course_id) === filterCourseId : true).map((enr) => (
                  <tr key={enr.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{enr.profiles?.full_name}</td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-800">{enr.profiles?.email}</p>
                      <p className="text-xs text-gray-500">{enr.profiles?.mobile_number}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">{enr.courses?.title}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        enr.status === 'verified' ? 'bg-green-100 text-green-700' :
                        enr.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{enr.status}</span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(enr.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {enrollments.filter(e => filterCourseId ? String(e.courses?.id || e.course_id) === filterCourseId : true).length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500 text-sm">No students found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Mentor Section (Mocked) */}
      {activeTab === "mentors" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Onboard a New Mentor</h2>
          <p className="text-gray-500 mb-4 text-sm">Note: To programmatically create Auth users on behalf of others, a backend Admin Edge Function is required. This UI currently mocks this action.</p>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Mentor Added Successfully!"); }}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Mentor Name</label>
              <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="Ex: Dr. Ramesh Kumar" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
              <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="mentor@example.com" required />
            </div>
            <button type="submit" className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md">
              Create Mentor Profile
            </button>
          </form>
        </div>
      )}

    </main>
  );
}