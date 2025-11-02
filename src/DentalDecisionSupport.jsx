import React, { useState, useEffect } from 'react';
import { Search, Pill, AlertCircle, Info, ChevronDown, ChevronUp, Sparkles, Shield, Activity, Stethoscope, Heart, Zap, CheckCircle2, XCircle, TrendingUp } from 'lucide-react';

export default function DentalDecisionSupport() {
  const [searchTerm, setSearchTerm] = useState('');
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMed, setSelectedMed] = useState(null);
  const [expandedMed, setExpandedMed] = useState(null);
  const [searchCount, setSearchCount] = useState(0);

  const searchMedications = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    setError('');
    setMedications([]);
    setSelectedMed(null);
    setExpandedMed(null);
    
    try {
      const response = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?terms=${encodeURIComponent(searchTerm)}&ef=STRENGTHS_AND_FORMS,RXCUIS,DISPLAY_NAME,FULL_NAME,FULL_GENERIC_NAME,BRAND_NAME,ROUTE,DOSE_FORM`
      );
      
      if (!response.ok) throw new Error('Failed to fetch medications');
      
      const data = await response.json();
      console.log('Full RxTerms data:', data);
      
      if (data[1] && data[1].length > 0) {
        const formattedMeds = data[1].map((name, idx) => ({
          name,
          displayName: data[2]?.DISPLAY_NAME?.[idx] || name,
          fullName: data[2]?.FULL_NAME?.[idx] || '',
          fullGenericName: data[2]?.FULL_GENERIC_NAME?.[idx] || '',
          brandName: data[2]?.BRAND_NAME?.[idx] || '',
          route: data[2]?.ROUTE?.[idx] || [],
          doseForm: data[2]?.DOSE_FORM?.[idx] || '',
          strengths: data[2]?.STRENGTHS_AND_FORMS?.[idx] || [],
          rxcui: data[2]?.RXCUIS?.[idx] || []
        }));
        setMedications(formattedMeds);
        setSearchCount(prev => prev + 1);
      } else {
        setError('No medications found. Try a different search term.');
      }
    } catch (err) {
      setError('Error fetching medication data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchMedications();
    }
  };

  const toggleExpand = (index) => {
    setExpandedMed(expandedMed === index ? null : index);
  };

  const getDentalConsiderations = (medName) => {
    const lowerName = medName.toLowerCase();
    const considerations = [];

    if (lowerName.includes('aspirin') || lowerName.includes('warfarin') || lowerName.includes('apixaban') || lowerName.includes('rivaroxaban') || lowerName.includes('dabigatran')) {
      considerations.push({
        type: 'warning',
        title: 'Bleeding Risk',
        icon: 'alert',
        severity: 'high',
        text: 'Anticoagulant therapy increases bleeding risk during dental procedures. Consider consultation with prescribing physician before invasive procedures.',
        actions: ['Consult physician', 'Monitor INR', 'Plan accordingly']
      });
    }

    if (lowerName.includes('bisphosphonate') || lowerName.includes('alendronate') || lowerName.includes('zoledronic') || lowerName.includes('risedronate')) {
      considerations.push({
        type: 'alert',
        title: 'BRONJ Risk',
        icon: 'danger',
        severity: 'critical',
        text: 'Bisphosphonates are associated with osteonecrosis of the jaw. Avoid invasive dental procedures if possible; consult with physician.',
        actions: ['Avoid extractions', 'Physician consult required', 'Risk assessment']
      });
    }

    if (lowerName.includes('metformin') || lowerName.includes('insulin') || lowerName.includes('glipizide')) {
      considerations.push({
        type: 'info',
        title: 'Periodontal Health',
        icon: 'info',
        severity: 'moderate',
        text: 'Monitor for periodontal disease. Diabetes medications require careful consideration of infection risk and wound healing.',
        actions: ['Monitor blood glucose', 'Check healing', 'Infection prevention']
      });
    }

    if (lowerName.includes('amoxicillin') || lowerName.includes('penicillin') || lowerName.includes('azithromycin')) {
      considerations.push({
        type: 'success',
        title: 'Antibiotic Therapy',
        icon: 'check',
        severity: 'low',
        text: 'Commonly used in dental infections. Check for patient allergies before prescribing.',
        actions: ['Allergy check', 'Dosage protocol', 'Monitor response']
      });
    }

    if (lowerName.includes('ibuprofen') || lowerName.includes('naproxen') || lowerName.includes('nsaid')) {
      considerations.push({
        type: 'warning',
        title: 'NSAID Considerations',
        icon: 'alert',
        severity: 'moderate',
        text: 'NSAIDs may affect platelet function and increase bleeding risk. Consider drug interactions.',
        actions: ['Monitor bleeding', 'Check interactions', 'Consider alternatives']
      });
    }

    return considerations.length > 0 ? considerations : [{
      type: 'info',
      title: 'General Consideration',
      icon: 'info',
      severity: 'low',
      text: 'Review complete medication history. Consider drug interactions and impact on dental procedures.',
      actions: ['Review history', 'Check interactions', 'Document findings']
    }];
  };

  const getRiskLevel = (considerations) => {
    const severities = considerations.map(c => c.severity);
    if (severities.includes('critical')) return { level: 'Critical', color: 'red', icon: XCircle };
    if (severities.includes('high')) return { level: 'High', color: 'orange', icon: AlertCircle };
    if (severities.includes('moderate')) return { level: 'Moderate', color: 'yellow', icon: Info };
    return { level: 'Low', color: 'green', icon: CheckCircle2 };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-6 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Premium Header with Glassmorphism */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl p-8 md:p-12 mb-8 relative overflow-hidden backdrop-blur-sm">
          {/* Animated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-4">
              <div className="flex items-center gap-5">
                <div className="bg-white/30 p-4 rounded-2xl backdrop-blur-md shadow-lg transform hover:scale-110 transition-transform duration-300">
                  <Stethoscope className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                    Dental Clinical Decision Support
                  </h1>
                  <div className="flex items-center gap-3 text-indigo-100">
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                      <Sparkles className="w-4 h-4" />
                      <span className="text-sm font-medium">Clinical Analysis</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">Evidence-Based</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {searchCount > 0 && (
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 text-center transform hover:scale-105 transition-transform">
                  <div className="text-3xl font-bold text-white">{searchCount}</div>
                  <div className="text-sm text-indigo-100">Searches</div>
                </div>
              )}
            </div>
            <p className="text-indigo-100 text-base md:ml-24">
              🏥 Search medications and get instant dental considerations • Powered by NLM RxTerms API
            </p>
          </div>
        </div>

        {/* Premium Search Section */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-10 mb-8 border border-white/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 rounded-xl shadow-lg">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Search Medications</h2>
                <p className="text-sm text-gray-500">Enter medication name to begin analysis</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-0 group-focus-within:opacity-100 blur-xl transition-opacity duration-500"></div>
              <div className="relative">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-indigo-600 transition-colors z-10" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search for medications (e.g., amoxicillin, warfarin, metformin)"
                  className="w-full pl-14 pr-6 py-5 border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-transparent focus:ring-4 focus:ring-indigo-200 text-lg transition-all duration-300 hover:border-indigo-300 bg-white shadow-sm relative z-10"
                />
              </div>
            </div>
            <button
              onClick={searchMedications}
              disabled={loading || !searchTerm.trim()}
              className="group px-10 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:via-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-bold transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 disabled:transform-none flex items-center justify-center gap-3 min-w-[160px] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white relative z-10"></div>
                  <span className="relative z-10">Searching...</span>
                </>
              ) : (
                <>
                  <Zap className="w-6 h-6 relative z-10" />
                  <span className="relative z-10">Search Now</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-6 p-5 bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-2xl flex items-start gap-4 animate-fadeIn shadow-lg">
              <div className="bg-red-200 p-2 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              </div>
              <div>
                <h4 className="font-bold text-red-900 mb-1">Search Error</h4>
                <p className="text-red-800">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Premium Results Section */}
        {medications.length > 0 && (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-10 border border-white/50 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-6 border-b-2 border-gradient-to-r from-indigo-200 to-purple-200">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-1">
                    Search Results
                  </h2>
                  <p className="text-gray-600">Found {medications.length} medication{medications.length !== 1 ? 's' : ''} matching your search</p>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="bg-gradient-to-r from-indigo-100 to-purple-100 px-6 py-3 rounded-full border-2 border-indigo-200">
                  <span className="text-indigo-700 font-bold text-lg">{medications.length} Results</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-5">
              {medications.map((med, index) => {
                const isExpanded = expandedMed === index;
                const considerations = getDentalConsiderations(med.name);
                const riskLevel = getRiskLevel(considerations);
                const RiskIcon = riskLevel.icon;
                
                return (
                  <div 
                    key={index} 
                    className={`group border-2 rounded-2xl overflow-hidden transition-all duration-500 transform hover:-translate-y-1 ${
                      isExpanded 
                        ? 'border-indigo-400 shadow-2xl scale-[1.02]' 
                        : 'border-gray-200 hover:border-indigo-300 shadow-lg hover:shadow-xl'
                    }`}
                  >
                    <div
                      className="p-6 cursor-pointer bg-gradient-to-r from-white via-gray-50 to-white hover:from-indigo-50 hover:via-purple-50 hover:to-pink-50 transition-all duration-500 relative overflow-hidden"
                      onClick={() => toggleExpand(index)}
                    >
                      {/* Animated background on hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-purple-600/5 to-pink-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      
                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5 flex-1">
                          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300">
                            <Pill className="w-7 h-7 text-white flex-shrink-0" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-bold text-gray-900 text-2xl">{med.name}</h3>
                              <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                                riskLevel.color === 'red' ? 'bg-red-100 text-red-700' :
                                riskLevel.color === 'orange' ? 'bg-orange-100 text-orange-700' :
                                riskLevel.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                <RiskIcon className="w-3 h-3" />
                                <span>{riskLevel.level} Risk</span>
                              </div>
                            </div>
                            {med.rxcui && med.rxcui.length > 0 && (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-semibold text-gray-500 bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1.5 rounded-full border border-gray-300">
                                  RxCUI: {med.rxcui.join(', ')}
                                </span>
                                <span className="text-xs text-gray-500">• {considerations.length} consideration{considerations.length !== 1 ? 's' : ''}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {!isExpanded && (
                            <span className="text-sm text-indigo-600 font-semibold hidden lg:block bg-indigo-50 px-4 py-2 rounded-full">
                              Click to expand →
                            </span>
                          )}
                          <div className={`bg-gradient-to-br from-indigo-100 to-purple-100 p-3 rounded-xl shadow-md transition-all duration-500 ${
                            isExpanded ? 'rotate-180 scale-110' : 'group-hover:scale-110'
                          }`}>
                            <ChevronDown className="w-6 h-6 text-indigo-600" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-8 border-t-2 border-indigo-100 bg-gradient-to-br from-gray-50 via-white to-indigo-50 animate-slideDown">
                        {/* Medication Details */}
                        {(med.fullGenericName || med.brandName || med.doseForm || (med.route && med.route.length > 0)) && (
                          <div className="mb-8 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                            <div className="flex items-center gap-3 mb-5">
                              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-3 rounded-xl shadow-md">
                                <Info className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-900 text-xl">Medication Information</h4>
                                <p className="text-sm text-gray-600">Complete drug details</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {med.fullGenericName && (
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
                                  <p className="text-xs font-semibold text-gray-600 mb-1">Generic Name</p>
                                  <p className="text-sm font-bold text-gray-800">{med.fullGenericName}</p>
                                </div>
                              )}
                              {med.brandName && (
                                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
                                  <p className="text-xs font-semibold text-gray-600 mb-1">Brand Name</p>
                                  <p className="text-sm font-bold text-gray-800">{med.brandName}</p>
                                </div>
                              )}
                              {med.doseForm && (
                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                                  <p className="text-xs font-semibold text-gray-600 mb-1">Dose Form</p>
                                  <p className="text-sm font-bold text-gray-800">{med.doseForm}</p>
                                </div>
                              )}
                              {med.route && med.route.length > 0 && (
                                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200">
                                  <p className="text-xs font-semibold text-gray-600 mb-1">Route of Administration</p>
                                  <p className="text-sm font-bold text-gray-800">{Array.isArray(med.route) ? med.route.join(', ') : med.route}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Strengths and Forms with Premium Design */}
                        {med.strengths && med.strengths.length > 0 && (
                          <div className="mb-8 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                            <div className="flex items-center gap-3 mb-5">
                              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl shadow-md">
                                <Shield className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-900 text-xl">Available Doses & Strengths</h4>
                                <p className="text-sm text-gray-600">{med.strengths.length} formulation{med.strengths.length !== 1 ? 's' : ''} available</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-3">
                              {med.strengths.map((strength, idx) => (
                                <span 
                                  key={idx} 
                                  className="group px-5 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 cursor-default border-2 border-blue-400"
                                  style={{ animationDelay: `${idx * 50}ms` }}
                                >
                                  <span className="flex items-center gap-2">
                                    <Pill className="w-4 h-4" />
                                    {strength}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Premium Dental Considerations */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl shadow-md">
                              <Heart className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-xl">Clinical Considerations</h4>
                              <p className="text-sm text-gray-600">{considerations.length} important consideration{considerations.length !== 1 ? 's' : ''} for dental practice</p>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            {considerations.map((consideration, idx) => (
                              <div
                                key={idx}
                                className={`group p-5 rounded-2xl border-l-4 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 ${
                                  consideration.type === 'alert'
                                    ? 'bg-gradient-to-r from-red-50 via-red-100 to-red-50 border-red-500 hover:from-red-100 hover:via-red-200 hover:to-red-100'
                                    : consideration.type === 'warning'
                                    ? 'bg-gradient-to-r from-orange-50 via-yellow-100 to-orange-50 border-orange-500 hover:from-orange-100 hover:via-yellow-200 hover:to-orange-100'
                                    : consideration.type === 'success'
                                    ? 'bg-gradient-to-r from-green-50 via-emerald-100 to-green-50 border-green-500 hover:from-green-100 hover:via-emerald-200 hover:to-green-100'
                                    : 'bg-gradient-to-r from-blue-50 via-indigo-100 to-blue-50 border-blue-500 hover:from-blue-100 hover:via-indigo-200 hover:to-blue-100'
                                }`}
                                style={{ animationDelay: `${idx * 100}ms` }}
                              >
                                <div className="flex items-start gap-4">
                                  <div className={`p-3 rounded-xl shadow-md ${
                                    consideration.type === 'alert'
                                      ? 'bg-red-200'
                                      : consideration.type === 'warning'
                                      ? 'bg-orange-200'
                                      : consideration.type === 'success'
                                      ? 'bg-green-200'
                                      : 'bg-blue-200'
                                  }`}>
                                    {consideration.type === 'alert' ? (
                                      <XCircle className="w-6 h-6 text-red-700 flex-shrink-0" />
                                    ) : consideration.type === 'warning' ? (
                                      <AlertCircle className="w-6 h-6 text-orange-700 flex-shrink-0" />
                                    ) : consideration.type === 'success' ? (
                                      <CheckCircle2 className="w-6 h-6 text-green-700 flex-shrink-0" />
                                    ) : (
                                      <Info className="w-6 h-6 text-blue-700 flex-shrink-0" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <h5 className="font-bold text-gray-900 text-lg">{consideration.title}</h5>
                                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                                        consideration.severity === 'critical' ? 'bg-red-200 text-red-900' :
                                        consideration.severity === 'high' ? 'bg-orange-200 text-orange-900' :
                                        consideration.severity === 'moderate' ? 'bg-yellow-200 text-yellow-900' :
                                        'bg-green-200 text-green-900'
                                      }`}>
                                        {consideration.severity?.toUpperCase()}
                                      </span>
                                    </div>
                                    <p className="text-gray-700 text-base leading-relaxed mb-3">{consideration.text}</p>
                                    
                                    {/* Action Items */}
                                    {consideration.actions && consideration.actions.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-gray-300">
                                        <p className="text-xs font-semibold text-gray-600 mb-2">Recommended Actions:</p>
                                        <div className="flex flex-wrap gap-2">
                                          {consideration.actions.map((action, actionIdx) => (
                                            <span 
                                              key={actionIdx} 
                                              className="text-xs px-3 py-1.5 bg-white/80 backdrop-blur-sm text-gray-700 rounded-lg font-medium border border-gray-300 shadow-sm"
                                            >
                                              ✓ {action}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Premium Info Footer */}
        <div className="mt-10 bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 rounded-3xl shadow-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-white/10 to-white/5 animate-shimmer"></div>
          <div className="relative z-10 flex items-start gap-5">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
              <Info className="w-7 h-7 text-white flex-shrink-0" />
            </div>
            <div>
              <h3 className="font-bold text-white text-xl mb-3">Important Medical Disclaimer</h3>
              <p className="text-indigo-100 leading-relaxed mb-2">
                This clinical decision support system utilizes the <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded">RxTerms API</span> from the National Library of Medicine. 
                All dental considerations, risk assessments, and clinical recommendations are provided for <span className="font-bold text-yellow-300">educational and informational purposes only</span>.
              </p>
              <p className="text-indigo-200 text-sm">
                ⚕️ Always consult with qualified healthcare providers before making clinical decisions. This tool does not replace professional medical judgment.
              </p>
            </div>
          </div>
        </div>

        {/* Premium Feature Cards */}
        {medications.length === 0 && !loading && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Lightning Fast Search</h3>
                <p className="text-gray-600 leading-relaxed">Instantly search and analyze thousands of medications from the comprehensive NLM database with real-time results</p>
                <div className="mt-4 flex items-center text-indigo-600 font-semibold">
                  <span className="text-sm">Learn more</span>
                  <ChevronDown className="w-4 h-4 ml-1 transform -rotate-90" />
                </div>
              </div>
            </div>

            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Safety Prioritized</h3>
                <p className="text-gray-600 leading-relaxed">Comprehensive dental safety considerations, risk assessments, and critical warnings for informed clinical decisions</p>
                <div className="mt-4 flex items-center text-purple-600 font-semibold">
                  <span className="text-sm">Learn more</span>
                  <ChevronDown className="w-4 h-4 ml-1 transform -rotate-90" />
                </div>
              </div>
            </div>

            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Clinical Excellence</h3>
                <p className="text-gray-600 leading-relaxed">Evidence-based information and actionable recommendations to support superior patient care and clinical outcomes</p>
                <div className="mt-4 flex items-center text-blue-600 font-semibold">
                  <span className="text-sm">Learn more</span>
                  <ChevronDown className="w-4 h-4 ml-1 transform -rotate-90" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}