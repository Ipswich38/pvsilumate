'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Sun, Zap, DollarSign, MapPin, Settings, BarChart3, Calculator, Cog, Thermometer } from 'lucide-react';
import { moduleDatabase, inverterDatabase, pvSystemSimulation } from '../data/pvsystData';
import { lossCalculations } from '../lib/lossCalculations';
import type { Module as PVModule, Inverter as PVInverter } from '../data/pvsystData';

type PanelType = 'jkm-305m-60v' | 'mono-perc-400' | 'poly-330' | 'mono-perc-550' | 'bifacial-450';
type InverterType = 'sma-tripower-25000tl-30' | 'string-5kw' | 'string-10kw' | 'micro-300' | 'hybrid-8kw';
type SystemType = 'grid-tied' | 'off-grid' | 'hybrid';

const monthlyIrradiance = [5.2, 5.8, 6.1, 6.3, 5.9, 5.4, 5.3, 5.5, 5.6, 5.8, 5.5, 5.1];

const SolarPVDesigner = () => {
  const [activeTab, setActiveTab] = useState('site');

  const [location, setLocation] = useState({
    latitude: 14.5995,
    longitude: 120.9842,
    city: 'Manila',
    timezone: 8
  });

  const [systemConfig, setSystemConfig] = useState({
    systemType: 'grid-tied' as SystemType,
    panelModel: 'mono-perc-400' as PanelType,
    numPanels: 20,
    inverterModel: 'string-5kw' as InverterType,
    tilt: 15,
    azimuth: 180,
    losses: 14
  });

  const [environmentalData, setEnvironmentalData] = useState({
    ambientTemp: 28, // °C
    windSpeed: 2.5, // m/s
    soiling: 3.0, // %
    systemAge: 1 // years
  });

  const [advancedMode, setAdvancedMode] = useState(false);

  const [financial, setFinancial] = useState({
    systemCost: 200000,
    installationCost: 50000,
    electricityRate: 10.5,
    escalationRate: 3,
    discountRate: 8
  });

  const calculateIrradiance = useCallback(() => {
    const lat = location.latitude;
    const baseGHI = 5.5;
    const latitudeFactor = 1 - Math.abs(lat - 10) * 0.01;
    return baseGHI * latitudeFactor;
  }, [location.latitude]);

  const calculations = useMemo(() => {
    const selectedModule = moduleDatabase[systemConfig.panelModel];
    const selectedInverter = inverterDatabase[systemConfig.inverterModel];

    const systemSizeDC = (selectedModule.power * systemConfig.numPanels) / 1000;
    const totalArea = selectedModule.area * systemConfig.numPanels;

    // Advanced irradiance calculation using PVsyst methodology
    const baseIrradiance = calculateIrradiance();
    const tiltedIrradiance = lossCalculations.calculateTiltedIrradiance(
      baseIrradiance,
      systemConfig.tilt,
      systemConfig.azimuth,
      location.latitude
    );

    const dailyIrradiance = tiltedIrradiance;
    const annualIrradiance = dailyIrradiance * 365;

    // Advanced loss calculations
    const calculationInputs = {
      irradiance: 1000, // Standard test conditions for loss calculations
      ambientTemp: environmentalData.ambientTemp,
      windSpeed: environmentalData.windSpeed,
      incidenceAngle: 0, // Assume optimal for simplicity
      systemAge: environmentalData.systemAge
    };

    // Create simulation data based on current settings
    const currentSimulation = {
      ...pvSystemSimulation,
      arrayLosses: {
        ...pvSystemSimulation.arrayLosses,
        soiling: { ...pvSystemSimulation.arrayLosses.soiling, lossFraction: environmentalData.soiling },
        moduleAverageDegradation: {
          ...pvSystemSimulation.arrayLosses.moduleAverageDegradation,
          yearNumber: environmentalData.systemAge
        }
      }
    };

    // Calculate energy production using PVsyst methodology
    const energyProduction = lossCalculations.calculateEnergyProduction(
      systemSizeDC,
      annualIrradiance,
      currentSimulation,
      selectedModule,
      calculationInputs
    );

    const annualProduction = energyProduction.annualProduction;
    const specificYield = energyProduction.specificYield;
    const performanceRatio = energyProduction.performanceRatio;
    const lossBreakdown = energyProduction.lossBreakdown;

    // Monthly production using advanced calculations
    const monthlyProduction = monthlyIrradiance.map(irr => {
      const monthlyInputs = { ...calculationInputs, irradiance: irr * 1000 / 5.5 };
      const monthlyEnergy = lossCalculations.calculateEnergyProduction(
        systemSizeDC,
        irr * 30,
        currentSimulation,
        selectedModule,
        monthlyInputs
      );
      return monthlyEnergy.annualProduction / 365 * 30;
    });

    // Financial calculations using advanced methodology
    const totalSystemCost = financial.systemCost + financial.installationCost;
    const financialMetrics = lossCalculations.calculateFinancialMetrics(
      annualProduction,
      totalSystemCost,
      financial.electricityRate,
      financial.escalationRate,
      financial.discountRate,
      0.4, // 0.4% annual degradation
      25
    );

    // Cell temperature calculation
    const cellTemperature = lossCalculations.calculateCellTemperature(
      environmentalData.ambientTemp,
      1000,
      selectedModule.noct,
      environmentalData.windSpeed
    );

    return {
      systemSizeDC,
      totalArea,
      dailyIrradiance,
      annualIrradiance,
      performanceRatio,
      annualProduction,
      monthlyProduction,
      specificYield,
      totalSystemCost,
      annualSavings: financialMetrics.firstYearSavings,
      simplePayback: financialMetrics.simplePayback,
      npv: financialMetrics.npv,
      roi: financialMetrics.roi,
      totalSavings25Years: financialMetrics.totalSavings,
      inverterSizeRatio: systemSizeDC / (selectedInverter.power / 1000),
      lossBreakdown,
      cellTemperature,
      financialMetrics,
      module: selectedModule,
      inverter: selectedInverter
    };
  }, [location, systemConfig, financial, environmentalData, calculateIrradiance]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Sun className="w-10 h-10 text-yellow-500" />
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Solar PV System Designer</h1>
                <p className="text-gray-600">Professional photovoltaic system design and analysis tool</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={advancedMode}
                  onChange={(e) => setAdvancedMode(e.target.checked)}
                  className="rounded"
                />
                <Cog className="w-4 h-4" />
                Advanced Mode
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="flex border-b overflow-x-auto">
            {[
              { id: 'site', label: 'Site Info', icon: MapPin },
              { id: 'system', label: 'System Design', icon: Settings },
              { id: 'production', label: 'Energy Production', icon: Zap },
              { id: 'financial', label: 'Financial', icon: DollarSign },
              ...(advancedMode ? [{ id: 'losses', label: 'Loss Analysis', icon: Thermometer }] : []),
              { id: 'results', label: 'Results', icon: BarChart3 }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
            {activeTab === 'site' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <MapPin className="w-6 h-6" />
                  Site Information
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      value={location.city}
                      onChange={(e) => setLocation({...location, city: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                    <input
                      type="number"
                      value={location.timezone}
                      onChange={(e) => setLocation({...location, timezone: parseFloat(e.target.value)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={location.latitude}
                      onChange={(e) => setLocation({...location, latitude: parseFloat(e.target.value)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={location.longitude}
                      onChange={(e) => setLocation({...location, longitude: parseFloat(e.target.value)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Estimated Solar Resource</h3>
                  <div className="text-3xl font-bold text-blue-600">
                    {calculateIrradiance().toFixed(2)} kWh/m²/day
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Global Horizontal Irradiance</p>
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Settings className="w-6 h-6" />
                  System Configuration
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">System Type</label>
                  <select
                    value={systemConfig.systemType}
                    onChange={(e) => setSystemConfig({...systemConfig, systemType: e.target.value as SystemType})}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="grid-tied">Grid-Tied</option>
                    <option value="off-grid">Off-Grid with Battery</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Solar Panel Model</label>
                  <select
                    value={systemConfig.panelModel}
                    onChange={(e) => setSystemConfig({...systemConfig, panelModel: e.target.value as PanelType})}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {Object.entries(moduleDatabase).map(([key, module]) => (
                      <option key={key} value={key}>
                        {module.name} - {module.power}W
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Panels: {systemConfig.numPanels}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={systemConfig.numPanels}
                    onChange={(e) => setSystemConfig({...systemConfig, numPanels: parseInt(e.target.value)})}
                    className="w-full"
                  />
                  <div className="text-sm text-gray-600 mt-1">
                    System Size: {calculations.systemSizeDC.toFixed(2)} kWp
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Inverter Model</label>
                  <select
                    value={systemConfig.inverterModel}
                    onChange={(e) => setSystemConfig({...systemConfig, inverterModel: e.target.value as InverterType})}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {Object.entries(inverterDatabase).map(([key, inv]) => (
                      <option key={key} value={key}>
                        {inv.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tilt Angle: {systemConfig.tilt}°
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      value={systemConfig.tilt}
                      onChange={(e) => setSystemConfig({...systemConfig, tilt: parseInt(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Azimuth: {systemConfig.azimuth}°
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={systemConfig.azimuth}
                      onChange={(e) => setSystemConfig({...systemConfig, azimuth: parseInt(e.target.value)})}
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    System Losses: {systemConfig.losses}%
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={systemConfig.losses}
                    onChange={(e) => setSystemConfig({...systemConfig, losses: parseInt(e.target.value)})}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {activeTab === 'production' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Zap className="w-6 h-6" />
                  Energy Production Analysis
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Annual Production</div>
                    <div className="text-3xl font-bold text-orange-600">
                      {calculations.annualProduction.toFixed(0)}
                    </div>
                    <div className="text-sm text-gray-600">kWh/year</div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Specific Yield</div>
                    <div className="text-3xl font-bold text-green-600">
                      {calculations.specificYield.toFixed(0)}
                    </div>
                    <div className="text-sm text-gray-600">kWh/kWp/year</div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Performance Ratio</div>
                    <div className="text-3xl font-bold text-blue-600">
                      {(calculations.performanceRatio * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">System efficiency</div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Daily Average</div>
                    <div className="text-3xl font-bold text-purple-600">
                      {(calculations.annualProduction / 365).toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-600">kWh/day</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Monthly Production Estimate</h3>
                  <div className="space-y-2">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => (
                      <div key={month} className="flex items-center gap-3">
                        <div className="w-12 text-sm font-medium text-gray-600">{month}</div>
                        <div className="flex-1 bg-gray-200 rounded-full h-6">
                          <div
                            className="bg-gradient-to-r from-yellow-400 to-orange-500 h-6 rounded-full flex items-center justify-end px-3"
                            style={{width: `${(calculations.monthlyProduction[idx] / Math.max(...calculations.monthlyProduction)) * 100}%`}}
                          >
                            <span className="text-xs font-semibold text-white">
                              {calculations.monthlyProduction[idx].toFixed(0)} kWh
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'financial' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Financial Analysis
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">System Cost (PHP)</label>
                    <input
                      type="number"
                      min="0"
                      value={financial.systemCost}
                      onChange={(e) => setFinancial({...financial, systemCost: Math.max(0, parseFloat(e.target.value) || 0)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Installation Cost (PHP)</label>
                    <input
                      type="number"
                      min="0"
                      value={financial.installationCost}
                      onChange={(e) => setFinancial({...financial, installationCost: Math.max(0, parseFloat(e.target.value) || 0)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Electricity Rate (PHP/kWh)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={financial.electricityRate}
                      onChange={(e) => setFinancial({...financial, electricityRate: Math.max(0, parseFloat(e.target.value) || 0)})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Escalation Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.1"
                      value={financial.escalationRate}
                      onChange={(e) => setFinancial({...financial, escalationRate: Math.max(0, Math.min(20, parseFloat(e.target.value) || 0))})}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-red-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Total Investment</div>
                    <div className="text-2xl font-bold text-red-600">
                      ₱{calculations.totalSystemCost.toLocaleString()}
                    </div>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Annual Savings</div>
                    <div className="text-2xl font-bold text-green-600">
                      ₱{calculations.annualSavings.toLocaleString(undefined, {maximumFractionDigits: 0})}
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Payback Period</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {calculations.simplePayback.toFixed(1)} yrs
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-6 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-4">25-Year Summary</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">NPV</div>
                      <div className={`text-3xl font-bold ${calculations.npv > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₱{calculations.npv.toLocaleString(undefined, {maximumFractionDigits: 0})}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">ROI</div>
                      <div className="text-3xl font-bold text-green-600">
                        {calculations.roi.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'losses' && advancedMode && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Thermometer className="w-6 h-6" />
                  Advanced Loss Analysis
                </h2>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ambient Temperature: {environmentalData.ambientTemp}°C
                    </label>
                    <input
                      type="range"
                      min="15"
                      max="45"
                      value={environmentalData.ambientTemp}
                      onChange={(e) => setEnvironmentalData({...environmentalData, ambientTemp: parseInt(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Wind Speed: {environmentalData.windSpeed} m/s
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={environmentalData.windSpeed}
                      onChange={(e) => setEnvironmentalData({...environmentalData, windSpeed: parseFloat(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Soiling Loss: {environmentalData.soiling}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.1"
                      value={environmentalData.soiling}
                      onChange={(e) => setEnvironmentalData({...environmentalData, soiling: parseFloat(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      System Age: {environmentalData.systemAge} years
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="25"
                      value={environmentalData.systemAge}
                      onChange={(e) => setEnvironmentalData({...environmentalData, systemAge: parseInt(e.target.value)})}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                  <h3 className="font-semibold text-red-800 mb-3">Loss Breakdown Analysis</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Soiling Loss:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.soiling.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Thermal Loss:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.thermal.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">DC Wiring:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.wiring.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Module Quality:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.moduleLoss.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Module Mismatch:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.mismatch.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">String Mismatch:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.stringMismatch.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Degradation:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.degradation.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Inverter Loss:</span>
                        <span className="font-semibold">{calculations.lossBreakdown.inverterLoss.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-red-300">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total System Losses:</span>
                      <span className="text-red-700">{calculations.lossBreakdown.total.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-800 mb-3">Operating Conditions</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Cell Temperature</div>
                      <div className="text-2xl font-bold text-blue-700">{calculations.cellTemperature.toFixed(1)}°C</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Module Technology</div>
                      <div className="text-lg font-semibold text-blue-700">{calculations.module.technology}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Temperature Coefficient</div>
                      <div className="text-lg font-semibold text-blue-700">{calculations.module.tempCoeffPower}%/°C</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">NOCT Rating</div>
                      <div className="text-lg font-semibold text-blue-700">{calculations.module.noct}°C</div>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-3">Performance Metrics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Performance Ratio</div>
                      <div className="text-3xl font-bold text-green-700">{calculations.lossBreakdown.performanceRatio.toFixed(1)}%</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">System Efficiency</div>
                      <div className="text-3xl font-bold text-green-700">{(calculations.performanceRatio / 100 * calculations.module.efficiency).toFixed(1)}%</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'results' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-6 h-6" />
                  System Performance Summary
                </h2>

                <div className="bg-gradient-to-br from-blue-600 to-purple-600 text-white p-6 rounded-lg">
                  <h3 className="text-xl font-bold mb-4">System Overview</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-blue-200 text-sm">Location</div>
                      <div className="font-semibold">{location.city}</div>
                    </div>
                    <div>
                      <div className="text-blue-200 text-sm">System Type</div>
                      <div className="font-semibold capitalize">{systemConfig.systemType}</div>
                    </div>
                    <div>
                      <div className="text-blue-200 text-sm">DC Capacity</div>
                      <div className="font-semibold">{calculations.systemSizeDC.toFixed(2)} kWp</div>
                    </div>
                    <div>
                      <div className="text-blue-200 text-sm">Panel Area</div>
                      <div className="font-semibold">{calculations.totalArea.toFixed(1)} m²</div>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-3">Environmental Impact (25 years)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">CO₂ Avoided</div>
                      <div className="text-xl font-bold text-green-700">
                        {(calculations.annualProduction * 25 * 0.7 / 1000).toFixed(1)} tons
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Trees Equivalent</div>
                      <div className="text-xl font-bold text-green-700">
                        {Math.round(calculations.annualProduction * 25 * 0.7 / 21)} trees
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="pb-3 border-b">
                  <div className="text-xs text-gray-500">System Size</div>
                  <div className="text-xl font-bold text-blue-600">{calculations.systemSizeDC.toFixed(2)} kWp</div>
                </div>
                <div className="pb-3 border-b">
                  <div className="text-xs text-gray-500">Annual Production</div>
                  <div className="text-xl font-bold text-green-600">{calculations.annualProduction.toFixed(0)} kWh</div>
                </div>
                <div className="pb-3 border-b">
                  <div className="text-xs text-gray-500">Performance Ratio</div>
                  <div className="text-xl font-bold text-purple-600">{(calculations.performanceRatio * 100).toFixed(1)}%</div>
                </div>
                <div className="pb-3 border-b">
                  <div className="text-xs text-gray-500">Total Investment</div>
                  <div className="text-xl font-bold text-red-600">₱{calculations.totalSystemCost.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Payback Period</div>
                  <div className="text-xl font-bold text-blue-600">{calculations.simplePayback.toFixed(1)} years</div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center gap-2 mb-3">
                <Sun className="w-6 h-6" />
                <h3 className="text-lg font-bold">Solar Resource</h3>
              </div>
              <div className="text-3xl font-bold mb-2">{calculations.dailyIrradiance.toFixed(2)}</div>
              <div className="text-sm opacity-90">kWh/m²/day</div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-3">25-Year ROI</h3>
              <div className="text-4xl font-bold mb-2">{calculations.roi > 0 ? '+' : ''}{calculations.roi.toFixed(0)}%</div>
              <div className="text-sm opacity-90 mb-3">Return on Investment</div>
              <div className="bg-white bg-opacity-20 rounded p-3">
                <div className="text-xs opacity-90 mb-1">Total Savings</div>
                <div className="text-xl font-bold">₱{(calculations.totalSavings25Years / 1000000).toFixed(2)}M</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolarPVDesigner;