import React, { useState, useEffect, useCallback } from 'react';
import { Copy, RefreshCw, Shield, AlertTriangle, CheckCircle, Eye, EyeOff, Download, Share2, Zap, Terminal, Cpu, Lock, Unlock, Wifi, WifiOff } from 'lucide-react';

interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeSimilar: boolean;
}

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
  gradient: string;
  suggestions: string[];
  entropy: number;
  crackTime: {
    seconds: number;
    display: string;
    category: string;
    threat: string;
  };
}

const PasswordGenerator: React.FC = () => {
  const [password, setPassword] = useState('');
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeSimilar: false,
  });
  const [strength, setStrength] = useState<PasswordStrength>({
    score: 0,
    label: 'COMPROMISED',
    color: '#ef4444',
    gradient: 'from-red-500 to-red-600',
    suggestions: [],
    entropy: 0,
    crackTime: {
      seconds: 0,
      display: 'Instant',
      category: 'CRITICAL',
      threat: 'IMMEDIATE'
    }
  });
  const [showPassword, setShowPassword] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [passwordHistory, setPasswordHistory] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const calculateCrackTime = useCallback((pwd: string, charsetSize: number) => {
    if (!pwd || charsetSize === 0) {
      return {
        seconds: 0,
        display: 'Instant',
        category: 'CRITICAL',
        threat: 'IMMEDIATE'
      };
    }

    // Assume 1 billion attempts per second (modern GPU)
    const attemptsPerSecond = 1e9;
    const totalCombinations = Math.pow(charsetSize, pwd.length);
    const averageAttempts = totalCombinations / 2;
    const seconds = averageAttempts / attemptsPerSecond;

    let display = '';
    let category = '';
    let threat = '';

    if (seconds < 1) {
      display = 'Instant';
      category = 'CRITICAL';
      threat = 'IMMEDIATE';
    } else if (seconds < 60) {
      display = `${Math.ceil(seconds)} seconds`;
      category = 'CRITICAL';
      threat = 'IMMEDIATE';
    } else if (seconds < 3600) {
      display = `${Math.ceil(seconds / 60)} minutes`;
      category = 'HIGH RISK';
      threat = 'MINUTES';
    } else if (seconds < 86400) {
      display = `${Math.ceil(seconds / 3600)} hours`;
      category = 'MODERATE';
      threat = 'HOURS';
    } else if (seconds < 2592000) {
      display = `${Math.ceil(seconds / 86400)} days`;
      category = 'ACCEPTABLE';
      threat = 'DAYS';
    } else if (seconds < 31536000) {
      display = `${Math.ceil(seconds / 2592000)} months`;
      category = 'GOOD';
      threat = 'MONTHS';
    } else if (seconds < 31536000000) {
      display = `${Math.ceil(seconds / 31536000)} years`;
      category = 'STRONG';
      threat = 'YEARS';
    } else if (seconds < 31536000000000) {
      display = `${Math.ceil(seconds / 31536000000)} thousand years`;
      category = 'VERY STRONG';
      threat: 'MILLENNIA';
    } else if (seconds < 31536000000000000) {
      display = `${Math.ceil(seconds / 31536000000000)} million years`;
      category = 'FORTRESS';
      threat: 'GEOLOGICAL';
    } else {
      display = `${(seconds / 31536000000000000).toExponential(2)} billion years`;
      category = 'QUANTUM-SAFE';
      threat: 'COSMIC';
    }

    return {
      seconds,
      display,
      category,
      threat
    };
  }, []);

  const generatePassword = useCallback(() => {
    setIsGenerating(true);
    setIsScanning(true);
    
    setTimeout(() => {
      const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const lowercase = 'abcdefghijklmnopqrstuvwxyz';
      const numbers = '0123456789';
      const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      const similar = 'il1Lo0O';

      let charset = '';
      if (options.includeUppercase) charset += uppercase;
      if (options.includeLowercase) charset += lowercase;
      if (options.includeNumbers) charset += numbers;
      if (options.includeSymbols) charset += symbols;

      if (options.excludeSimilar) {
        charset = charset.split('').filter(char => !similar.includes(char)).join('');
      }

      if (charset === '') {
        charset = lowercase; // Fallback
      }

      let result = '';
      for (let i = 0; i < options.length; i++) {
        result += charset.charAt(Math.floor(Math.random() * charset.length));
      }

      setPassword(result);
      setPasswordHistory(prev => [result, ...prev.slice(0, 4)]);
      setIsGenerating(false);
      
      setTimeout(() => setIsScanning(false), 1500);
    }, 800);
  }, [options]);

  const calculateStrength = useCallback((pwd: string) => {
    if (!pwd) {
      return {
        score: 0,
        label: 'COMPROMISED',
        color: '#ef4444',
        gradient: 'from-red-500 to-red-600',
        suggestions: ['Initialize security protocol'],
        entropy: 0,
        crackTime: {
          seconds: 0,
          display: 'Instant',
          category: 'CRITICAL',
          threat: 'IMMEDIATE'
        }
      };
    }

    let score = 0;
    let charsetSize = 0;
    const suggestions: string[] = [];

    // Character set analysis
    if (/[a-z]/.test(pwd)) charsetSize += 26;
    if (/[A-Z]/.test(pwd)) charsetSize += 26;
    if (/[0-9]/.test(pwd)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) charsetSize += 32;

    // Length scoring
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (pwd.length >= 16) score += 1;
    if (pwd.length >= 20) score += 1;
    if (pwd.length >= 24) score += 1;

    // Character variety scoring
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 1;

    // Pattern penalties
    if (/(.)\1{2,}/.test(pwd)) score -= 1;
    if (/123456|abcdef|qwerty|password/i.test(pwd)) score -= 2;

    // Entropy calculation
    const entropy = Math.log2(Math.pow(charsetSize, pwd.length));
    const crackTime = calculateCrackTime(pwd, charsetSize);

    // Suggestions
    if (pwd.length < 12) suggestions.push('Extend password length > 12 chars');
    if (!/[a-z]/.test(pwd)) suggestions.push('Add lowercase characters');
    if (!/[A-Z]/.test(pwd)) suggestions.push('Add uppercase characters');
    if (!/[0-9]/.test(pwd)) suggestions.push('Include numeric values');
    if (!/[^a-zA-Z0-9]/.test(pwd)) suggestions.push('Insert special symbols');
    if (/(.)\1{2,}/.test(pwd)) suggestions.push('Eliminate character repetition');

    // Cyber-themed scoring
    let label = 'COMPROMISED';
    let color = '#ef4444';
    let gradient = 'from-red-500 via-red-600 to-red-700';

    if (score >= 8) {
      label = 'QUANTUM-SAFE';
      color = '#00ff88';
      gradient = 'from-cyan-400 via-green-400 to-emerald-500';
    } else if (score >= 6) {
      label = 'FORTRESS';
      color = '#00dd77';
      gradient = 'from-green-400 via-emerald-500 to-teal-500';
    } else if (score >= 4) {
      label = 'SECURED';
      color = '#22c55e';
      gradient = 'from-lime-400 via-green-500 to-emerald-600';
    } else if (score >= 2) {
      label = 'VULNERABLE';
      color = '#eab308';
      gradient = 'from-yellow-400 via-orange-500 to-red-500';
    } else if (score >= 1) {
      label = 'WEAK';
      color = '#f97316';
      gradient = 'from-orange-500 via-red-500 to-red-600';
    }

    return {
      score: Math.max(0, Math.min(8, score)),
      label,
      color,
      gradient,
      suggestions: suggestions.length > 0 ? suggestions : ['Security protocol: OPTIMAL'],
      entropy: Math.round(entropy),
      crackTime
    };
  }, [calculateCrackTime]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  useEffect(() => {
    setStrength(calculateStrength(password));
  }, [password, calculateStrength]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy password:', err);
    }
  };

  const exportPassword = () => {
    const data = {
      password,
      strength: strength.label,
      entropy: strength.entropy,
      crackTime: strength.crackTime,
      generated: new Date().toISOString(),
      securityLevel: strength.category || 'UNKNOWN'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bruteshield-password-analysis.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const sharePassword = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'BruteShield Password Analysis',
          text: `Generated ${strength.label} password | Crack time: ${strength.crackTime.display} | Entropy: ${strength.entropy} bits`,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    }
  };

  const strengthPercentage = (strength.score / 8) * 100;

  return (
    <div className={`min-h-screen transition-all duration-700 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900' 
        : 'bg-gradient-to-br from-gray-100 via-blue-50 to-purple-50'
    } relative overflow-hidden`}>
      
      {/* Cyber Grid Background */}
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 136, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 136, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      {/* Animated Cyber Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-green-400 rounded-full animate-ping"></div>
        <div className="absolute bottom-32 left-1/4 w-1 h-1 bg-red-400 rounded-full animate-pulse delay-500"></div>
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-yellow-400 rounded-full animate-ping delay-1000"></div>
        
        {/* Scanning Lines */}
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent transform transition-all duration-3000 ${
          isScanning ? 'translate-y-screen' : '-translate-y-4'
        }`}></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Cyber Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              <Shield className="w-12 h-12 text-cyan-400 mr-3" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <h1 className={`text-5xl font-bold font-mono ${
              isDarkMode 
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-green-400 to-cyan-400' 
                : 'text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600'
            }`}>
              BRUTESHIELD
            </h1>
            <Terminal className="w-8 h-8 text-green-400 ml-3 animate-pulse" />
          </div>
          <p className={`text-xl font-mono ${
            isDarkMode 
              ? 'text-green-400' 
              : 'text-gray-700'
          }`}>
            [QUANTUM PASSWORD GENERATOR] • [BRUTE FORCE ANALYZER] • [SECURITY PROTOCOL]
          </p>
          <div className="flex items-center justify-center mt-2 space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className={`text-sm font-mono ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>SYSTEM ONLINE</span>
            </div>
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className={`text-sm font-mono ${isDarkMode ? 'text-cyan-400' : 'text-cyan-600'}`}>QUANTUM CORE</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto space-y-8">
          {/* Password Terminal */}
          <div className={`${
            isDarkMode 
              ? 'bg-black/80 border-cyan-500/50' 
              : 'bg-white/90 border-blue-300'
          } backdrop-blur-lg rounded-lg border-2 shadow-2xl overflow-hidden`}>
            
            {/* Terminal Header */}
            <div className={`${
              isDarkMode ? 'bg-gray-900/90 border-cyan-500/30' : 'bg-gray-100 border-blue-200'
            } border-b px-6 py-3 flex items-center justify-between`}>
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className={`font-mono text-sm ${
                  isDarkMode ? 'text-green-400' : 'text-gray-700'
                }`}>
                  root@bruteshield:~/password-gen
                </span>
              </div>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2 rounded-lg transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30' 
                    : 'bg-gray-800/20 text-gray-800 hover:bg-gray-800/30'
                }`}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
            </div>

            <div className="p-8">
              <div className="space-y-6">
                <div className={`${
                  isDarkMode 
                    ? 'bg-gray-900/50 border-green-500/30' 
                    : 'bg-gray-50 border-green-300'
                } rounded-lg border p-6`}>
                  <div className="flex items-center space-x-4 mb-4">
                    <Terminal className="w-6 h-6 text-green-400" />
                    <span className={`font-mono text-lg font-bold ${
                      isDarkMode ? 'text-green-400' : 'text-green-600'
                    }`}>
                      GENERATED PASSWORD
                    </span>
                    {isGenerating && <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />}
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="flex-1">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full text-xl font-mono ${
                          isDarkMode 
                            ? 'bg-black/50 text-cyan-300 border-cyan-500/30' 
                            : 'bg-white border-blue-300 text-blue-800'
                        } border rounded-lg p-4 outline-none focus:border-cyan-400 transition-colors`}
                        placeholder="[INITIALIZING QUANTUM ENCRYPTION...]"
                      />
                    </div>
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className={`p-3 rounded-lg transition-all duration-300 ${
                        isDarkMode 
                          ? 'text-cyan-400 hover:bg-cyan-500/20' 
                          : 'text-blue-600 hover:bg-blue-100'
                      }`}
                    >
                      {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    onClick={generatePassword}
                    disabled={isGenerating}
                    className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-300 font-mono font-bold ${
                      isGenerating
                        ? 'bg-gray-500/50 cursor-not-allowed text-gray-400'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25'
                    }`}
                  >
                    <RefreshCw className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} />
                    <span>{isGenerating ? 'GEN...' : 'GENERATE'}</span>
                  </button>
                  
                  <button
                    onClick={copyToClipboard}
                    className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-300 font-mono font-bold ${
                      copySuccess 
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                        : 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                    }`}
                  >
                    {copySuccess ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    <span>{copySuccess ? 'COPIED' : 'COPY'}</span>
                  </button>

                  <button
                    onClick={exportPassword}
                    className="flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-300 font-mono font-bold bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg shadow-purple-500/25"
                  >
                    <Download className="w-5 h-5" />
                    <span>EXPORT</span>
                  </button>

                  <button
                    onClick={sharePassword}
                    className="flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-all duration-300 font-mono font-bold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25"
                  >
                    <Share2 className="w-5 h-5" />
                    <span>SHARE</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Security Analysis Dashboard */}
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* Strength Analysis */}
            <div className={`${
              isDarkMode 
                ? 'bg-black/80 border-red-500/50' 
                : 'bg-white/90 border-red-300'
            } backdrop-blur-lg rounded-lg border-2 shadow-2xl p-8`}>
              <div className="flex items-center space-x-3 mb-6">
                <Shield className="w-8 h-8 text-red-400" />
                <h2 className={`text-2xl font-bold font-mono ${
                  isDarkMode ? 'text-red-400' : 'text-red-600'
                }`}>
                  SECURITY ANALYSIS
                </h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-lg font-mono font-bold ${
                      isDarkMode ? 'text-white' : 'text-gray-800'
                    }`}>
                      STATUS: <span style={{ color: strength.color }}>
                        {strength.label}
                      </span>
                    </span>
                    <span className={`text-sm font-mono px-3 py-1 rounded-full ${
                      isDarkMode 
                        ? 'bg-blue-500/20 text-cyan-300 border border-cyan-500/30' 
                        : 'bg-blue-100 text-blue-700 border border-blue-300'
                    }`}>
                      {strength.entropy} BITS
                    </span>
                  </div>
                  <div className={`w-full ${
                    isDarkMode ? 'bg-gray-800' : 'bg-gray-200'
                  } rounded-full h-4 overflow-hidden`}>
                    <div
                      className={`h-4 rounded-full transition-all duration-1000 ease-out bg-gradient-to-r ${strength.gradient}`}
                      style={{ width: `${strengthPercentage}%` }}
                    />
                  </div>
                </div>

                <div className={`${
                  isDarkMode 
                    ? 'bg-gray-900/50 border-yellow-500/30' 
                    : 'bg-yellow-50 border-yellow-300'
                } rounded-lg border p-4`}>
                  <h3 className={`font-mono font-bold text-lg mb-3 ${
                    isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                  }`}>
                    SECURITY RECOMMENDATIONS
                  </h3>
                  <div className="space-y-2">
                    {strength.suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-1 flex-shrink-0" />
                        <span className={`text-sm font-mono ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {suggestion}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Brute Force Analysis */}
            <div className={`${
              isDarkMode 
                ? 'bg-black/80 border-orange-500/50' 
                : 'bg-white/90 border-orange-300'
            } backdrop-blur-lg rounded-lg border-2 shadow-2xl p-8`}>
              <div className="flex items-center space-x-3 mb-6">
                <Cpu className="w-8 h-8 text-orange-400" />
                <h2 className={`text-2xl font-bold font-mono ${
                  isDarkMode ? 'text-orange-400' : 'text-orange-600'
                }`}>
                  BRUTE FORCE ANALYSIS
                </h2>
              </div>
              
              <div className="space-y-6">
                <div className={`${
                  isDarkMode 
                    ? 'bg-gray-900/50 border-red-500/30' 
                    : 'bg-red-50 border-red-300'
                } rounded-lg border p-6 text-center`}>
                  <div className="flex items-center justify-center mb-4">
                    {strength.crackTime.category === 'CRITICAL' ? (
                      <Unlock className="w-12 h-12 text-red-500" />
                    ) : strength.crackTime.category === 'HIGH RISK' ? (
                      <WifiOff className="w-12 h-12 text-orange-500" />
                    ) : (
                      <Lock className="w-12 h-12 text-green-500" />
                    )}
                  </div>
                  <div className={`text-3xl font-mono font-bold mb-2 ${
                    strength.crackTime.category === 'CRITICAL' ? 'text-red-400' :
                    strength.crackTime.category === 'HIGH RISK' ? 'text-orange-400' :
                    'text-green-400'
                  }`}>
                    {strength.crackTime.display}
                  </div>
                  <div className={`text-lg font-mono font-bold ${
                    strength.crackTime.category === 'CRITICAL' ? 'text-red-500' :
                    strength.crackTime.category === 'HIGH RISK' ? 'text-orange-500' :
                    'text-green-500'
                  }`}>
                    {strength.crackTime.category}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className={`${
                    isDarkMode 
                      ? 'bg-gray-900/50 border-cyan-500/30' 
                      : 'bg-cyan-50 border-cyan-300'
                  } rounded-lg border p-4 text-center`}>
                    <div className={`text-2xl font-mono font-bold ${
                      isDarkMode ? 'text-cyan-400' : 'text-cyan-600'
                    }`}>
                      {password.length}
                    </div>
                    <div className={`text-sm font-mono ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      CHARACTERS
                    </div>
                  </div>
                  
                  <div className={`${
                    isDarkMode 
                      ? 'bg-gray-900/50 border-purple-500/30' 
                      : 'bg-purple-50 border-purple-300'
                  } rounded-lg border p-4 text-center`}>
                    <div className={`text-2xl font-mono font-bold ${
                      isDarkMode ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {strength.score}/8
                    </div>
                    <div className={`text-sm font-mono ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      SECURITY SCORE
                    </div>
                  </div>
                </div>

                <div className={`${
                  isDarkMode 
                    ? 'bg-gray-900/50 border-green-500/30' 
                    : 'bg-green-50 border-green-300'
                } rounded-lg border p-4`}>
                  <div className={`text-sm font-mono font-bold mb-2 ${
                    isDarkMode ? 'text-green-400' : 'text-green-600'
                  }`}>
                    THREAT ASSESSMENT
                  </div>
                  <div className={`text-lg font-mono ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Time to crack with modern GPU cluster: <span className="font-bold text-orange-400">
                      {strength.crackTime.display}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Panel */}
          <div className={`${
            isDarkMode 
              ? 'bg-black/80 border-green-500/50' 
              : 'bg-white/90 border-green-300'
          } backdrop-blur-lg rounded-lg border-2 shadow-2xl p-8`}>
            <div className="flex items-center space-x-3 mb-6">
              <Terminal className="w-8 h-8 text-green-400" />
              <h2 className={`text-2xl font-bold font-mono ${
                isDarkMode ? 'text-green-400' : 'text-green-600'
              }`}>
                CONFIGURATION MATRIX
              </h2>
            </div>
            
            <div className="space-y-6">
              <div className={`${
                isDarkMode 
                  ? 'bg-gray-900/50 border-blue-500/30' 
                  : 'bg-blue-50 border-blue-300'
              } rounded-lg border p-6`}>
                <label className={`block text-lg font-mono font-bold mb-4 ${
                  isDarkMode ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  PASSWORD LENGTH: {options.length}
                </label>
                <input
                  type="range"
                  min="8"
                  max="128"
                  value={options.length}
                  onChange={(e) => setOptions({...options, length: parseInt(e.target.value)})}
                  className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #00ff88 0%, #00dd77 ${((options.length - 8) / (128 - 8)) * 100}%, #374151 ${((options.length - 8) / (128 - 8)) * 100}%, #374151 100%)`
                  }}
                />
                <div className="flex justify-between text-sm font-mono text-gray-500 mt-2">
                  <span>8</span>
                  <span>128</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {[
                    { key: 'includeUppercase', label: 'UPPERCASE [A-Z]', color: 'from-red-500 to-pink-500' },
                    { key: 'includeLowercase', label: 'LOWERCASE [a-z]', color: 'from-blue-500 to-cyan-500' },
                    { key: 'includeNumbers', label: 'NUMERIC [0-9]', color: 'from-green-500 to-emerald-500' },
                  ].map(({key, label, color}) => (
                    <label key={key} className={`flex items-center space-x-4 p-4 rounded-lg transition-all duration-300 cursor-pointer font-mono ${
                      options[key as keyof PasswordOptions] 
                        ? `bg-gradient-to-r ${color} bg-opacity-20 border-2 border-current shadow-lg` 
                        : `${isDarkMode ? 'bg-gray-800/50 border-gray-600' : 'bg-gray-50 border-gray-300'} border-2 hover:bg-opacity-80`
                    }`}>
                      <input
                        type="checkbox"
                        checked={options[key as keyof PasswordOptions] as boolean}
                        onChange={(e) => setOptions({...options, [key]: e.target.checked})}
                        className="w-5 h-5 text-green-500 rounded focus:ring-green-400 focus:ring-2"
                      />
                      <span className={`font-bold ${
                        options[key as keyof PasswordOptions] 
                          ? 'text-white' 
                          : isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>{label}</span>
                    </label>
                  ))}
                </div>
                
                <div className="space-y-4">
                  {[
                    { key: 'includeSymbols', label: 'SYMBOLS [!@#$%^&*]', color: 'from-purple-500 to-indigo-500' },
                    { key: 'excludeSimilar', label: 'EXCLUDE SIMILAR [il1Lo0O]', color: 'from-orange-500 to-red-500' },
                  ].map(({key, label, color}) => (
                    <label key={key} className={`flex items-center space-x-4 p-4 rounded-lg transition-all duration-300 cursor-pointer font-mono ${
                      options[key as keyof PasswordOptions] 
                        ? `bg-gradient-to-r ${color} bg-opacity-20 border-2 border-current shadow-lg` 
                        : `${isDarkMode ? 'bg-gray-800/50 border-gray-600' : 'bg-gray-50 border-gray-300'} border-2 hover:bg-opacity-80`
                    }`}>
                      <input
                        type="checkbox"
                        checked={options[key as keyof PasswordOptions] as boolean}
                        onChange={(e) => setOptions({...options, [key]: e.target.checked})}
                        className="w-5 h-5 text-green-500 rounded focus:ring-green-400 focus:ring-2"
                      />
                      <span className={`font-bold ${
                        options[key as keyof PasswordOptions] 
                          ? 'text-white' 
                          : isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Password History Log */}
          {passwordHistory.length > 0 && (
            <div className={`${
              isDarkMode 
                ? 'bg-black/80 border-purple-500/50' 
                : 'bg-white/90 border-purple-300'
            } backdrop-blur-lg rounded-lg border-2 shadow-2xl p-8`}>
              <div className="flex items-center space-x-3 mb-6">
                <Wifi className="w-8 h-8 text-purple-400" />
                <h2 className={`text-2xl font-bold font-mono ${
                  isDarkMode ? 'text-purple-400' : 'text-purple-600'
                }`}>
                  GENERATION LOG
                </h2>
              </div>
              <div className="space-y-3">
                {passwordHistory.slice(0, 5).map((pwd, index) => (
                  <div key={index} className={`${
                    isDarkMode 
                      ? 'bg-gray-900/50 border-gray-600' 
                      : 'bg-gray-50 border-gray-300'
                  } p-4 rounded-lg flex items-center justify-between border transition-all duration-300 hover:scale-[1.02]`}>
                    <span className={`font-mono text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      [{index + 1}] {showPassword ? pwd : '•'.repeat(pwd.length)}
                    </span>
                    <button
                      onClick={() => navigator.clipboard.writeText(pwd)}
                      className={`p-2 rounded-lg transition-all duration-300 ${
                        isDarkMode 
                          ? 'text-cyan-400 hover:bg-cyan-500/20' 
                          : 'text-blue-500 hover:bg-blue-100'
                      }`}
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PasswordGenerator;