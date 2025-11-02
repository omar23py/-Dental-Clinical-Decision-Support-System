import React, { useState } from 'react';
import { Search, Layers, AlertCircle, Info, ChevronDown, ChevronUp, FileText, Tag, Network, Pill, Sparkles, Shield } from 'lucide-react';

export default function RxClassExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [classType, setClassType] = useState('ATC');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedClass, setExpandedClass] = useState(null);
  const [searchCount, setSearchCount] = useState(0);

  const classTypes = [
    { value: 'ATC', label: 'ATC (Anatomical Therapeutic Chemical)', icon: Layers, relaSource: 'ATC' },
    { value: 'MEDRT', label: 'MED-RT (Mechanism of Action)', icon: Network, relaSource: 'MEDRT' },
    { value: 'DAILYMED', label: 'DailyMed (Drug Classes)', icon: FileText, relaSource: 'DAILYMED' },
    { value: 'VA', label: 'VA Drug Class', icon: Tag, relaSource: 'VA' }
  ];

  const searchRxClass = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    setError('');
    setResults([]);
    setExpandedClass(null);
    
    try {
      // Get the relaSource for the selected class type
      const selectedClassType = classTypes.find(ct => ct.value === classType);
      const relaSource = selectedClassType?.relaSource || classType;
      
      // First, search for the drug to get RxCUI
      const rxtermsResponse = await fetch(
        `https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?terms=${encodeURIComponent(searchTerm)}&ef=RXCUIS`
      );
      
      if (!rxtermsResponse.ok) throw new Error('Failed to fetch drug information');
      
      const rxtermsData = await rxtermsResponse.json();
      console.log('RxTerms Data:', rxtermsData);
      
      if (rxtermsData[1] && rxtermsData[1].length > 0 && rxtermsData[2]?.RXCUIS) {
        const rxcuiArray = rxtermsData[2].RXCUIS[0];
        const rxcui = Array.isArray(rxcuiArray) ? rxcuiArray[0] : rxcuiArray;
        const drugName = rxtermsData[1][0];
        
        console.log('Found RxCUI:', rxcui, 'for drug:', drugName, 'using relaSource:', relaSource);
        
        if (rxcui) {
          // Get class information using RxClass API
          const rxclassResponse = await fetch(
            `https://rxnav.nlm.nih.gov/REST/rxclass/class/byRxcui.json?rxcui=${rxcui}&relaSource=${relaSource}`
          );
          
          if (!rxclassResponse.ok) throw new Error('Failed to fetch class information');
          
          const rxclassData = await rxclassResponse.json();
          console.log('RxClass Data:', rxclassData);
          
          // Check for different possible response structures
          let classes = null;
          if (rxclassData.rxclassMinConceptList?.rxclassMinConcept) {
            classes = rxclassData.rxclassMinConceptList.rxclassMinConcept;
          } else if (rxclassData.rxclassDrugInfoList?.rxclassDrugInfo) {
            // Alternative structure - extract the minConcept from each drugInfo
            const drugInfoArray = Array.isArray(rxclassData.rxclassDrugInfoList.rxclassDrugInfo) 
              ? rxclassData.rxclassDrugInfoList.rxclassDrugInfo 
              : [rxclassData.rxclassDrugInfoList.rxclassDrugInfo];
            
            classes = drugInfoArray.map(info => {
              const minConcept = info.rxclassMinConceptItem;
              return {
                classId: minConcept?.classId,
                className: minConcept?.className,
                classType: minConcept?.classType
              };
            }).filter(c => c.classId && c.className);
          }
          
          if (classes && classes.length > 0) {
            // Ensure classes is an array
            const classesArray = Array.isArray(classes) ? classes : [classes];
            
            // Get detailed info for each class (limit to first 15 to avoid too many requests)
            const detailedResults = await Promise.all(
              classesArray.slice(0, 15).map(async (classInfo) => {
                try {
                  // Skip fetching members if classId is missing
                  if (!classInfo.classId) {
                    return {
                      ...classInfo,
                      drugName,
                      rxcui,
                      members: []
                    };
                  }

                  const membersResponse = await fetch(
                    `https://rxnav.nlm.nih.gov/REST/rxclass/classMembers.json?classId=${classInfo.classId}&relaSource=${relaSource}`
                  );
                  
                  if (!membersResponse.ok) {
                    console.warn('Failed to fetch members for', classInfo.className);
                    return {
                      ...classInfo,
                      drugName,
                      rxcui,
                      members: []
                    };
                  }
                  
                  const membersData = await membersResponse.json();
                  console.log('Members data for', classInfo.className, ':', membersData);
                  
                  // Handle different response structures for members
                  let members = [];
                  if (membersData.drugMemberGroup?.drugMember) {
                    members = membersData.drugMemberGroup.drugMember;
                  } else if (membersData.drugMembers) {
                    members = membersData.drugMembers;
                  }
                  
                  return {
                    ...classInfo,
                    drugName,
                    rxcui,
                    members: Array.isArray(members) ? members : [members]
                  };
                } catch (error) {
                  console.error('Error fetching members for class:', classInfo.className, error);
                  return {
                    ...classInfo,
                    drugName,
                    rxcui,
                    members: []
                  };
                }
              })
            );
            
            // Filter out any null or invalid results
            const validResults = detailedResults.filter(r => r && r.className);
            
            if (validResults.length > 0) {
              setResults(validResults);
              setSearchCount(prev => prev + 1);
            } else {
              setError(`No valid ${selectedClassType?.label || classType} classification found for "${drugName}". Try a different classification type.`);
            }
          } else {
            setError(`No ${selectedClassType?.label || classType} classification found for "${drugName}". Try a different classification type.`);
          }
        } else {
          setError('Could not find RxCUI for this medication.');
        }
      } else {
        setError('No medications found. Try a different search term.');
      }
    } catch (err) {
      setError(`Error: ${err.message}. Please try again.`);
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchRxClass();
    }
  };

  const toggleExpand = (index) => {
    setExpandedClass(expandedClass === index ? null : index);
  };

  const getDentalRelevance = (className, classType) => {
    const lowerName = className.toLowerCase();
    
    // ATC Classifications
    if (classType === 'ATC') {
      if (lowerName.includes('antibiotic') || lowerName.includes('antimicrobial') || lowerName.includes('antibacterial')) {
        return { level: 'High', color: 'green', text: 'Commonly used in dental infections' };
      }
      if (lowerName.includes('analgesic') || lowerName.includes('pain')) {
        return { level: 'High', color: 'green', text: 'Essential for dental pain management' };
      }
      if (lowerName.includes('anticoagulant') || lowerName.includes('platelet') || lowerName.includes('antithrombotic')) {
        return { level: 'Critical', color: 'red', text: 'Important bleeding risk consideration' };
      }
      if (lowerName.includes('anesthetic') || lowerName.includes('anaesthetic')) {
        return { level: 'High', color: 'green', text: 'Essential for dental procedures' };
      }
    }
    
    // MED-RT (Mechanism of Action, Physiologic Effect)
    if (classType === 'MEDRT') {
      if (lowerName.includes('anti-infective') || lowerName.includes('antibacterial') || lowerName.includes('antibiotic')) {
        return { level: 'High', color: 'green', text: 'Important for infection control' };
      }
      if (lowerName.includes('analgesic') || lowerName.includes('anti-inflammatory') || lowerName.includes('pain')) {
        return { level: 'High', color: 'green', text: 'Pain and inflammation management' };
      }
      if (lowerName.includes('coagulant') || lowerName.includes('platelet') || lowerName.includes('anticoagulant')) {
        return { level: 'Critical', color: 'red', text: 'Affects bleeding and hemostasis' };
      }
      if (lowerName.includes('anesthetic') || lowerName.includes('local')) {
        return { level: 'High', color: 'green', text: 'Used in dental procedures' };
      }
      if (lowerName.includes('cyclooxygenase') || lowerName.includes('cox')) {
        return { level: 'High', color: 'green', text: 'Important for pain and inflammation control' };
      }
    }
    
    // DailyMed and VA Classifications
    if (classType === 'DAILYMED' || classType === 'VA') {
      if (lowerName.includes('antibiotic') || lowerName.includes('anti-infective')) {
        return { level: 'High', color: 'green', text: 'Infection treatment' };
      }
      if (lowerName.includes('analgesic') || lowerName.includes('pain')) {
        return { level: 'High', color: 'green', text: 'Pain management' };
      }
      if (lowerName.includes('anticoagulant') || lowerName.includes('blood')) {
        return { level: 'Critical', color: 'red', text: 'Bleeding considerations' };
      }
    }
    
    return { level: 'Moderate', color: 'blue', text: 'General dental consideration' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-100 p-4 md:p-6 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Premium Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 rounded-3xl shadow-2xl p-8 md:p-12 mb-8 relative overflow-hidden backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          
          <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-10 rounded-full -mr-48 -mt-48 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white opacity-10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-4">
              <div className="flex items-center gap-5">
                <div className="bg-white/30 p-4 rounded-2xl backdrop-blur-md shadow-lg transform hover:scale-110 transition-transform duration-300">
                  <Layers className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                    RxClass Drug Classification
                  </h1>
                  <div className="flex items-center gap-3 text-purple-100">
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                      <Network className="w-4 h-4" />
                      <span className="text-sm font-medium">Classification System</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm font-medium">NLM Database</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {searchCount > 0 && (
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 text-center transform hover:scale-105 transition-transform">
                  <div className="text-3xl font-bold text-white">{searchCount}</div>
                  <div className="text-sm text-purple-100">Searches</div>
                </div>
              )}
            </div>
            <p className="text-purple-100 text-base md:ml-24">
              🔬 Explore drug classifications by ATC, MED-RT, DailyMed, and VA systems
            </p>
          </div>
        </div>

        {/* Classification Type Selector */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 mb-8 border border-white/50">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Select Classification Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {classTypes.map((type) => {
              const Icon = type.icon;
              const isSelected = classType === type.value;
              return (
                <button
                  key={type.value}
                  onClick={() => setClassType(type.value)}
                  className={`p-4 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                    isSelected
                      ? 'border-purple-600 bg-gradient-to-br from-purple-100 to-pink-100 shadow-lg'
                      : 'border-gray-300 bg-white hover:border-purple-400'
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-2 ${isSelected ? 'text-purple-600' : 'text-gray-600'}`} />
                  <div className={`text-sm font-semibold text-center ${isSelected ? 'text-purple-900' : 'text-gray-700'}`}>
                    {type.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-10 mb-8 border border-white/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl shadow-lg">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Search Drug Classification</h2>
                <p className="text-sm text-gray-500">Enter medication name to explore its classification</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl opacity-0 group-focus-within:opacity-100 blur-xl transition-opacity duration-500"></div>
              <div className="relative">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-purple-600 transition-colors z-10" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search for medications (e.g., aspirin, metformin, amoxicillin)"
                  className="w-full pl-14 pr-6 py-5 border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-transparent focus:ring-4 focus:ring-purple-200 text-lg transition-all duration-300 hover:border-purple-300 bg-white shadow-sm relative z-10"
                />
              </div>
            </div>
            <button
              onClick={searchRxClass}
              disabled={loading || !searchTerm.trim()}
              className="group px-10 py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white rounded-2xl hover:from-purple-700 hover:via-pink-700 hover:to-rose-700 disabled:from-gray-400 disabled:via-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-bold transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 disabled:transform-none flex items-center justify-center gap-3 min-w-[160px] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white relative z-10"></div>
                  <span className="relative z-10">Searching...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6 relative z-10" />
                  <span className="relative z-10">Classify</span>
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

        {/* Results Section */}
        {results.length > 0 && (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-10 border border-white/50 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-6 border-b-2">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-4 rounded-2xl shadow-lg">
                  <Layers className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-1">
                    {classType} Classifications
                  </h2>
                  <p className="text-gray-600">Found {results.length} classification{results.length !== 1 ? 's' : ''} for <span className="font-semibold text-purple-600">{results[0]?.drugName}</span></p>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="bg-gradient-to-r from-purple-100 to-pink-100 px-6 py-3 rounded-full border-2 border-purple-200">
                  <span className="text-purple-700 font-bold text-lg">{results.length} Result{results.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-5">
              {results.map((classInfo, index) => {
                const isExpanded = expandedClass === index;
                const dentalRelevance = getDentalRelevance(classInfo.className, classType);
                
                return (
                  <div 
                    key={index} 
                    className={`group border-2 rounded-2xl overflow-hidden transition-all duration-500 transform hover:-translate-y-1 ${
                      isExpanded 
                        ? 'border-purple-400 shadow-2xl scale-[1.02]' 
                        : 'border-gray-200 hover:border-purple-300 shadow-lg hover:shadow-xl'
                    }`}
                  >
                    <div
                      className="p-6 cursor-pointer bg-gradient-to-r from-white via-purple-50 to-white hover:from-purple-50 hover:via-pink-50 hover:to-rose-50 transition-all duration-500 relative overflow-hidden"
                      onClick={() => toggleExpand(index)}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 via-pink-600/5 to-rose-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      
                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-5 flex-1">
                          <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-4 rounded-2xl shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300">
                            <Tag className="w-7 h-7 text-white flex-shrink-0" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-bold text-gray-900 text-2xl">{classInfo.className}</h3>
                              <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                                dentalRelevance.color === 'red' ? 'bg-red-100 text-red-700' :
                                dentalRelevance.color === 'green' ? 'bg-green-100 text-green-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                <span>{dentalRelevance.level} Relevance</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-gray-500 bg-gradient-to-r from-gray-100 to-gray-200 px-3 py-1.5 rounded-full border border-gray-300">
                                Class ID: {classInfo.classId}
                              </span>
                              {classInfo.members && classInfo.members.length > 0 && (
                                <span className="text-xs text-gray-500">• {classInfo.members.length} member drug{classInfo.members.length !== 1 ? 's' : ''}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {!isExpanded && (
                            <span className="text-sm text-purple-600 font-semibold hidden lg:block bg-purple-50 px-4 py-2 rounded-full">
                              Click to expand →
                            </span>
                          )}
                          <div className={`bg-gradient-to-br from-purple-100 to-pink-100 p-3 rounded-xl shadow-md transition-all duration-500 ${
                            isExpanded ? 'rotate-180 scale-110' : 'group-hover:scale-110'
                          }`}>
                            <ChevronDown className="w-6 h-6 text-purple-600" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-8 border-t-2 border-purple-100 bg-gradient-to-br from-gray-50 via-white to-purple-50 animate-slideDown">
                        {/* Dental Relevance */}
                        <div className="mb-6 bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-xl shadow-md">
                              <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-xl">Dental Practice Relevance</h4>
                              <p className="text-sm text-gray-600">{dentalRelevance.text}</p>
                            </div>
                          </div>
                        </div>

                        {/* Class Members */}
                        {classInfo.members && classInfo.members.length > 0 && (
                          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                            <div className="flex items-center gap-3 mb-5">
                              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl shadow-md">
                                <Pill className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-900 text-xl">Related Medications</h4>
                                <p className="text-sm text-gray-600">{classInfo.members.length} drug{classInfo.members.length !== 1 ? 's' : ''} in this class</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {classInfo.members.slice(0, 12).map((member, idx) => {
                                // Handle different member structures
                                const memberName = member.minConcept?.name || member.drugName || 'Unknown';
                                const memberRxcui = member.minConcept?.rxcui || member.rxcui || 'N/A';
                                
                                return (
                                  <div 
                                    key={idx} 
                                    className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:shadow-md transition-shadow"
                                  >
                                    <p className="font-semibold text-gray-800 text-sm">{memberName}</p>
                                    <p className="text-xs text-gray-500">RxCUI: {memberRxcui}</p>
                                  </div>
                                );
                              })}
                            </div>
                            {classInfo.members.length > 12 && (
                              <p className="text-sm text-gray-500 mt-3 text-center">
                                ... and {classInfo.members.length - 12} more medications
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-10 bg-gradient-to-r from-purple-900 via-pink-900 to-rose-900 rounded-3xl shadow-2xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-white/10 to-white/5 animate-shimmer"></div>
          <div className="relative z-10 flex items-start gap-5">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
              <Info className="w-7 h-7 text-white flex-shrink-0" />
            </div>
            <div>
              <h3 className="font-bold text-white text-xl mb-3">About RxClass API</h3>
              <p className="text-purple-100 leading-relaxed mb-2">
                This tool uses the <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded">RxClass API</span> from the National Library of Medicine to explore drug classifications including ATC (Anatomical Therapeutic Chemical), MED-RT (Mechanism of Action & Physiologic Effect), DailyMed, and VA Drug Classes.
              </p>
              <p className="text-purple-200 text-sm">
                🔬 Classification data helps understand drug relationships and therapeutic categories for better clinical decision-making.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        {results.length === 0 && !loading && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Layers className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Multiple Classifications</h3>
                <p className="text-gray-600 leading-relaxed">Explore drugs by ATC, MED-RT (Mechanism of Action), DailyMed, and VA Drug Classes</p>
              </div>
            </div>

            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/0 to-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-pink-500 to-rose-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Network className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Drug Relationships</h3>
                <p className="text-gray-600 leading-relaxed">Discover related medications within the same therapeutic or chemical class</p>
              </div>
            </div>

            <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-8 border border-white/50 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/0 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="bg-gradient-to-br from-rose-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-3 text-2xl">Dental Insights</h3>
                <p className="text-gray-600 leading-relaxed">Get dental practice relevance assessments for each drug classification</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
