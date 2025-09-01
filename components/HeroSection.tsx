"use client";
import Link from "next/link";
import { useState } from "react";

export const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Find Your Next<br />
            <span className="text-emerald-400">Contract Opportunity</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            The UK's premier platform for contract professionals. Access exclusive opportunities, 
            get AI-powered rate insights, and connect with top companies.
          </p>
          
          <div className="max-w-2xl mx-auto bg-white rounded-lg p-2 shadow-lg">
            <div className="flex">
              <input
                type="text"
                placeholder="Job title, skills, or company..."
                className="flex-1 px-4 py-3 text-gray-900 rounded-l-md focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Link
                href='jobs'
                className="bg-emerald-500 hover:bg-emerald-600 px-8 py-3 rounded-r-md font-medium"
              >
                Search Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};