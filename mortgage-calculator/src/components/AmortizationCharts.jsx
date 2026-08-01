import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { formatCurrency } from '../utils/calculator';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AmortizationCharts = ({ schedule }) => {
  if (!schedule || schedule.length === 0) {
    return null;
  }

  // Prepare data for balance over time chart
  const balanceData = {
    labels: schedule.map((row, index) => `Mes ${index + 1}`),
    datasets: [
      {
        label: 'Balance Restante',
        data: schedule.map(row => row.balance),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        fill: true,
        tension: 0.1,
        pointRadius: schedule.length > 100 ? 0 : 3,
        pointHoverRadius: 6
      }
    ]
  };

  // Mark months with extra payments
  const extraPaymentMonths = schedule
    .filter(row => row.extra > 0)
    .map(row => row.month - 1); // -1 for zero-based index

  // Prepare data for interest vs principal accumulated
  let accumulatedInterest = 0;
  let accumulatedPrincipal = 0;

  const accumulatedData = {
    labels: schedule.map((row, index) => `Mes ${index + 1}`),
    datasets: [
      {
        label: 'Interés Acumulado',
        data: schedule.map(row => {
          accumulatedInterest += row.interest;
          return accumulatedInterest;
        }),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        fill: true,
        tension: 0.1
      },
      {
        label: 'Capital Acumulado',
        data: schedule.map(row => {
          accumulatedPrincipal += row.principal;
          return accumulatedPrincipal;
        }),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        fill: true,
        tension: 0.1
      }
    ]
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += formatCurrency(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value.toLocaleString();
          }
        }
      },
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          autoSkip: true,
          maxTicksLimit: 12
        }
      }
    }
  };

  return (
    <div className="charts-container">
      <div className="chart-wrapper">
        <h3>Balance vs Tiempo</h3>
        <div className="chart">
          <Line 
            data={balanceData} 
            options={{
              ...commonOptions,
              plugins: {
                ...commonOptions.plugins,
                annotation: extraPaymentMonths.length > 0 ? {
                  annotations: extraPaymentMonths.map(month => ({
                    type: 'line',
                    xMin: month,
                    xMax: month,
                    borderColor: 'rgba(255, 99, 132, 0.5)',
                    borderWidth: 1,
                    borderDash: [5, 5]
                  }))
                } : {}
              }
            }} 
          />
        </div>
        {extraPaymentMonths.length > 0 && (
          <p className="chart-note">
            Las líneas punteadas indican meses con pagos extra aplicados.
          </p>
        )}
      </div>

      <div className="chart-wrapper">
        <h3>Interés Acumulado vs Capital Acumulado</h3>
        <div className="chart">
          <Line data={accumulatedData} options={commonOptions} />
        </div>
      </div>
    </div>
  );
};

export default AmortizationCharts;
