// PVsyst Simulation Data Structure
// Integrated professional solar simulation data based on PVsyst methodology

export interface PVSystemSimulation {
  project: {
    name: string;
    location: string;
    country: string;
    simulationVariant: string;
    simulationDate: string;
    simulationYear: string;
  };
  geographicalSite: {
    latitude: number;
    longitude: number;
    altitude: number;
    timezone: string;
    legalTime: string;
    albedo: number;
    meteoData: string;
  };
  systemType: string;
  collectorOrientation: {
    tilt: number;
    azimuth: number;
    transpositionModel: string;
    diffuseModel: string;
  };
  horizon: {
    type: string;
    nearShadings: string;
  };
  pvArray: {
    module: {
      model: string;
      manufacturer: string;
      technology: string;
      numberOfModules: {
        inSeries: number;
        inParallel: number;
        total: number;
      };
      unitNominalPower: number;
      nominalPowerSTC: number;
      nominalVoltage: number;
      moduleArea: number;
      cellArea: number;
      operatingPower: number;
      mpptVoltage: number;
      operatingTemp: number;
    };
  };
  inverter: {
    model: string;
    manufacturer: string;
    characteristics: string;
    operatingVoltage: {
      min: number;
      max: number;
    };
    unitNominalPower: number;
    totalPower: number;
    numberOfInverters: number;
    mpptTrackers: string;
    pNomRatio: number;
  };
  arrayLosses: {
    soiling: {
      lossFraction: number;
      uvWind: number;
    };
    thermalLoss: {
      ucConstant: number;
      uvWind: number;
    };
    wiringOhmicLoss: {
      globalArrayResistance: number;
      voltageDrop: number;
      lossFraction: number;
    };
    seriesDiodeLoss: {
      lossFraction: number;
    };
    moduleQualityLoss: {
      lossFraction: number;
    };
    moduleMismatchLoss: {
      lossFraction: number;
    };
    stringsMismatchLoss: {
      lossFraction: number;
    };
    moduleAverageDegradation: {
      yearNumber: number;
      lossFactor: number;
    };
    mismatchDueToDegradation: {
      impRMSDispersion: number;
      vmpRMSDispersion: number;
      boParam: number;
    };
    incidenceEffect: {
      iamParameter: string;
    };
  };
  systemLosses: {
    wiringOhmicLoss: {
      wireSize: string;
      length: number;
      lossFraction: number;
    };
    unavailability: {
      days: number;
      periods: number;
      timeFraction: number;
    };
  };
  userNeeds: {
    loadType: string;
    gridConnection: boolean;
    batteryStorage: boolean;
  };
  performanceMetrics: {
    specificYield: number | null;
    performanceRatio: number | null;
    annualProduction: number | null;
    capacity: {
      dcNominal: number;
      acNominal: number;
      dcToAcRatio: number;
    };
  };
}

export interface Module {
  name: string;
  manufacturer: string;
  technology: string;
  power: number;
  efficiency: number;
  area: number;
  voc: number;
  isc: number;
  vmpp: number;
  impp: number;
  tempCoeffPower: number;
  tempCoeffVoc: number;
  tempCoeffIsc: number;
  noct: number;
  cells: number;
}

export interface Inverter {
  name: string;
  manufacturer: string;
  type: string;
  power: number;
  acNominalPower: number;
  efficiency: number;
  europeanEfficiency: number;
  mpptTrackers: number;
  maxInputVoltage: number;
  operatingVoltageRange: {
    min: number;
    max: number;
  };
  maxInputCurrent: number;
  maxShortCircuitCurrent: number;
  outputVoltage: number;
  phases: number;
}

