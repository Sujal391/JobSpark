"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function Home() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold text-yellow-400">QAENGINEER.IO</div>
        <div className="hidden md:flex space-x-6">
          <Link
            href="client/client-register"
            className="text-gray-300 hover:text-white bg-transparent border-none cursor-pointer"
            style={{ background: "none", border: "none", padding: 0 }}
          >
            Start hiring
          </Link>
          <button
            className="text-gray-300 hover:text-white bg-transparent border-none cursor-pointer"
            style={{ background: "none", border: "none", padding: 0 }}
            onClick={() => {
              if (typeof window !== 'undefined') {
                const userRole = Cookies.get('userRole');
                if (userRole === 'FREELANCER') {
                  router.push('/dashboard-main');
                } else {
                  router.push('/job-wizard');
                }
              }
            }}
          >
            Find jobs
          </button>
          <Link href="/login" className="text-gray-300 hover:text-white">Login</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 relative">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-8">Ship software faster with experienced engineers</h1>
          <p className="text-xl text-gray-300 mb-10">
            Rigorously vetted and curated developers from around Europe, LatAm, and the US. QAENGINEER.IO helps you hire talent fast, on budget, and with month-to-month flexibility.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/job-wizard"
              className="px-6 py-3 rounded-full bg-yellow-400 text-black font-medium hover:bg-yellow-300 transition-colors text-center"
            >
              Start Job Search
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto mb-16">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">1,500+</div>
            <div className="text-gray-400">manually vetted developers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">24 hours</div>
            <div className="text-gray-400">average matching time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">2.3M hours</div>
            <div className="text-gray-400">worked since 2015</div>
          </div>
        </div>
      </div>

      {/* Process Section */}
      <div className="bg-gray-900 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Hiring through QAENGINEER.IO takes days, not months</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-gray-800 p-8 rounded-lg">
              <div className="text-yellow-400 font-bold mb-2">Check out profiles</div>
              <div className="text-xl font-bold mb-4">You can do it right now</div>
              <p className="text-gray-300">Fill out a short form and check out our ready-to-interview developers</p>
            </div>
            
            <div className="bg-gray-800 p-8 rounded-lg">
              <div className="text-yellow-400 font-bold mb-2">Interview</div>
              <div className="text-xl font-bold mb-4">1-3 days</div>
              <p className="text-gray-300">Share your needs, get 2-3 expertly matched candidates within 24-48 hours and meet the worthiest</p>
            </div>
            
            <div className="bg-gray-800 p-8 rounded-lg">
              <div className="text-yellow-400 font-bold mb-2">Onboard the chosen one</div>
              <div className="text-xl font-bold mb-4">1 week</div>
              <p className="text-gray-300">Your developer starts with a project—we deal with a contract, monthly payouts, and what not</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vetting Process */}
      <div className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-6">How we filter top 1% talent for your next hire</h2>
          <p className="text-center text-gray-300 mb-16 max-w-3xl mx-auto">No AI bulls%$t—we vet and match candidates 100% manually with a human touch on every stage.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="border border-gray-700 p-6 rounded-lg">
              <div className="text-2xl font-bold mb-2">1</div>
              <div className="font-bold mb-3">Resume and LinkedIn review</div>
              <div className="text-2xl font-bold text-yellow-400 mb-1">100%</div>
              <p className="text-gray-400">go through manual check</p>
            </div>
            
            <div className="border border-gray-700 p-6 rounded-lg">
              <div className="text-2xl font-bold mb-2">2</div>
              <div className="font-bold mb-3">Soft skills interview, resume validation, and English check</div>
              <div className="text-2xl font-bold text-yellow-400 mb-1">10.6%</div>
              <p className="text-gray-400">undergo live screening</p>
            </div>
            
            <div className="border border-gray-700 p-6 rounded-lg">
              <div className="text-2xl font-bold mb-2">3</div>
              <div className="font-bold mb-3">Technical interview with top senior engineers</div>
              <div className="text-2xl font-bold text-yellow-400 mb-1">3.1%</div>
              <p className="text-gray-400">pass rigorous technical screening</p>
            </div>
            
            <div className="border border-gray-700 p-6 rounded-lg">
              <div className="text-2xl font-bold mb-2">4</div>
              <div className="font-bold mb-3">Listing on QAENGINEER.IO with validated skills</div>
              <div className="text-2xl font-bold text-yellow-400 mb-1">1.2%</div>
              <p className="text-gray-400">get fully vetted and onboarded</p>
            </div>
          </div>
          
          <div className="flex justify-center mt-12">
            <Link 
              href="/job-wizard"
              className="px-8 py-4 rounded-full bg-yellow-400 text-black font-medium hover:bg-yellow-300 transition-colors text-center text-lg"
            >
              Hire a miraculous dev
            </Link>
          </div>
        </div>
      </div>

      {/* Flexibility Section */}
      <div className="bg-gray-900 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Guaranteed flexibility for your team's changing needs</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <div>
              <div className="text-xl font-bold mb-3">Flexible scaling</div>
              <p className="text-gray-300">Shift headcount up or down, based on how much work you need done right now.</p>
            </div>
            
            <div>
              <div className="text-xl font-bold mb-3">Quick & easy adjustments</div>
              <p className="text-gray-300">If priorities change or your developer isn't a fit, switch hires at no cost.</p>
            </div>
            
            <div>
              <div className="text-xl font-bold mb-3">No risky commitments</div>
              <p className="text-gray-300">Companies work with QAENGINEER.IO on a monthly basis, with no pressure to commit long-term.</p>
            </div>
            
            <div>
              <div className="text-xl font-bold mb-3">Directly hire your favorites</div>
              <p className="text-gray-300">If you love working with a particular developer, we provide the option to hire them out for just a recruiting fee.</p>
            </div>
          </div>
          
          <div className="flex justify-center mt-12">
            <Link 
              href="/job-wizard"
              className="px-6 py-3 rounded-full bg-yellow-400 text-black font-medium hover:bg-yellow-300 transition-colors text-center"
            >
              Hire risk-free
            </Link>
          </div>
        </div>
      </div>

      {/* Experience Section */}
      <div className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Remote engineers from Europe, LatAm, the US and Canada will get you covered</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto mb-16">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">7+ years</div>
              <div className="text-gray-400">average commercial experience of developers in community</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">800+</div>
              <div className="text-gray-400">skills and technologies listed in profiles and validated</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-2">1 year</div>
              <div className="text-gray-400">average partnership duration with a client</div>
            </div>
          </div>
        </div>
      </div>

      {/* Roles Section */}
      <div className="bg-gray-900 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h3 className="text-xl font-bold mb-6">Hire developers by role</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Full-stack Developer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Front-end Developer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Back-end Developer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Mobile Developer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Game Developer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire DevOps</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Cloud Engineer</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Hire Automation QA</div>
            </div>
            
            <div className="text-center mb-16">
              <Link href="/job-wizard" className="text-yellow-400 hover:underline">Looking for other role?</Link>
            </div>
            
            <h3 className="text-xl font-bold mb-6">Hire developers by skill</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">React</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Typescript</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Python</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Node.js</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">AWS</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Next.js</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">PostgreSQL</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">JavaScript</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">React Native</div>
              <div className="text-gray-300 hover:text-yellow-400 cursor-pointer">Tailwind CSS</div>
            </div>
            
            <div className="text-center">
              <Link href="/job-wizard" className="text-yellow-400 hover:underline">Looking for other skill?</Link>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">Simplify your hiring process with remote ready-to-interview developers</h2>
          <div className="flex justify-center">
            <Link 
              href="/job-wizard"
              className="px-8 py-4 rounded-full bg-yellow-400 text-black font-medium hover:bg-yellow-300 transition-colors text-center text-lg"
            >
              Start Job Search
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-gray-400 hover:text-white">About us</Link></li>
                <li><Link href="/job-wizard" className="text-gray-400 hover:text-white">For developers</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Careers</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Community</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-gray-400 hover:text-white">Blog</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Events</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Resources</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-gray-400 hover:text-white">FAQ for companies</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">FAQ for developers</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Case studies</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Important links</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-gray-400 hover:text-white">Job descriptions</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Reviews</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-gray-800">
            <div className="text-xl font-bold text-yellow-400 mb-4 md:mb-0">QAENGINEER.IO</div>
            <div className="text-gray-400">© 2025 QAENGINEER.IO</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
