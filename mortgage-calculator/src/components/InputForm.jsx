import { useState, useEffect } from 'react';
import { validateInputs } from '../utils/calculator';

const InputForm = ({ onCalculate, initialData }) => {
  const [formData, setFormData] = useState({
    balance: initialData?.balance || '',
    annualRate: initialData?.annualRate || '',
    monthlyPayment: initialData?.monthlyPayment || '',
    remainingTime: initialData?.remainingTime || '',
    timeUnit: initialData?.timeUnit || 'months',
    extraAmount: initialData?.extraAmount || '',
    extraFrequency: initialData?.extraFrequency || 'monthly',
    targetMonths: initialData?.targetMonths || '',
    startDate: initialData?.startDate || new Date().toISOString().split('T')[0],
    applyExtraBefore: initialData?.applyExtraBefore || false
  });
  
  const [errors, setErrors] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert and validate data
    const params = {
      balance: parseFloat(formData.balance) || 0,
      annualRate: parseFloat(formData.annualRate) || 0,
      monthlyPayment: parseFloat(formData.monthlyPayment) || 0,
      remainingTime: formData.timeUnit === 'years' 
        ? parseFloat(formData.remainingTime) * 12 
        : parseFloat(formData.remainingTime) || 0,
      extraAmount: parseFloat(formData.extraAmount) || 0,
      extraFrequency: formData.extraFrequency,
      targetMonths: parseFloat(formData.targetMonths) || null,
      startDate: new Date(formData.startDate),
      applyExtraBefore: formData.applyExtraBefore
    };

    // Calculate monthly payment if not provided
    if (!params.monthlyPayment && params.remainingTime > 0) {
      const monthlyRate = params.annualRate / 100 / 12;
      if (monthlyRate === 0) {
        params.monthlyPayment = params.balance / params.remainingTime;
      } else {
        const factor = Math.pow(1 + monthlyRate, params.remainingTime);
        params.monthlyPayment = params.balance * (monthlyRate * factor) / (factor - 1);
      }
    }

    const validation = validateInputs(params);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    onCalculate(params);
  };

  const handleReset = () => {
    setFormData({
      balance: '',
      annualRate: '',
      monthlyPayment: '',
      remainingTime: '',
      timeUnit: 'months',
      extraAmount: '',
      extraFrequency: 'monthly',
      targetMonths: '',
      startDate: new Date().toISOString().split('T')[0],
      applyExtraBefore: false
    });
    setErrors([]);
  };

  return (
    <form onSubmit={handleSubmit} className="input-form">
      <h2>Parámetros del Préstamo</h2>
      
      {errors.length > 0 && (
        <div className="error-messages">
          {errors.map((error, index) => (
            <p key={index} className="error">{error}</p>
          ))}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="balance">Balance Actual ($)</label>
        <input
          type="number"
          id="balance"
          name="balance"
          value={formData.balance}
          onChange={handleChange}
          placeholder="Ej: 82411.67"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="annualRate">Tasa Anual (%)</label>
        <input
          type="number"
          id="annualRate"
          name="annualRate"
          value={formData.annualRate}
          onChange={handleChange}
          placeholder="Ej: 5.375"
          step="0.001"
          min="0"
          max="30"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="monthlyPayment">Pago Mensual ($)</label>
          <input
            type="number"
            id="monthlyPayment"
            name="monthlyPayment"
            value={formData.monthlyPayment}
            onChange={handleChange}
            placeholder="Opcional"
            step="0.01"
            min="0"
          />
          <small>Dejar vacío para calcular automáticamente</small>
        </div>

        <div className="form-group">
          <label htmlFor="remainingTime">Tiempo Restante</label>
          <div className="input-with-select">
            <input
              type="number"
              id="remainingTime"
              name="remainingTime"
              value={formData.remainingTime}
              onChange={handleChange}
              placeholder="Ej: 162"
              step="1"
              min="0"
            />
            <select
              name="timeUnit"
              value={formData.timeUnit}
              onChange={handleChange}
            >
              <option value="months">Meses</option>
              <option value="years">Años</option>
            </select>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="startDate">Fecha de Inicio</label>
        <input
          type="date"
          id="startDate"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          required
        />
      </div>

      <button 
        type="button" 
        className="toggle-advanced"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? 'Ocultar opciones avanzadas' : 'Mostrar opciones avanzadas'}
      </button>

      {showAdvanced && (
        <div className="advanced-options">
          <div className="form-group">
            <label htmlFor="extraAmount">Monto Extra ($)</label>
            <input
              type="number"
              id="extraAmount"
              name="extraAmount"
              value={formData.extraAmount}
              onChange={handleChange}
              placeholder="Ej: 1000"
              step="0.01"
              min="0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="extraFrequency">Frecuencia del Extra</label>
            <select
              id="extraFrequency"
              name="extraFrequency"
              value={formData.extraFrequency}
              onChange={handleChange}
            >
              <option value="monthly">Mensual</option>
              <option value="annual">Anual</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="targetMonths">Objetivo de Amortización (meses)</label>
            <input
              type="number"
              id="targetMonths"
              name="targetMonths"
              value={formData.targetMonths}
              onChange={handleChange}
              placeholder="Opcional - Calcular pago requerido"
              step="1"
              min="1"
            />
            <small>Dejar vacío para usar pago mensual actual</small>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="applyExtraBefore"
                checked={formData.applyExtraBefore}
                onChange={handleChange}
              />
              Aplicar pago extra antes del pago mensual
            </label>
          </div>
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn-primary">Calcular</button>
        <button type="button" className="btn-secondary" onClick={handleReset}>Reset</button>
      </div>
    </form>
  );
};

export default InputForm;
