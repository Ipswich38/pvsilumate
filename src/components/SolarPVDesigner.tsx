'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Sun, Zap, DollarSign, MapPin, Settings, BarChart3, Calculator } from 'lucide-react';

type PanelType = 'mono-perc-400' | 'poly-330' | 'mono-perc-550' | 'bifacial-450';
type InverterType = 'string-5kw' | 'string-10kw' | 'micro-300' | 'hybrid-8kw';
type SystemType = 'grid-tied' | 'off-grid' | 'hybrid';

interface Panel {
  name: string;
  power: number;
  efficiency: number;
  area: number;
}

interface Inverter {
  name: string;
  capacity: number;
  efficiency: number;
}

const panelDatabase: Record<PanelType, Panel> = {
  'mono-perc-400': { name: 'Mono PERC 400W', power: 400, efficiency: 20.5, area: 1.95 },
  'poly-330': { name: 'Polycrystalline 330W', power: 330, efficiency: 17.0, area: 1.94 },
  'mono-perc-550': { name: 'Mono PERC 550W', power: 550, efficiency: 21.2, area: 2.59 },
  'bifacial-450': { name: 'Bifacial 450W', power: 450, efficiency: 20.8, area: 2.16 }
};

const inverterDatabase: Record<InverterType, Inverter> = {
  'string-5kw': { name: 'String Inverter 5kW', capacity: 5000, efficiency: 97.5 },
  'string-10kw': { name: 'String Inverter 10kW', capacity: 10000, efficiency: 98.0 },
  'micro-300': { name: 'Microinverter 300W', capacity: 300, efficiency: 96.5 },
  'hybrid-8kw': { name: 'Hybrid Inverter 8kW', capacity: 8000, efficiency: 97.0 }
};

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
    const panel = panelDatabase[systemConfig.panelModel];
    const inverter = inverterDatabase[systemConfig.inverterModel];

    const systemSizeDC = (panel.power * systemConfig.numPanels) / 1000;
    const totalArea = panel.area * systemConfig.numPanels;

    const tiltFactor = 1 + (Math.cos((systemConfig.tilt - Math.abs(location.latitude)) * Math.PI / 180) - 1) * 0.15;
    const azimuthDeviation = Math.abs(systemConfig.azimuth - 180);
    const azimuthFactor = 1 - (azimuthDeviation / 180) * 0.15;

    const dailyIrradiance = calculateIrradiance() * tiltFactor * azimuthFactor;
    const annualIrradiance = dailyIrradiance * 365;

    const systemLosses = systemConfig.losses / 100;
    const inverterEfficiency = inverter.efficiency / 100;
    const performanceRatio = (1 - systemLosses) * inverterEfficiency;

    const annualProduction = systemSizeDC * annualIrradiance * performanceRatio;
    const monthlyProduction = monthlyIrradiance.map(irr => systemSizeDC * irr * 30 * performanceRatio);

    const specificYield = annualProduction / systemSizeDC;

    const totalSystemCost = financial.systemCost + financial.installationCost;
    const annualSavings = annualProduction * financial.electricityRate;
    const simplePayback = totalSystemCost / annualSavings;

    let npv = -totalSystemCost;
    for (let year = 1; year <= 25; year++) {
      const yearlyRate = financial.electricityRate * Math.pow(1 + financial.escalationRate / 100, year - 1);
      const degradation = Math.pow(0.995, year - 1);
      const yearlyProduction = annualProduction * degradation;
      const yearlySavings = yearlyProduction * yearlyRate;
      npv += yearlySavings / Math.pow(1 + financial.discountRate / 100, year);
    }

    const roi = (npv / totalSystemCost) * 100;
    const totalSavings25Years = Array.from({length: 25}, (_, year) => {
      const yearlyRate = financial.electricityRate * Math.pow(1 + financial.escalationRate / 100, year);
      const degradation = Math.pow(0.995, year);
      return annualProduction * degradation * yearlyRate;
    }).reduce((a, b) => a + b, 0);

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
      annualSavings,
      simplePayback,
      npv,
      roi,
      totalSavings25Years,
      inverterSizeRatio: systemSizeDC / (inverter.capacity / 1000)
    };
  }, [location, systemConfig, financial, calculateIrradiance]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Sun className="w-10 h-10 text-yellow-500" />
            <h1 className="text-3xl font-bold text-gray-800">Solar PV System Designer</h1>
          </div>
          <p className="text-gray-600">Professional photovoltaic system design and analysis tool</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="flex border-b overflow-x-auto">
            {[
              { id: 'site', label: 'Site Info', icon: MapPin },
              { id: 'system', label: 'System Design', icon: Settings },
              { id: 'production', label: 'Energy Production', icon: Zap },
              { id: 'financial', label: 'Financial', icon: DollarSign },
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
                    {Object.entries(panelDatabase).map(([key, panel]) => (
                      <option key={key} value={key}>
                        {panel.name} - {panel.power}W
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