// Default PVsyst simulation configuration
export const pvSystemSimulation: PVSystemSimulation = {
  project: {
    name: "Solar PV Designer Project",
    location: "Manila, Philippines",
    country: "Philippines",
    simulationVariant: "Custom PV System",
    simulationDate: new Date().toLocaleDateString(),
    simulationYear: "1st year of operation"
  },
  geographicalSite: {
    latitude: 14.57,
    longitude: 121.17,
    altitude: 203,
    timezone: "UTC+8",
    legalTime: "Time zone UT+8",
    albedo: 0.20,
    meteoData: "Meteonorm 7.2, Sat=1% - Synthetic"
  },
  systemType: "Grid-tied solar system",
  collectorOrientation: {
    tilt: 15,
    azimuth: 180,
    transpositionModel: "Perez",
    diffuseModel: "Perez, Meteonorm"
  },
  horizon: {
    type: "Free Horizon",
    nearShadings: "No Shadings"
  },
  pvArray: {
    module: {
      model: "JKM 305M-60-V",
      manufacturer: "Jinkosolar",
      technology: "Si-mono",
      numberOfModules: {
        inSeries: 21,
        inParallel: 8,
        total: 168
      },
      unitNominalPower: 305,
      nominalPowerSTC: 51.2,
      nominalVoltage: 607,
      moduleArea: 275,
      cellArea: 239,
      operatingPower: 48.4,
      mpptVoltage: 607,
      operatingTemp: 50
    }
  },
  inverter: {
    model: "Sunny Tripower 25000TL-30",
    manufacturer: "SMA",
    characteristics: "Original PVsyst database",
    operatingVoltage: {
      min: 390,
      max: 800
    },
    unitNominalPower: 25.0,
    totalPower: 50,
    numberOfInverters: 4,
    mpptTrackers: "4 * MPPT 50 %",
    pNomRatio: 1.02
  },
  arrayLosses: {
    soiling: {
      lossFraction: 3.0,
      uvWind: 0.0
    },
    thermalLoss: {
      ucConstant: 29.0,
      uvWind: 0.0
    },
    wiringOhmicLoss: {
      globalArrayResistance: 133,
      voltageDrop: 0.7,
      lossFraction: 1.5
    },
    seriesDiodeLoss: {
      lossFraction: 0.1
    },
    moduleQualityLoss: {
      lossFraction: -0.8
    },
    moduleMismatchLoss: {
      lossFraction: 1.0
    },
    stringsMismatchLoss: {
      lossFraction: 0.10
    },
    moduleAverageDegradation: {
      yearNumber: 1,
      lossFactor: 0.4
    },
    mismatchDueToDegradation: {
      impRMSDispersion: 0.4,
      vmpRMSDispersion: 0.4,
      boParam: 0.05
    },
    incidenceEffect: {
      iamParameter: "IAM = 1 - bo (1/cos i - 1)"
    }
  },
  systemLosses: {
    wiringOhmicLoss: {
      wireSize: "3x35.0 mm²",
      length: 25,
      lossFraction: 0.4
    },
    unavailability: {
      days: 7.3,
      periods: 3,
      timeFraction: 2.0
    }
  },
  userNeeds: {
    loadType: "Unlimited load (grid)",
    gridConnection: true,
    batteryStorage: false
  },
  performanceMetrics: {
    specificYield: null,
    performanceRatio: null,
    annualProduction: null,
    capacity: {
      dcNominal: 51.2,
      acNominal: 50.0,
      dcToAcRatio: 1.024
    }
  }
};

