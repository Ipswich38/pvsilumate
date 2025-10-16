// Advanced Loss Calculation Functions
// Based on PVsyst methodology for professional solar system analysis

import { PVSystemSimulation, Module, Inverter } from '../data/pvsystData';

export interface CalculationInputs {
  irradiance: number; // W/m²
  ambientTemp: number; // °C
  windSpeed?: number; // m/s
  incidenceAngle?: number; // degrees
  systemAge?: number; // years
}

export interface LossBreakdown {
  soiling: number;
  thermal: number;
  wiring: number;
  moduleLoss: number;
  mismatch: number;
  stringMismatch: number;
  degradation: number;
  incidenceAngle: number;
  systemUnavailability: number;
  inverterLoss: number;
  total: number;
  performanceRatio: number;
}

export const lossCalculations = {
  /**
   * Calculate total module degradation after N years
   * @param years - Number of years
   * @param degradationRate - Annual degradation rate (%/year)
   * @returns Total degradation (%)
   */
  calculateDegradation: (years: number, degradationRate: number = 0.4): number => {
    return years * degradationRate;
  },

  /**
   * Calculate cell temperature based on ambient conditions
   * @param ambientTemp - Ambient temperature (°C)
   * @param irradiance - Irradiance (W/m²)
   * @param noct - Nominal Operating Cell Temperature (°C)
   * @param windSpeed - Wind speed (m/s), optional
   * @returns Cell temperature (°C)
   */
  calculateCellTemperature: (
    ambientTemp: number,
    irradiance: number,
    noct: number = 45,
    windSpeed: number = 1
  ): number => {
    // Standard NOCT formula with wind correction
    const windFactor = Math.max(0.5, Math.min(2.0, 2.4 - 0.29 * windSpeed));
    return ambientTemp + ((noct - 20) / 800) * irradiance * windFactor;
  },

  /**
   * Calculate thermal power loss due to temperature
   * @param cellTemp - Cell temperature (°C)
   * @param tempCoeff - Temperature coefficient (%/°C)
   * @param stcTemp - Standard Test Conditions temperature (25°C)
   * @returns Power loss factor (0-1)
   */
  calculateThermalLoss: (
    cellTemp: number,
    tempCoeff: number = -0.40,
    stcTemp: number = 25
  ): number => {
    const tempDifference = cellTemp - stcTemp;
    const lossPercent = tempDifference * tempCoeff;
    return Math.max(0, lossPercent / 100);
  },

  /**
   * Calculate Incidence Angle Modifier (IAM)
   * @param incidenceAngle - Angle of incidence (degrees)
   * @param bo - Bo parameter (typically 0.05)
   * @returns IAM factor (0-1)
   */
  calculateIAM: (incidenceAngle: number, bo: number = 0.05): number => {
    if (incidenceAngle >= 90) return 0;
    const angleRad = (incidenceAngle * Math.PI) / 180;
    const cosAngle = Math.cos(angleRad);
    return Math.max(0, 1 - bo * (1 / cosAngle - 1));
  },

  /**
   * Calculate irradiance on tilted surface
   * @param ghi - Global Horizontal Irradiance (kWh/m²/day)
   * @param tilt - Panel tilt angle (degrees)
   * @param azimuth - Panel azimuth angle (degrees, 180=south)
   * @param latitude - Site latitude (degrees)
   * @returns Irradiance on tilted surface
   */
  calculateTiltedIrradiance: (
    ghi: number,
    tilt: number,
    azimuth: number,
    latitude: number
  ): number => {
    // Simplified Perez model approximation
    const tiltRad = (tilt * Math.PI) / 180;
    const latRad = (latitude * Math.PI) / 180;
    const azimuthRad = ((azimuth - 180) * Math.PI) / 180;

    // Tilt factor (simplified)
    const tiltFactor = Math.cos(tiltRad - latRad);

    // Azimuth factor
    const azimuthFactor = 1 - Math.abs(azimuthRad) * 0.15 / Math.PI;

    return ghi * Math.max(0.7, tiltFactor * azimuthFactor);
  },

  /**
   * Calculate comprehensive loss breakdown
   * @param simulation - PVsyst simulation data
   * @param module - Module specifications
   * @param inputs - Environmental inputs
   * @returns Detailed loss breakdown
   */
  calculateLossBreakdown: (
    simulation: PVSystemSimulation,
    module: Module,
    inputs: CalculationInputs
  ): LossBreakdown => {
    const losses = simulation.arrayLosses;
    const systemAge = inputs.systemAge || simulation.arrayLosses.moduleAverageDegradation.yearNumber;

    // Calculate cell temperature
    const cellTemp = lossCalculations.calculateCellTemperature(
      inputs.ambientTemp,
      inputs.irradiance,
      module.noct,
      inputs.windSpeed
    );

    // Individual loss calculations
    const soiling = losses.soiling.lossFraction;
    const thermal = lossCalculations.calculateThermalLoss(cellTemp, module.tempCoeffPower) * 100;
    const wiring = losses.wiringOhmicLoss.lossFraction;
    const moduleLoss = Math.abs(losses.moduleQualityLoss.lossFraction);
    const mismatch = losses.moduleMismatchLoss.lossFraction;
    const stringMismatch = losses.stringsMismatchLoss.lossFraction;
    const degradation = lossCalculations.calculateDegradation(systemAge, losses.moduleAverageDegradation.lossFactor);

    // Incidence angle modifier
    const incidenceAngle = inputs.incidenceAngle || 0;
    const iamFactor = lossCalculations.calculateIAM(incidenceAngle);
    const incidenceAngleLoss = (1 - iamFactor) * 100;

    const systemUnavailability = simulation.systemLosses.unavailability.timeFraction;
    const inverterLoss = 2.0; // Typical inverter loss ~2%

    // Calculate total losses (compound effect)
    const totalLossFactor =
      (1 - soiling / 100) *
      (1 - thermal / 100) *
      (1 - wiring / 100) *
      (1 - moduleLoss / 100) *
      (1 - mismatch / 100) *
      (1 - stringMismatch / 100) *
      (1 - degradation / 100) *
      iamFactor *
      (1 - systemUnavailability / 100) *
      (1 - inverterLoss / 100);

    const totalLoss = (1 - totalLossFactor) * 100;
    const performanceRatio = totalLossFactor * 100;

    return {
      soiling,
      thermal,
      wiring,
      moduleLoss,
      mismatch,
      stringMismatch,
      degradation,
      incidenceAngle: incidenceAngleLoss,
      systemUnavailability,
      inverterLoss,
      total: totalLoss,
      performanceRatio
    };
  },

  /**
   * Calculate specific yield (kWh/kWp/year)
   * @param annualIrradiance - Annual irradiance (kWh/m²/year)
   * @param performanceRatio - Performance ratio (0-1)
   * @returns Specific yield
   */
  calculateSpecificYield: (annualIrradiance: number, performanceRatio: number): number => {
    return annualIrradiance * performanceRatio;
  },

  /**
   * Calculate energy production with advanced modeling
   * @param systemSizeKWp - System size in kWp
   * @param irradiance - Irradiance data
   * @param simulation - PVsyst simulation data
   * @param module - Module specifications
   * @param inputs - Environmental inputs
   * @returns Energy production data
   */
  calculateEnergyProduction: (
    systemSizeKWp: number,
    annualIrradiance: number,
    simulation: PVSystemSimulation,
    module: Module,
    inputs: CalculationInputs
  ) => {
    const lossBreakdown = lossCalculations.calculateLossBreakdown(simulation, module, inputs);
    const performanceRatio = lossBreakdown.performanceRatio / 100;

    const specificYield = lossCalculations.calculateSpecificYield(annualIrradiance, performanceRatio);
    const annualProduction = systemSizeKWp * specificYield;
    const dailyProduction = annualProduction / 365;
    const monthlyProduction = annualProduction / 12;

    return {
      annualProduction,
      dailyProduction,
      monthlyProduction,
      specificYield,
      performanceRatio: performanceRatio * 100,
      lossBreakdown
    };
  },

  /**
   * Calculate financial metrics with degradation modeling
   * @param annualProduction - First year production (kWh)
   * @param systemCost - Total system cost
   * @param electricityRate - Electricity rate per kWh
   * @param escalationRate - Annual escalation rate (%)
   * @param discountRate - Discount rate (%)
   * @param degradationRate - Annual degradation rate (%)
   * @param analysisYears - Analysis period (years)
   * @returns Financial analysis results
   */
  calculateFinancialMetrics: (
    annualProduction: number,
    systemCost: number,
    electricityRate: number,
    escalationRate: number,
    discountRate: number,
    degradationRate: number = 0.4,
    analysisYears: number = 25
  ) => {
    let npv = -systemCost;
    let totalSavings = 0;
    const yearlyData = [];

    for (let year = 1; year <= analysisYears; year++) {
      const yearlyRate = electricityRate * Math.pow(1 + escalationRate / 100, year - 1);
      const degradationFactor = Math.pow(1 - degradationRate / 100, year - 1);
      const yearlyProduction = annualProduction * degradationFactor;
      const yearlySavings = yearlyProduction * yearlyRate;
      const presentValue = yearlySavings / Math.pow(1 + discountRate / 100, year);

      npv += presentValue;
      totalSavings += yearlySavings;

      yearlyData.push({
        year,
        production: yearlyProduction,
        savings: yearlySavings,
        presentValue,
        cumulativeNPV: npv + systemCost
      });
    }

    const roi = (npv / systemCost) * 100;
    const simplePayback = systemCost / (annualProduction * electricityRate);
    const discountedPayback = yearlyData.findIndex(data => data.cumulativeNPV > 0) + 1;

    return {
      npv,
      roi,
      simplePayback,
      discountedPayback,
      totalSavings,
      yearlyData,
      firstYearSavings: annualProduction * electricityRate
    };
  }
};

export default lossCalculations;