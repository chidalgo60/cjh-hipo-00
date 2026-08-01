import { useState, useMemo } from 'react';
import { formatCurrency, exportToCSV, downloadFile, copyToClipboard } from '../utils/calculator';

const AmortizationTable = ({ schedule }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(20);
  const [showExtraColumn, setShowExtraColumn] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  // Filter schedule based on search term
  const filteredSchedule = useMemo(() => {
    if (!searchTerm) return schedule;
    return schedule.filter(row => 
      row.month.toString().includes(searchTerm) ||
      row.date.toISOString().includes(searchTerm)
    );
  }, [schedule, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredSchedule.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentRows = filteredSchedule.slice(startIndex, endIndex);

  const handleExportCSV = () => {
    const csv = exportToCSV(schedule);
    downloadFile(csv, 'amortizacion.csv', 'text/csv');
  };

  const handleCopyToClipboard = async () => {
    const csv = exportToCSV(schedule);
    const success = await copyToClipboard(csv);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (!schedule || schedule.length === 0) {
    return null;
  }

  return (
    <div className="amortization-table-container">
      <div className="table-controls">
        <h2>Tabla de Amortización</h2>
        <div className="table-actions">
          <input
            type="text"
            placeholder="Buscar por mes o fecha..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
          
          <label className="toggle-column">
            <input
              type="checkbox"
              checked={showExtraColumn}
              onChange={() => setShowExtraColumn(!showExtraColumn)}
            />
            Mostrar Pago Extra
          </label>

          <button onClick={handleExportCSV} className="btn-secondary">
            Descargar CSV
          </button>
          
          <button onClick={handleCopyToClipboard} className="btn-secondary">
            {copied ? '¡Copiado!' : 'Copiar'}
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="amortization-table">
          <thead>
            <tr>
              <th>Mes</th>
              <th>Fecha</th>
              <th>Pago Total</th>
              <th>Interés</th>
              <th>Capital</th>
              {showExtraColumn && <th>Pago Extra</th>}
              <th>Balance Restante</th>
            </tr>
          </thead>
          <tbody>
            {currentRows.map((row, index) => (
              <tr 
                key={index}
                className={row.isNegativeAmortization ? 'negative-amortization' : ''}
              >
                <td>{row.month}</td>
                <td>{row.date.toLocaleDateString('es-ES')}</td>
                <td>{formatCurrency(row.payment)}</td>
                <td>{formatCurrency(row.interest)}</td>
                <td>{formatCurrency(row.principal)}</td>
                {showExtraColumn && <td>{formatCurrency(row.extra)}</td>}
                <td>{formatCurrency(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredSchedule.length === 0 && (
        <p className="no-results">No se encontraron resultados para "{searchTerm}"</p>
      )}

      <div className="pagination">
        <button 
          onClick={() => goToPage(currentPage - 1)} 
          disabled={currentPage === 1}
          className="btn-pagination"
        >
          Anterior
        </button>
        
        <span className="page-info">
          Página {currentPage} de {totalPages}
        </span>
        
        <button 
          onClick={() => goToPage(currentPage + 1)} 
          disabled={currentPage === totalPages}
          className="btn-pagination"
        >
          Siguiente
        </button>
      </div>

      {schedule.some(row => row.isNegativeAmortization) && (
        <div className="warning-message">
          ⚠️ Advertencia: Algunos meses tienen amortización negativa (el pago no cubre los intereses).
        </div>
      )}
    </div>
  );
};

export default AmortizationTable;
