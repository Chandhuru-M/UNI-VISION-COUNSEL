export default function SupportPage() {
  return (
    <main className="min-h-screen pt-32 px-6 pb-20 max-w-7xl mx-auto">
      <section className="py-10 max-w-3xl mx-auto text-center">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-10 tracking-tight">Support & Contact</h1>
        <div className="bg-white border border-gray-100 p-10 rounded-2xl shadow-sm text-lg text-gray-700 leading-relaxed">
          <h2 className="text-3xl font-bold text-blue-600 mb-6 flex justify-center items-center">
            <span className="mr-3">👨‍💼</span> Ask the Admin
          </h2>
          <div className="space-y-4 inline-block text-left">
            <p className="flex items-center">
              <strong className="w-24 text-gray-900">Name:</strong> 
              <span>Mohamed Jaris</span>
            </p>
            <p className="flex items-center">
              <strong className="w-24 text-gray-900">Contact:</strong> 
              <a href="tel:+918438304400" className="text-blue-600 hover:underline">8438304400</a>
            </p>
            <p className="flex items-center">
              <strong className="w-24 text-gray-900">Mail Id:</strong> 
              <a href="mailto:jarismohamed41@gmail.com" className="text-blue-600 hover:underline">jarismohamed41@gmail.com</a>
            </p>
          </div>
          <p className="mt-8 text-sm text-gray-500">
            For any queries, collaborations, or support requests, please feel free to reach out to the admin directly.
          </p>
        </div>
      </section>
    </main>
  );
}