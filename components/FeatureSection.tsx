import { Star, TrendingUp, Users } from "lucide-react";

export const FeaturesSection = () => (
  <div className="py-16 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
        Why Choose ContractFlow?
      </h2>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="text-center">
          <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">AI Rate Analyzer</h3>
          <p className="text-gray-600">Get real-time market rate insights and salary negotiation tips powered by AI.</p>
        </div>
        <div className="text-center">
          <div className="bg-slate-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-slate-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Smart Matching</h3>
          <p className="text-gray-600">AI-powered job matching based on your skills, experience, and preferences.</p>
        </div>
        <div className="text-center">
          <div className="bg-amber-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Star className="h-8 w-8 text-amber-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Verified Opportunities</h3>
          <p className="text-gray-600">All jobs are verified and sourced from premium UK companies and agencies.</p>
        </div>
      </div>
    </div>
  </div>
);