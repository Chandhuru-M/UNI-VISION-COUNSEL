"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';

export default function CoursesPage() {
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState<string>("Checking connection...");
  const supabase = createClient();

  useEffect(() => {
    // Quick test to see if Supabase client connects successfully
    const checkDbAndFetchCourses = async () => {
      try {
        const { data, error } = await supabase.from('courses').select('*');
        if (error) {
          console.error("Error fetching courses Details:", error.message, error.details, error.hint, error.code);
          setDbStatus("❌ Failed to fetch: " + (error.message || "Unknown Error"));
        } else if (data) {
          setDbStatus("✅ Supabase Connected Successfully!");
          setCourses(data);
        }
      } catch (err: any) {
        setDbStatus("❌ Connection failed: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    checkDbAndFetchCourses();
  }, [supabase]);

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto bg-gray-50">
      
      {/* DB Connection Status (For Dev Purposes) */}
      <div className="mb-8 p-4 bg-white rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-700 max-w-sm mx-auto text-center">
        Database Status: {dbStatus}
      </div>

      <h1 className="text-4xl font-extrabold text-gray-900 mb-2 text-center tracking-tight">Available Courses</h1>
      <p className="text-gray-500 text-center mb-10">Select a course to view details and enroll.</p>

      {/* Courses Grid */}
      {loading ? (
        <p className="text-center text-gray-500">Loading courses...</p>
      ) : courses.length === 0 ? (
        <p className="text-center text-gray-500">No courses available at the moment.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {courses.map((course) => (
            <div 
              key={course.id} 
              onClick={() => setSelectedCourse(course)}
              className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:shadow-lg hover:border-blue-300 transition cursor-pointer flex flex-col items-center text-center group"
            >
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 group-hover:scale-110 transition">
                {course.title.charAt(0)}
              </div>
              <h3 className="font-bold text-gray-900 mb-2 leading-tight">{course.title}</h3>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{course.category}</span>
            </div>
          ))}
        </div>
      )}

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
            
            <button 
              onClick={() => setSelectedCourse(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            >
              &times;
            </button>

            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
              {selectedCourse.category}
            </span>
            
            <h2 className="text-3xl font-extrabold text-gray-900 mt-4 mb-2">{selectedCourse.title}</h2>
            
            <div className="flex gap-4 text-sm text-gray-500 mb-6 font-medium">
              <span className="flex items-center">🕒 {selectedCourse.duration}</span>
              <span className="flex items-center">🏷️ {selectedCourse.price}</span>
            </div>
            
            <p className="text-gray-700 mb-8 leading-relaxed">
              {selectedCourse.description}
            </p>

            <Link 
              href={`/payment/${selectedCourse.id}`}
              className="w-full block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200 shadow-md text-lg"
            >
              Enroll Course
            </Link>

          </div>
        </div>
      )}

    </main>
  );
}