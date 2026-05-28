export default function Home() {
  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
          Navigate Your Future with <span className="text-blue-600">Univision Counsel</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
          The ultimate career guidance platform designed to help you discover, learn, and achieve your professional goals. We empower you with the right knowledge and courses to fast-track your success. Connect with students and mentors from top-tier institutions across India.
        </p>
        <div className="flex justify-center space-x-4">
          <a href="#courses" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg">
            Explore Courses
          </a>
          <a href="/about" className="bg-white text-blue-600 border border-blue-600 px-8 py-3 rounded-xl font-bold text-lg hover:bg-gray-50 transition shadow-sm">
            Learn More
          </a>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Vision Square */}
          <div className="bg-blue-50 border border-blue-100 p-10 rounded-2xl shadow-sm hover:shadow-md transition">
            <h2 className="text-3xl font-bold text-blue-600 mb-4 flex items-center">
              <span className="mr-3">🚀</span> Our Vision
            </h2>
            <p className="text-gray-700 text-lg leading-relaxed">
              To create an inclusive and accessible learning ecosystem where every student, regardless of financial background, has the opportunity to gain quality education, career guidance, and the skills needed to achieve their dreams and excel in the modern world.
            </p>
          </div>

          {/* Mission Square */}
          <div className="bg-indigo-50 border border-indigo-100 p-10 rounded-2xl shadow-sm hover:shadow-md transition">
            <h2 className="text-3xl font-bold text-indigo-600 mb-4 flex items-center">
              <span className="mr-3">🎯</span> Our Mission
            </h2>
            <ul className="text-gray-700 text-base leading-relaxed list-disc list-outside ml-4 space-y-2">
              <li>To provide quality education and mentorship at an affordable cost or free of charge for students across diverse fields of study.</li>
              <li>To simplify the learning journey by curating reliable and high-quality study resources from across the internet.</li>
              <li>To build a student-driven community where collective experiences and peer learning help students grow academically and professionally.</li>
              <li>To guide students with clear roadmaps, career-oriented sessions, and practical insights that increase their chances of success.</li>
              <li>To empower learners through concept-based subsidiary courses taught by skilled students, making education easier to understand and more effective.</li>
              <li>To bridge the gap between learning and career opportunities by helping students develop industry-relevant knowledge and confidence.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Distinction & Learn and Earn Section */}
      <section className="py-16 max-w-5xl mx-auto">
        <h2 className="text-4xl font-bold text-gray-900 mb-6 text-center">What Makes Us Different?</h2>
        <div className="bg-white border border-gray-100 p-10 rounded-2xl shadow-sm text-lg text-gray-700 leading-relaxed mb-12">
          <p className="mb-4">
            Unlike many organizations that primarily focus on profit, Univision Counsel is driven by the mission of making quality education accessible to every student at a minimal cost or completely free of charge. The organization believes that financial limitations should never become a barrier to learning and career growth.
          </p>
          <p>
            To support this vision, Univision Counsel has introduced an exclusive initiative called the <span className="font-bold text-blue-600">"Learn and Earn Scheme"</span>, designed to help students not only learn but also earn while being part of the platform.
          </p>
        </div>

        <h3 className="text-3xl font-bold text-gray-900 mb-6 text-center">How the Learn and Earn Scheme Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center shadow-sm">
            <div className="text-4xl mb-4">💳</div>
            <h4 className="font-bold text-xl mb-2">1. Unique ID & Wallet</h4>
            <p className="text-gray-700 text-sm">Every registered user receives a unique Referral ID and a personal wallet within the platform.</p>
          </div>
          <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center shadow-sm">
            <div className="text-4xl mb-4">💸</div>
            <h4 className="font-bold text-xl mb-2">2. Earn 25%</h4>
            <p className="text-gray-700 text-sm">When another student enrolls using your Referral ID, 25% of the course fee is credited to your wallet.</p>
          </div>
          <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center shadow-sm">
            <div className="text-4xl mb-4">♾️</div>
            <h4 className="font-bold text-xl mb-2">3. Unlimited Earnings</h4>
            <p className="text-gray-700 text-sm">No limit on referrals. Students can continue referring courses and potentially earn more than they spent.</p>
          </div>
          <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center shadow-sm">
            <div className="text-4xl mb-4">🏧</div>
            <h4 className="font-bold text-xl mb-2">4. Easy Redemption</h4>
            <p className="text-gray-700 text-sm">Submit a redeem request at any time. After verification, funds are credited within a few business days.</p>
          </div>
        </div>
      </section>

      {/* Fields of Work Section */}
      <section className="py-16 max-w-5xl mx-auto text-center">
        <h2 className="text-4xl font-bold text-gray-900 mb-6">Fields in Which We Work</h2>
        <div className="bg-white border border-gray-100 p-10 rounded-2xl shadow-sm text-lg text-gray-700 leading-relaxed text-left">
          <p className="mb-4">
            Univision Counsel welcomes students and contributors from all fields of study whose vision aligns with the organization's mission. The platform actively supports a wide range of academic and professional fields, including:
          </p>
          <div className="flex flex-wrap gap-3 mb-6 font-medium text-blue-800">
            <span className="bg-blue-100 px-4 py-2 rounded-full">Engineering</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">Medical Sciences</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">Law</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">Commerce</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">Arts</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">Management</span>
            <span className="bg-blue-100 px-4 py-2 rounded-full">And many more...</span>
          </div>
          <p className="mb-4">
            We believe every field holds valuable knowledge. Students, mentors, and professionals willing to contribute meaningful learning content, career guidance, roadmaps, or mentorship are encouraged to join the Univision Counsel community.
          </p>
          <p>
            If you have expertise in a particular domain and want to contribute a course, mentorship session, or roadmap based on your journey, reach out to us. Once reviewed, our team will connect with you to discuss collaboration details.
          </p>
        </div>
      </section>
    </main>
  );
}
