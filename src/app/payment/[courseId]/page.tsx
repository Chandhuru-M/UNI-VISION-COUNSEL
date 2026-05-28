"use client";

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@supabase/ssr';

export default function PaymentPage() {
  const params = useParams();
  const courseId = params?.courseId as string;
  
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const [utrNumber, setUtrNumber] = useState('');
  const [referralId, setReferralId] = useState('');
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState<File | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    async function fetchData() {
      // 1. Get current logged-in user
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (profile) setUserProfile(profile);
      }

      // 2. Get course details
      const { data: courseData } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
        
      if (courseData) {
        setCourse(courseData);
      }
      setLoading(false);
    }
    
    fetchData();
  }, [courseId, supabase]);

  const handleEnrollment = async () => {
    if (!userProfile) {
      setMessage({ text: 'Please sign in to enroll.', type: 'error' });
      return;
    }
    
    if (course.price !== 'Free' && !utrNumber.trim()) {
      setMessage({ text: 'Please enter your UTR / Transaction ID.', type: 'error' });
      return;
    }

    if (course.price !== 'Free' && !paymentScreenshotFile) {
      setMessage({ text: 'Please upload the payment screenshot.', type: 'error' });
      return;
    }

    setSubmitLoading(true);
    setMessage({ text: '', type: '' });

    try {
      let finalReferralId = null;
      if (referralId.trim() !== '') {
        const trimmedRef = referralId.trim();
        
        // Prevent using own code
        if (trimmedRef === userProfile.referral_id) {
          setMessage({ text: 'You cannot use your own referral ID.', type: 'error' });
          setSubmitLoading(false);
          return;
        }

        // Check if exists
        const { data: refData, error: refError } = await supabase
          .from('profiles')
          .select('referral_id')
          .eq('referral_id', trimmedRef)
          .single();

        if (refError || !refData) {
          setMessage({ text: 'Invalid Referral ID. Please check and try again.', type: 'error' });
          setSubmitLoading(false);
          return;
        }
        finalReferralId = trimmedRef;
      }

      // 2. Upload Screenshot if not Free
      let uploadedScreenshotUrl = null;
      if (course.price !== 'Free' && paymentScreenshotFile) {
        const fileExt = paymentScreenshotFile.name.split('.').pop();
        const fileName = `${userProfile.id}-${course.id}-${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('payments').upload(fileName, paymentScreenshotFile);
        
        if (uploadError) {
          throw new Error("Failed to upload screenshot: " + uploadError.message);
        }
        
        const { data: publicURLData } = supabase.storage.from('payments').getPublicUrl(fileName);
        uploadedScreenshotUrl = publicURLData.publicUrl;
      }

      // 3. Submit Enrollment
      const { error: enrollError } = await supabase.from('enrollments').insert([
        {
          student_id: userProfile.id,
          course_id: course.id,
          utr_number: course.price === 'Free' ? 'FREE' : utrNumber.trim(),
          payment_screenshot: uploadedScreenshotUrl,
          referral_id_used: finalReferralId,
          status: course.price === 'Free' ? 'verified' : 'pending' // Auto-verify if free
        }
      ]);

      if (enrollError) {
        throw enrollError;
      }

      setMessage({ 
        text: course.price === 'Free' 
          ? 'Successfully Enrolled! You can access the course materials now.' 
          : 'Payment details submitted! Admin will verify and activate your course shortly.', 
        type: 'success' 
      });
      setUtrNumber('');
      setReferralId('');
      
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to submit enrollment.', type: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen pt-32 px-6 flex items-center justify-center bg-gray-50">
        <p className="text-xl font-bold animate-pulse text-gray-500">Loading course details...</p>
      </main>
    );
  }

  if (!course) {
    return (
      <main className="min-h-screen pt-32 px-6 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Course Not Found</h1>
          <Link href="/courses" className="text-blue-600 font-semibold hover:underline">&larr; Return to Catalog</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-5xl mx-auto bg-gray-50">
      
      <div className="mb-6">
        <Link href="/courses" className="text-blue-600 font-semibold hover:underline">&larr; Back to Courses</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Course Summary */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 h-fit">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
            {course.category}
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-4 mb-4">{course.title}</h1>
          <p className="text-gray-600 mb-6">{course.description}</p>
          
          <div className="space-y-4 border-t pt-4">
            <div className="flex justify-between">
              <span className="text-gray-500 font-medium">Duration:</span>
              <span className="font-bold text-gray-900">{course.duration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 font-medium">Price:</span>
              <span className="font-bold text-2xl text-blue-600">{course.price}</span>
            </div>
          </div>
        </div>

        {/* Payment & Referral Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Enrollment</h2>
          <p className="text-gray-500 text-sm text-center mb-6">
            {course.price === "Free" 
              ? "This course is currently free!" 
              : "Scan the QR code below using any UPI App (GPay, PhonePe, Paytm, etc.) to pay securely."}
          </p>
          
          {course.price !== "Free" && course.qr_code_url && (
            <div className="bg-gray-100 p-4 rounded-xl border border-gray-200 shadow-inner mb-6">
              <img 
                src={course.qr_code_url} 
                alt="Payment QR Code" 
                className="w-48 h-48 mix-blend-multiply object-contain" 
              />
              <p className="text-center text-xs font-bold mt-2 text-gray-500 uppercase">{course.upi_id}</p>
            </div>
          )}

          <div className="w-full space-y-5">
            {course.price !== "Free" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Enter UTR / Transaction ID <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50" 
                    placeholder="Ex: 123456789012" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Upload Payment Screenshot <span className="text-red-500">*</span></label>
                  <input 
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files && setPaymentScreenshotFile(e.target.files[0])}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none bg-gray-50 text-sm" 
                  />
                </div>
              </div>
            )}

            {/* Learn & Earn Referral Input */}
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
              <label className="block text-sm font-bold text-purple-900 mb-1">Have a Friend's Referral ID? (Optional)</label>
              <p className="text-xs text-purple-700 mb-3">Help your friend earn 25% of this course fee into their Learn & Earn wallet!</p>
              <input 
                type="text" 
                value={referralId}
                onChange={(e) => setReferralId(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-600 outline-none bg-white font-mono placeholder-gray-400 text-purple-900 uppercase" 
                placeholder="Ex: STU10293" 
              />
            </div>

            {message.text && (
              <div className={`p-3 rounded-xl text-sm font-semibold ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                {message.text}
              </div>
            )}

            <button 
              onClick={handleEnrollment}
              disabled={submitLoading}
              className={`w-full text-white font-bold py-3 px-4 rounded-xl transition duration-200 shadow-md ${submitLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {submitLoading ? 'Processing...' : (course.price === 'Free' ? 'Enroll Now for Free' : 'Verify & Enroll')}
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}