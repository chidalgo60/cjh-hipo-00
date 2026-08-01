# Calculadora de Amortización Hipotecaria

Una aplicación web interactiva en JavaScript (React + Vite) para calcular y explorar planes de amortización hipotecaria según parámetros del usuario.

## Características

### Entradas del Usuario
- **Balance actual** del préstamo
- **Tasa anual** de interés (porcentaje)
- **Pago mensual actual** (opcional, se calcula automáticamente si no se provee)
- **Tiempo restante** en meses o años
- **Monto extra** para pagos adicionales
- **Frecuencia del extra**: mensual o anual
- **Objetivo de amortización** opcional (meses para saldar)
- **Fecha de inicio** del plan
- Opción para aplicar pagos extra antes o después del pago mensual

### Salidas
- **Tabla de amortización completa** mes a mes con columnas: Mes, Fecha, Pago total, Interés, Capital, Pago extra, Balance restante
- **Resumen anual**: total pagado, intereses pagados, capital pagado por año
- **Indicadores clave**: meses hasta saldar, total pagado, intereses totales, ahorro en intereses
- **Comparador de escenarios**: sin extra vs extra mensual vs extra anual

### Interactividad
- Cálculo en tiempo real al cambiar cualquier entrada
- Paginación y búsqueda en la tabla de amortización
- Exportación a CSV y copiar al portapapeles
- Gráficos interactivos de balance vs tiempo e interés acumulado vs capital acumulado

### Validación y UX
- Validación de entradas numéricas y rangos razonables
- Mensajes de error claros
- Formato de moneda con localización USD
- Diseño responsivo para móviles y escritorio
- Accesibilidad básica (etquetas, contraste)

## Instalación

```bash
cd mortgage-calculator
npm install
```

## Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Construcción para Producción

```bash
npm run build
```

Los archivos de producción se generarán en la carpeta `dist/`.

## Pruebas

```bash
npm test
```

Las pruebas incluyen:
- Unit tests para funciones de cálculo (calculateMonthlyPayment, calcMonth, generateSchedule)
- Validación de inputs
- Formato de moneda
- Exportación a CSV

## Estructura del Proyecto

```
mortgage-calculator/
├── src/
│   ├── components/
│   │   ├── InputForm.jsx         # Formulario de entradas
│   │   ├── SummaryCards.jsx      # Tarjetas de indicadores
│   │   ├── AmortizationTable.jsx # Tabla de amortización
│   │   ├── AmortizationCharts.jsx# Gráficos
│   │   └── ScenarioComparer.jsx  # Comparador de escenarios
│   ├── utils/
│   │   └── calculator.js         # Funciones de cálculo
│   ├── __tests__/
│   │   └── calculator.test.js    # Pruebas unitarias
│   ├── App.jsx                   # Componente principal
│   ├── App.css                   # Estilos
│   ├── main.jsx                  # Punto de entrada
│   └── index.css                 # Estilos globales
├── index.html
├── package.json
├── vite.config.js
└── vitest.config.js
```

## Fórmulas de Cálculo

- **Tasa mensual**: r = tasa_anual / 12 / 100
- **Pago mensual estándar**: A = P × [r(1+r)^n] / [(1+r)^n - 1]
- **Interés del mes**: I = Balance_previo × r
- **Capital pagado**: C = Pago_mensual - I
- **Aplicación de pago extra**: Se suma al pago mensual según frecuencia seleccionada

## Ejemplo de Uso

1. Ingresa el balance actual: $82,411.67
2. Ingresa la tasa anual: 5.375%
3. Ingresa el plazo restante: 162 meses
4. (Opcional) Agrega un pago extra mensual: $1,000
5. Presiona "Calcular"
6. Explora la tabla, gráficos y comparador de escenarios

## Tecnologías

- **Framework**: React 19
- **Build Tool**: Vite
- **Gráficos**: Chart.js + react-chartjs-2
- **Testing**: Vitest + Testing Library
- **Estilos**: CSS nativo

## Licencia

MIT
