# Solar PV System Designer

A professional photovoltaic system design and analysis tool built with Next.js and React. This application provides comprehensive solar system modeling capabilities including energy production calculations, financial analysis, and system optimization.

## Features

- **Site Information Management**: Configure location parameters including latitude, longitude, and solar resource data
- **System Design**: Select from various panel types, inverters, and system configurations
- **Energy Production Analysis**: Calculate monthly and annual energy production with performance ratios
- **Financial Analysis**: Comprehensive ROI calculations, payback periods, and NPV analysis over 25 years
- **Results Dashboard**: Complete system performance summary with environmental impact calculations
- **Real-time Calculations**: All calculations update dynamically as parameters change

## Technologies Used

- **Next.js 15.5.5** - React framework with App Router
- **React 19** - UI library with hooks
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS 4** - Utility-first CSS framework
- **Lucide React** - Modern icon library

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, pnpm, or bun package manager

### Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd pvsimulate
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm run start
```

## System Features

### Panel Database
- Mono PERC 400W panels
- Polycrystalline 330W panels
- Mono PERC 550W panels
- Bifacial 450W panels

### Inverter Options
- String Inverters (5kW, 10kW)
- Microinverters (300W)
- Hybrid Inverters (8kW)

### Calculations

The application performs sophisticated calculations including:

- **Solar Irradiance**: Location-based solar resource estimation
- **Tilt and Azimuth Optimization**: Performance factors for panel orientation
- **System Losses**: Comprehensive loss modeling (soiling, wiring, inverter efficiency)
- **Performance Ratio**: Industry-standard system efficiency metrics
- **Financial Analysis**: NPV, ROI, payback period with escalation rates
- **Environmental Impact**: CO₂ reduction and equivalent tree planting calculations

### Key Formulas

**Annual Energy Production:**
```
Annual Production = System Size (kWp) × Annual Irradiance × Performance Ratio
```

**Financial NPV:**
```
NPV = Σ(t=1 to 25) [Annual Savings × (1 + escalation)^t × degradation^t] / (1 + discount)^t - Initial Cost
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with fonts and metadata
│   ├── page.tsx            # Main page component
│   └── globals.css         # Global styles and Tailwind imports
└── components/
    └── SolarPVDesigner.tsx # Main application component
```

## Configuration

The application includes default values optimized for the Philippines market:

- **Default Location**: Manila (14.5995°N, 120.9842°E)
- **Currency**: Philippine Peso (PHP)
- **Default System**: 20 × 400W panels with 5kW string inverter
- **Financial Defaults**: Realistic escalation and discount rates

## Development

### Code Quality

- **TypeScript**: Full type safety with strict mode
- **ESLint**: Code linting with Next.js recommended rules
- **React Hooks**: Optimized with useCallback and useMemo for performance

### Performance Optimizations

- **Static Generation**: Pre-rendered at build time
- **Optimized Calculations**: Memoized complex calculations
- **Efficient Re-renders**: Minimized component updates

## Browser Support

- Chrome/Edge 88+
- Firefox 78+
- Safari 14+

## License

This project is available for educational and commercial use.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Weather data integration
- [ ] Advanced shading analysis
- [ ] Battery storage calculations
- [ ] Multiple inverter string configurations
- [ ] Export to PDF reports
- [ ] API integration for real-time electricity rates
- [ ] Multi-language support
