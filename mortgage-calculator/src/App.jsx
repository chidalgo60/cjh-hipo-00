import { useState } from 'react'
import './App.css'
import InputForm from './components/InputForm'
import SummaryCards from './components/SummaryCards'
import AmortizationTable from './components/AmortizationTable'
import AmortizationCharts from './components/AmortizationCharts'
import ScenarioComparer from './components/ScenarioComparer'
import { generateSchedule } from './utils/calculator'

function App() {
  const [result, setResult] = useState(null);
  const [baseParams, setBaseParams] = useState(null);

  const handleCalculate = (params) => {
    try {
      const scheduleResult = generateSchedule({
        balance: params.balance,
        annualRate: params.annualRate,
        monthlyPayment: params.monthlyPayment,
        extraAmount: params.extraAmount,
        extraFrequency: params.extraFrequency,
        startDate: params.startDate,
        applyExtraBefore: params.applyExtraBefore,
        targetMonths: params.targetMonths
      });
      
      setResult(scheduleResult);
      setBaseParams(params);
    } catch (error) {
      console.error('Error calculating schedule:', error);
      alert('Error al calcular la amortización. Por favor verifica los datos ingresados.');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Calculadora de Amortización Hipotecaria</h1>
        <p>Explora planes de pago y optimiza tu hipoteca con pagos extra</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <InputForm onCalculate={handleCalculate} />
        </div>

        <div className="right-panel">
          {result ? (
            <>
              <SummaryCards indicators={result.indicators} />
              <AmortizationCharts schedule={result.schedule} />
              <AmortizationTable schedule={result.schedule} />
              <ScenarioComparer baseParams={baseParams} />
            </>
          ) : (
            <div className="welcome-message">
              <h2>Bienvenido</h2>
              <p>Ingresa los parámetros de tu préstamo en el panel izquierdo para ver:</p>
              <ul>
                <li>Tabla de amortización detallada mes a mes</li>
                <li>Gráficos interactivos de balance y pagos acumulados</li>
                <li>Resumen financiero con indicadores clave</li>
                <li>Comparador de escenarios con diferentes pagos extra</li>
              </ul>
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>© 2026 Calculadora de Amortización Hipotecaria</p>
      </footer>
    </div>
  )
}

export default App
