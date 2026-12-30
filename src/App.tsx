import {useState, useEffect } from 'react'
import {Calculator, Plus, Trash2, Fuel, Map, Gauge} from 'lucide-react'
import './App.css'
import ThemeToggle from './ThemeToggle'

type Result = {
  id: number;
  name: string;
  price: string;
  liters: number;
  totalCost: number;
};

type Grade = {
  id: number;
  name: string;
  price: string;
};

// Initialize and load saved parameters
const saved = localStorage.getItem('fuelCalculatorSettings');
const defaults: {
  rememberSettings: boolean;
  efficiency: string;
  efficiencyUnit: string;
  fuelGrades: Grade[];
} = {
  rememberSettings: false,
  efficiency: '',
  efficiencyUnit: 'l/100km',
  fuelGrades: [
    {id: 1, name: '95 Unleaded', price: ''},
    {id: 2, name: '98 Unleaded', price: ''},
  ]
};
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    defaults.rememberSettings = true;
    if (parsed.efficiency !== undefined) defaults.efficiency = parsed.efficiency;
    if (parsed.efficiencyUnit) defaults.efficiencyUnit = parsed.efficiencyUnit;
    if (parsed.fuelGrades) defaults.fuelGrades = parsed.fuelGrades;
  } catch (e) {
    console.error("Failed to parse stored parameters", e);
  }
}

