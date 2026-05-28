"use client";

import { useState } from "react";

export default function MentorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Mentor Dashboard</h1>
          <p className="text-gray-500">Welcome! Manage your courses, mentees, and sessions here.</p>
        </div>
        <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-bold text-sm">Role: Mentor</span>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-8">
        <button 
          onClick={() => setActiveTab("overview")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "overview" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Overview
        </button>
        <button 
          onClick={() => setActiveTab("manage-courses")}
          className={`px-6 py-3 rounded-lg font-semibold transition ${activeTab === "manage-courses" ? "bg-blue-600 text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
        >
          Edit Course Details & Timings
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-2">My Courses</h3>
            <p className="text-4xl font-black text-blue-600">2</p>
            <button onClick={() => setActiveTab("manage-courses")} className="text-blue-600 text-sm font-semibold hover:underline mt-4 inline-block">Manage Courses &rarr;</button>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-2">Total Students</h3>
            <p className="text-4xl font-black text-indigo-600">45</p>
            <a href="#" className="text-blue-600 text-sm font-semibold hover:underline mt-4 inline-block">View Students &rarr;</a>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-2">Upcoming Sessions</h3>
            <p className="text-4xl font-black text-green-600">3</p>
            <a href="#" className="text-blue-600 text-sm font-semibold hover:underline mt-4 inline-block">View Schedule &rarr;</a>
          </div>
        </div>
      )}

      {activeTab === "manage-courses" && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-3xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Your Course Content</h2>
          <p className="text-gray-500 mb-6 text-sm">Update the timings, duration, and curriculum details for the courses you are assigned to teach.</p>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Course Content Updated!"); }}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Select Course</label>
              <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" required>
                <option value="">-- Choose Your Course --</option>
                <option value="1">Full-Stack Web Development</option>
              </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Timings / Schedule</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="Ex: Mon & Wed, 6 PM - 8 PM" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Duration</label>
                <input type="text" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" placeholder="Ex: 12 Weeks" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Course Curriculum / Details</label>
              <textarea className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" rows={4} placeholder="Update what you will teach..." required></textarea>
            </div>

            <button type="submit" className="mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md w-full">
              Update Course Schedule & Info
            </button>
          </form>
        </div>
      )}
    </main>
  );
}