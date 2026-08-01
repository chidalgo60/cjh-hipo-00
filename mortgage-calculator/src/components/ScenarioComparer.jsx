import { useState } from 'react';
import { compareScenarios, formatCurrency } from '../utils/calculator';

const ScenarioComparer = ({ baseParams }) => {
  const [scenarios, setScenarios] = useState([
    { name: 'Sin Extra', extraAmount: 0, extraFrequency: 'monthly' },
    { name: 'Extra Mensual $500', extraAmount: 500, extraFrequency: 'monthly' },
    { name: 'Extra Anual $6000', extraAmount: 6000, extraFrequency: 'annual' }
  ]);
  
  const [comparisonResults, setComparisonResults] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  const handleCompare = () => {
    const results = compareScenarios(baseParams, scenarios);
    setComparisonResults(results);
    setShowComparison(true);
  };

  if (!baseParams) return null;

  return (
    <div className="scenario-comparer">
      <h2>Comparador de Escenarios</h2>
      
      <div className="scenario-list">
        {scenarios.map((scenario, index) => (
          <div key={index} className="scenario-item">
            <span className="scenario-name">{scenario.name}</span>
            <span className="scenario-details">
              {scenario.extraAmount > 0 
                ? `${formatCurrency(scenario.extraAmount)} ${scenario.extraFrequency === 'monthly' ? 'mensual' : 'anual'}`
                : 'Sin pagos extra'}
            </span>
          </div>
        ))}
      </div>

      <button onClick={handleCompare} className="btn-primary">
        Comparar Escenarios
      </button>

      {showComparison && comparisonResults.length > 0 && (
        <div className="comparison-results">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Escenario</th>
                <th>Meses hasta saldar</th>
                <th>Total Pagado</th>
                <th>Intereses Totales</th>
                <th>Ahorro en Intereses</th>
              </tr>
            </thead>
            <tbody>
              {comparisonResults.map((result, index) => (
                <tr key={index}>
                  <td>{result.name}</td>
                  <td>{result.monthsToPayOff}</td>
                  <td>{formatCurrency(result.totalPaid)}</td>
                  <td>{formatCurrency(result.totalInterest)}</td>
                  <td>
                    {index === 0 
                      ? '-' 
                      : formatCurrency(Math.max(0, comparisonResults[0].totalInterest - result.totalInterest))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="comparison-note">
            <p>El primer escenario (Sin Extra) se usa como referencia para calcular el ahorro en intereses.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioComparer;
