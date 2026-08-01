import { formatCurrency } from '../utils/calculator';

const SummaryCards = ({ indicators }) => {
  if (!indicators) return null;

  const cards = [
    {
      title: 'Meses hasta saldar',
      value: indicators.monthsToPayOff,
      subtitle: `${Math.floor(indicators.monthsToPayOff / 12)} años ${indicators.monthsToPayOff % 12} meses`
    },
    {
      title: 'Total Pagado',
      value: formatCurrency(indicators.totalPaid),
      subtitle: `Capital: ${formatCurrency(indicators.totalPrincipal)}`
    },
    {
      title: 'Intereses Totales',
      value: formatCurrency(indicators.totalInterest),
      subtitle: indicators.interestSaved > 0 
        ? `Ahorro: ${formatCurrency(indicators.interestSaved)}` 
        : 'Sin ahorro'
    },
    {
      title: 'Pago Extra Total',
      value: formatCurrency(indicators.totalExtra),
      subtitle: indicators.effectivePayment 
        ? `Pago mensual: ${formatCurrency(indicators.effectivePayment)}` 
        : ''
    }
  ];

  return (
    <div className="summary-cards">
      {cards.map((card, index) => (
        <div key={index} className="summary-card">
          <h3>{card.title}</h3>
          <p className="value">{card.value}</p>
          {card.subtitle && <p className="subtitle">{card.subtitle}</p>}
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;
