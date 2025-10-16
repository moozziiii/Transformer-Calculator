
import React, { useState, useMemo } from 'react';

// --- Type Definitions ---
type Phase = '1' | '3';
interface CalculationResult {
  hvCurrent: string | null;
  lvCurrent: string | null;
}

// --- Constants ---
const LV_VOLTAGE_OPTIONS: { [key in Phase]: number[] } = {
  '1': [220, 230, 240],
  '3': [220, 380, 400, 416],
};

const HV_VOLTAGE_OPTIONS: { [key in Phase]: number[] } = {
  '1': [11000, 22000, 33000],
  '3': [11000, 22000, 33000],
};

const SQRT_3 = Math.sqrt(3);

// --- Helper Components (Defined outside the main component) ---

const Header: React.FC = () => (
  <header className="text-center mb-6">
    <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400">
      โปรแกรมคำนวณ
      <br />
      กระแสหม้อแปลงไฟฟ้า
    </h1>
    <p className="text-gray-400 mt-2">
      คำนวณกระแสไฟฟ้าด้านแรงสูง (HV) และแรงต่ำ (LV)
    </p>
  </header>
);

interface ResultDisplayProps {
  results: CalculationResult;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ results }) => {
  if (!results.hvCurrent && !results.lvCurrent) {
    return null;
  }

  return (
    <div className="mt-8 p-6 bg-gray-900 rounded-lg animate-fade-in">
      <h2 className="text-2xl font-semibold text-white mb-4 text-center">ผลการคำนวณ</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
        <div className="p-4 bg-gray-700 rounded-md">
          <h3 className="text-sm font-medium text-gray-400">กระแส Full Load ด้าน HV</h3>
          <p className="text-3xl font-bold text-cyan-400 mt-1">{results.hvCurrent || 'N/A'} <span className="text-lg text-gray-300">A</span></p>
        </div>
        <div className="p-4 bg-gray-700 rounded-md">
          <h3 className="text-sm font-medium text-gray-400">กระแส Full Load ด้าน LV</h3>
          <p className="text-3xl font-bold text-green-400 mt-1">{results.lvCurrent || 'N/A'} <span className="text-lg text-gray-300">A</span></p>
        </div>
      </div>
    </div>
  );
};

// --- Main Application Component ---

const App: React.FC = () => {
  const [kva, setKva] = useState<string>('100');
  const [phase, setPhase] = useState<Phase>('3');
  
  // Memoize default voltages to avoid re-calculating them on every render
  const defaultLvVoltage = useMemo(() => LV_VOLTAGE_OPTIONS[phase][phase === '3' ? 2 : 0].toString(), [phase]);
  const defaultHvVoltage = useMemo(() => HV_VOLTAGE_OPTIONS[phase][1].toString(), [phase]);

  const [lvVoltage, setLvVoltage] = useState<string>(defaultLvVoltage);
  const [hvVoltage, setHvVoltage] = useState<string>(defaultHvVoltage);

  const [results, setResults] = useState<CalculationResult>({ hvCurrent: null, lvCurrent: null });
  const [error, setError] = useState<string>('');

  const handlePhaseChange = (newPhase: Phase) => {
    setPhase(newPhase);
    // Reset voltages to sensible defaults for the new phase
    setLvVoltage(LV_VOLTAGE_OPTIONS[newPhase][newPhase === '3' ? 2 : 0].toString());
    setHvVoltage(HV_VOLTAGE_OPTIONS[newPhase][1].toString());
    setResults({ hvCurrent: null, lvCurrent: null }); // Clear results on phase change
    setError('');
  };

  const handleCalculate = () => {
    const kvaNum = parseFloat(kva);
    const lvVoltageNum = parseInt(lvVoltage, 10);
    const hvVoltageNum = parseInt(hvVoltage, 10);

    if (isNaN(kvaNum) || kvaNum <= 0) {
      setError('กรุณาป้อนขนาดหม้อแปลง (kVA) ให้ถูกต้อง');
      setResults({ hvCurrent: null, lvCurrent: null });
      return;
    }

    if (isNaN(lvVoltageNum) || isNaN(hvVoltageNum)) {
        setError('กรุณาเลือกแรงดันไฟฟ้า');
        setResults({ hvCurrent: null, lvCurrent: null });
        return;
    }
    
    setError('');

    let hvCurrent: number;
    let lvCurrent: number;

    if (phase === '1') {
      hvCurrent = (kvaNum * 1000) / hvVoltageNum;
      lvCurrent = (kvaNum * 1000) / lvVoltageNum;
    } else { // phase === '3'
      hvCurrent = (kvaNum * 1000) / (hvVoltageNum * SQRT_3);
      lvCurrent = (kvaNum * 1000) / (lvVoltageNum * SQRT_3);
    }

    setResults({
      hvCurrent: hvCurrent.toFixed(2),
      lvCurrent: lvCurrent.toFixed(2),
    });
  };
  
  // Automatically calculate on first load
  React.useEffect(() => {
    handleCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto bg-gray-800 rounded-xl shadow-2xl shadow-cyan-500/10 p-6 sm:p-8">
        <Header />

        <div className="space-y-6">
          {/* Phase Selection */}
          <div className="grid grid-cols-2 gap-4">
            {(['3', '1'] as Phase[]).map(p => (
              <button
                key={p}
                onClick={() => handlePhaseChange(p)}
                className={`p-4 rounded-lg text-center font-semibold transition-all duration-300 ${
                  phase === p
                    ? 'bg-cyan-500 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {p} เฟส
              </button>
            ))}
          </div>

          {/* KVA Input */}
          <div>
            <label htmlFor="kva" className="block text-sm font-medium text-gray-300 mb-2">
              ขนาดหม้อแปลง (kVA)
            </label>
            <input
              type="number"
              id="kva"
              value={kva}
              onChange={(e) => setKva(e.target.value)}
              placeholder="เช่น 100"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            />
          </div>

          {/* Voltage Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hv-voltage" className="block text-sm font-medium text-gray-300 mb-2">
                แรงดันด้านแรงสูง (HV)
              </label>
              <select
                id="hv-voltage"
                value={hvVoltage}
                onChange={(e) => setLvVoltage(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
              >
                {HV_VOLTAGE_OPTIONS[phase].map(v => (
                  <option key={v} value={v}>{v.toLocaleString()} V</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lv-voltage" className="block text-sm font-medium text-gray-300 mb-2">
                แรงดันด้านแรงต่ำ (LV)
              </label>
              <select
                id="lv-voltage"
                value={lvVoltage}
                onChange={(e) => setLvVoltage(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
              >
                {LV_VOLTAGE_OPTIONS[phase].map(v => (
                  <option key={v} value={v}>{v.toLocaleString()} V</option>
                ))}
              </select>
            </div>
          </div>
          
          {error && <p className="text-red-400 text-center">{error}</p>}

          {/* Calculate Button */}
          <div>
            <button
              onClick={handleCalculate}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-cyan-500/50"
            >
              คำนวณ
            </button>
          </div>
        </div>

        <ResultDisplay results={results} />
      </div>
    </div>
  );
};

export default App;