// Enhanced Module Database with PVsyst-grade specifications
export const moduleDatabase: Record<string, Module> = {
  'jkm-305m-60v': {
    name: 'JKM 305M-60-V',
    manufacturer: 'Jinkosolar',
    technology: 'Monocrystalline Silicon',
    power: 305,
    efficiency: 18.7,
    area: 1.637,
    voc: 40.1,
    isc: 9.75,
    vmpp: 32.9,
    impp: 9.27,
    tempCoeffPower: -0.40,
    tempCoeffVoc: -0.31,
    tempCoeffIsc: 0.05,
    noct: 45,
    cells: 60
  },
  'mono-perc-400': {
    name: 'Mono PERC 400W',
    manufacturer: 'Generic',
    technology: 'Monocrystalline PERC',
    power: 400,
    efficiency: 20.5,
    area: 1.95,
    voc: 41.2,
    isc: 10.5,
    vmpp: 34.8,
    impp: 11.5,
    tempCoeffPower: -0.37,
    tempCoeffVoc: -0.28,
    tempCoeffIsc: 0.06,
    noct: 43,
    cells: 72
  },
  'poly-330': {
    name: 'Polycrystalline 330W',
    manufacturer: 'Generic',
    technology: 'Polycrystalline Silicon',
    power: 330,
    efficiency: 17.0,
    area: 1.94,
    voc: 39.8,
    isc: 9.8,
    vmpp: 32.1,
    impp: 10.3,
    tempCoeffPower: -0.42,
    tempCoeffVoc: -0.32,
    tempCoeffIsc: 0.05,
    noct: 46,
    cells: 72
  },
  'mono-perc-550': {
    name: 'Mono PERC 550W',
    manufacturer: 'Generic',
    technology: 'Monocrystalline PERC',
    power: 550,
    efficiency: 21.2,
    area: 2.59,
    voc: 49.5,
    isc: 13.8,
    vmpp: 41.8,
    impp: 13.16,
    tempCoeffPower: -0.35,
    tempCoeffVoc: -0.26,
    tempCoeffIsc: 0.06,
    noct: 42,
    cells: 144
  },
  'bifacial-450': {
    name: 'Bifacial 450W',
    manufacturer: 'Generic',
    technology: 'Bifacial Monocrystalline',
    power: 450,
    efficiency: 20.8,
    area: 2.16,
    voc: 41.5,
    isc: 12.2,
    vmpp: 35.1,
    impp: 12.82,
    tempCoeffPower: -0.36,
    tempCoeffVoc: -0.27,
    tempCoeffIsc: 0.06,
    noct: 41,
    cells: 72
  }
};

// Enhanced Inverter Database with PVsyst-grade specifications
export const inverterDatabase: Record<string, Inverter> = {
  'sma-tripower-25000tl-30': {
    name: 'Sunny Tripower 25000TL-30',
    manufacturer: 'SMA',
    type: 'String Inverter',
    power: 25000,
    acNominalPower: 25000,
    efficiency: 98.4,
    europeanEfficiency: 98.1,
    mpptTrackers: 4,
    maxInputVoltage: 1000,
    operatingVoltageRange: {
      min: 390,
      max: 800
    },
    maxInputCurrent: 33,
    maxShortCircuitCurrent: 50,
    outputVoltage: 400,
    phases: 3
  },
  'string-5kw': {
    name: 'String Inverter 5kW',
    manufacturer: 'Generic',
    type: 'String Inverter',
    power: 5000,
    acNominalPower: 5000,
    efficiency: 97.5,
    europeanEfficiency: 97.0,
    mpptTrackers: 2,
    maxInputVoltage: 1000,
    operatingVoltageRange: {
      min: 200,
      max: 800
    },
    maxInputCurrent: 15,
    maxShortCircuitCurrent: 20,
    outputVoltage: 230,
    phases: 1
  },
  'string-10kw': {
    name: 'String Inverter 10kW',
    manufacturer: 'Generic',
    type: 'String Inverter',
    power: 10000,
    acNominalPower: 10000,
    efficiency: 98.0,
    europeanEfficiency: 97.5,
    mpptTrackers: 2,
    maxInputVoltage: 1000,
    operatingVoltageRange: {
      min: 300,
      max: 800
    },
    maxInputCurrent: 20,
    maxShortCircuitCurrent: 25,
    outputVoltage: 400,
    phases: 3
  },
  'micro-300': {
    name: 'Microinverter 300W',
    manufacturer: 'Generic',
    type: 'Microinverter',
    power: 300,
    acNominalPower: 300,
    efficiency: 96.5,
    europeanEfficiency: 96.0,
    mpptTrackers: 1,
    maxInputVoltage: 60,
    operatingVoltageRange: {
      min: 16,
      max: 60
    },
    maxInputCurrent: 12,
    maxShortCircuitCurrent: 15,
    outputVoltage: 230,
    phases: 1
  },
  'hybrid-8kw': {
    name: 'Hybrid Inverter 8kW',
    manufacturer: 'Generic',
    type: 'Hybrid Inverter',
    power: 8000,
    acNominalPower: 8000,
    efficiency: 97.0,
    europeanEfficiency: 96.5,
    mpptTrackers: 2,
    maxInputVoltage: 1000,
    operatingVoltageRange: {
      min: 250,
      max: 800
    },
    maxInputCurrent: 16,
    maxShortCircuitCurrent: 20,
    outputVoltage: 230,
    phases: 1
  }
};