function App() {

  const [distance, setDistance] = useState<string>('');
  const [isRoundtrip, setIsRoundtrip] = useState(false);
  const [efficiency, setEfficiency] = useState(defaults.efficiency);
  const [efficiencyUnit, setEfficiencyUnit] = useState(defaults.efficiencyUnit);
  const [fuelGrades, setFuelGrades] = useState(defaults.fuelGrades);
  const [rememberSettings, setRememberSettings] = useState(defaults.rememberSettings);

  // Save or clear settings based on the user's toggle state
  useEffect(() => {
    if (rememberSettings) {
      localStorage.setItem('fuelCalculatorSettings', JSON.stringify({
        efficiency,
        efficiencyUnit,
        fuelGrades
      }));
    } else {
      localStorage.removeItem('fuelCalculatorSettings');
    }
  }, [rememberSettings, efficiency, efficiencyUnit, fuelGrades]);

  let results: Result[] = [];
  if (distance && efficiency) {
    let litersNeeded = 0;
    const dist = parseFloat(distance);
    const actualDist = isRoundtrip && dist > 0 ? dist * 2 : dist;
    const eff = parseFloat(efficiency);

    if (actualDist > 0 && eff > 0) {
      if (efficiencyUnit === 'km/l') {
        litersNeeded = actualDist / eff;
      } else if (efficiencyUnit === 'l/100km') {
        litersNeeded = (actualDist / 100) * eff;
      }
    }
  
    results = fuelGrades
      .filter(grade => parseFloat(grade.price) > 0)
      .map(grade => ({
        ...grade,
        liters: litersNeeded,
        totalCost: litersNeeded * (parseFloat(grade.price) || 0)
      }));
  }

  const handleUnitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newUnit = e.target.value;
    const eff = parseFloat(efficiency);
    if (newUnit !== efficiencyUnit && efficiency !== '' && eff > 0) {
      // The conversion formula works identically in both directions!
      const convertedEff = 100 / eff;
      setEfficiency((Math.round(convertedEff * 10) / 10).toString());
    }
    setEfficiencyUnit(newUnit);
  };

  const updateFuelGrade = (id: number, field: string, value: string | number) => {
    setFuelGrades(fuelGrades.map(grade =>
      grade.id === id ? {...grade, [field]: value} : grade
    ));
  };

  const addFuelGrade = () => {
    const newId = fuelGrades.length > 0 ? Math.max(...fuelGrades.map(f => f.id)) + 1 : 1;
    setFuelGrades([...fuelGrades, {id: newId, name: `Fuel Grade ${newId}`, price: ''}]);
  };

  const removeFuelGrade = (id: number) => {
    if (fuelGrades.length > 1) {
      setFuelGrades(fuelGrades.filter(grade => grade.id !== id));
    }
  };

  const inputProps = {
    enterKeyHint: 'done' as const,
    // Selects the texts on focus
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      e.target.select();
    },
    // Blurs the input field on enter key
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') (e.target as HTMLElement).blur();
    },
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Sits in the top page margin */}
        <div className="flex justify-end -mt-3 md:-mt-6 mb-1 md:mb-2">
          <ThemeToggle />
        </div>

        <header className="bg-purple-700 dark:bg-purple-900 text-white p-4 sm:p-6 rounded-2xl shadow-md flex items-center space-x-4 space-y-1 flex-wrap">
          <div className="flex items-center space-x-4">
            <div className="bg-purple-600 dark:bg-purple-800 p-2 sm:p-4 rounded-full">
              <Calculator size={32} />
            </div>
            <div className="shrink-0">
              <h1 className="text-2xl font-bold">Fuel Cost Calculator</h1>
            </div>
          </div>
          <div className="flex grow justify-end px-2">
            <label className="flex items-center gap-2 text-sm text-slate-200 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={rememberSettings}
                onChange={(e) => setRememberSettings(e.target.checked)}
                className="accent-pink-500 w-4 h-4 rounded cursor-pointer"
              />
              Remember settings between sessions
            </label>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-4 order-2 sm:order-1">
            <h2 className="text-lg font-semibold border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center gap-2 text-purple-900 dark:text-purple-200">
              <Map className="w-5 h-5" /> Primary Parameters
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Trip Distance (km)</label>
                  <label className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isRoundtrip}
                      onChange={(e) => setIsRoundtrip(e.target.checked)}
                      className="accent-pink-500 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                    />
                    Roundtrip
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    {...inputProps}
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-medium">
                    km
                  </span>
                </div>
                {/* Quick-Adjust Buttons for Distance */}
                <div className="flex gap-2 mt-2">
                  {[-10, -1, 1, 10].map((val) => (
                    <button
                      key={`dist-${val}`}
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        const current = parseFloat(distance) || 0;
                        setDistance(Math.max(0, current + val).toString());
                      }}
                      className="flex-1 bg-purple-100 dark:bg-purple-900/50 hover:bg-purple-200 dark:hover:bg-purple-800/60 active:bg-purple-300 dark:active:bg-purple-700/70 text-purple-700 dark:text-purple-300 font-semibold py-3 md:py-1 rounded-xl transition-colors touch-manipulation text-sm cursor-pointer"
                    >
                      {val > 0 ? `+${val}` : val}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Gauge className="w-4 h-4" /> Efficiency
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={efficiency}
                    onChange={(e) => setEfficiency(e.target.value)}
                    {...inputProps}
                    className="flex-1 min-w-1/2 px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none"
                  />
                  <select
                    value={efficiencyUnit}
                    onChange={handleUnitChange}
                    className="flex-none bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none cursor-pointer"
                  >
                    <option value="l/100km">L / 100km</option>
                    <option value="km/l">km / L</option>
                  </select>
                </div>
              </div>
              {/* Quick-Adjust Buttons for Efficiency */}
              <div className="flex gap-2 mt-2">
                {[-1, -0.1, 0.1, 1].map((val) => (
                  <button
                    key={`eff-${val}`}
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      const current = parseFloat(efficiency) || 0;
                      // Applying toFixed(1) to avoid floating point math anomalies
                      setEfficiency(Math.max(0, parseFloat((current + val).toFixed(1))).toString());
                    }}
                    className="flex-1 bg-purple-100 dark:bg-purple-900/50 hover:bg-purple-200 dark:hover:bg-purple-800/60 active:bg-purple-300 dark:active:bg-purple-700/70 text-purple-700 dark:text-purple-300 font-semibold py-3 md:py-1 rounded-xl transition-colors touch-manipulation text-sm cursor-pointer"
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 space-y-4 order-1 sm:order-2">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-purple-900 dark:text-purple-200">
                <Fuel className="w-5 h-5" /> Fuel Grades
              </h2>
              <button
                onClick={addFuelGrade}
                className="text-sm flex items-center gap-1 text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Grade
              </button>
            </div>
            <div className="space-y-3 max-h-120 overflow-y-auto">
              {fuelGrades.map(grade => (
                <div key={grade.id} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-2">
                  <div className="flex-1 space-y-2">
                    <input
                      type="text" value={grade.name}
                      onChange={(e) => updateFuelGrade(grade.id, 'name', e.target.value)}
                      {...inputProps}
                      className="w-full text-sm p-1 border-b border-slate-200 dark:border-slate-700 bg-transparent outline-none focus:border-purple-500"
                    />
                    <div className="flex items-center text-sm">
                      <span className="mr-1 text-slate-500 dark:text-slate-400">NT$</span>
                      <input
                        type="number" step="0.1" value={grade.price}
                        onChange={(e) => updateFuelGrade(grade.id, 'price', e.target.value)}
                        {...inputProps}
                        className="w-20 p-1 border-b border-slate-200 dark:border-slate-700 bg-transparent outline-none focus:border-purple-500"
                      />
                      <span className="ml-1 text-slate-500 dark:text-slate-400">/ L</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFuelGrade(grade.id)}
                    disabled={fuelGrades.length === 1}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${fuelGrades.length === 1
                        ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                        : 'text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50'
                      }`}
                    title="Remove fuel grade"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-950/40 p-3 md:p-6 rounded-2xl border border-purple-100 dark:border-purple-900">
          <h2 className="text-xl font-bold text-purple-900 dark:text-purple-200 mb-4">Calculated Projections</h2>
          {(parseFloat(distance) <= 0 || parseFloat(efficiency) <= 0 || isNaN(parseFloat(distance)) || isNaN(parseFloat(efficiency)))
            ? (
              <div className="text-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl mt-4 text-purple-800 dark:text-purple-200 text-sm">
                * Awaiting valid inputs for distance and efficiency.
              </div>
            ) : results.length === 0 ? (
              <div className="text-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl mt-4 text-purple-800 dark:text-purple-200 text-sm">
                * Enter a price for at least one fuel grade.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-4">
                {results.map(res => (
                  <div key={`result-${res.id}`} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-purple-100 dark:border-purple-900 relative overflow-hidden group hover:border-purple-300 dark:hover:border-purple-600 transition-colors">
                    <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate pr-4">{res.name || 'Unnamed Grade'}</h3>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">@ NT$ {Number(res.price).toFixed(2)} / L</div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Fuel Required:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">{res.liters > 0 ? res.liters.toFixed(2) : '0.00'} L</span>
                      </div>
                      <div className="flex justify-between items-end pt-2 border-t border-slate-100 dark:border-slate-700 mt-2">
                        <span className="text-slate-600 dark:text-slate-300 font-medium">Estimated Cost:</span>
                        <span className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                          NT$ {Math.ceil(Number(res.totalCost.toFixed(6))).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default App
