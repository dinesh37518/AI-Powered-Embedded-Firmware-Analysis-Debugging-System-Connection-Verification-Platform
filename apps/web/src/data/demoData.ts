import type {
  ActivityEvent,
  ClarificationQuestion,
  ConnectionMapping,
  CorrectionProposal,
  EngineeringFinding,
  EvidenceNode,
  EvidenceRelationship,
  FirmwareArtifact,
  HardwareImage,
  Project,
  SchematicArtifact,
  VerificationResult,
} from '@/types/semiconai';

/**
 * PHASE 01 DEMONSTRATION DATASET
 * Every record is explicitly marked `isDemo: true` and presents illustrative
 * software-only verification artifacts without claiming live backend execution.
 */

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'proj-stm32-hub',
    name: 'STM32F401 Sensor Hub & Telemetry Node',
    description:
      'Industrial environmental telemetry node pairing STM32F401RE with BME280 I2C sensor, CP2102 USB-UART bridge, and 5V warning buzzer.',
    mcuId: 'stm32f401re',
    boardName: 'Nucleo-F401RE + Custom Sensor Carrier',
    nominalRailV: '3.3V',
    framework: 'STM32 HAL / Cube',
    projectDomain: 'Industrial Sensor Telemetry',
    status: 'ISSUES_DETECTED',
    createdAt: '2026-11-20T09:00:00Z',
    updatedAt: '2026-11-29T11:40:00Z',
    lastModified: '2026-11-29 11:40 UTC',
    archivedAt: null,
    author: 'Demo Reference',
    workflowStep: 4,
    artifactCounts: {
      firmware: 3,
      schematics: 1,
      photos: 1,
      datasheets: 2,
      configs: 1,
    },
    isDemo: true,
  },
  {
    id: 'proj-esp32-env',
    name: 'ESP32-WROOM-32 Smart Grid Monitor',
    description:
      'Wi-Fi power telemetry module with external SPI metering IC, OLED I2C panel, and analog CT burden front-end.',
    mcuId: 'esp32-wroom-32',
    boardName: 'ESP32-DevKitC v4 Reference',
    nominalRailV: 'Mixed (3.3V/5V)',
    framework: 'ESP-IDF',
    projectDomain: 'Smart Grid Power Telemetry',
    status: 'NEEDS_CLARIFICATION',
    createdAt: '2026-11-22T14:20:00Z',
    updatedAt: '2026-11-28T19:15:00Z',
    lastModified: '2026-11-28 19:15 UTC',
    archivedAt: null,
    author: 'Demo Reference',
    workflowStep: 5,
    artifactCounts: {
      firmware: 2,
      schematics: 1,
      photos: 1,
      datasheets: 1,
      configs: 1,
    },
    isDemo: true,
  },
  {
    id: 'proj-rp2040-motor',
    name: 'RP2040 Stepper Motion Controller',
    description:
      'Dual-axis stepper controller over UART command bus with PIO step/dir timing and limit-switch GPIO matrix.',
    mcuId: 'rp2040',
    boardName: 'Raspberry Pi Pico Carrier v1.2',
    nominalRailV: '3.3V',
    framework: 'Pico SDK',
    projectDomain: 'Motion Control Firmware',
    status: 'READY_FOR_REVIEW',
    createdAt: '2026-11-25T10:00:00Z',
    updatedAt: '2026-11-27T16:05:00Z',
    lastModified: '2026-11-27 16:05 UTC',
    archivedAt: null,
    author: 'Demo Reference',
    workflowStep: 6,
    artifactCounts: {
      firmware: 2,
      schematics: 1,
      photos: 0,
      datasheets: 1,
      configs: 1,
    },
    isDemo: true,
  },
];

export const DEMO_FIRMWARE_ARTIFACTS: FirmwareArtifact[] = [
  {
    id: 'fw-stm32-usart',
    projectId: 'proj-stm32-hub',
    fileName: 'usart_telemetry.c',
    path: 'Core/Src/usart_telemetry.c',
    language: 'c',
    sizeBytes: 1840,
    sha256Preview: '9f4b2c1a...e831',
    uploadedAt: '2026-11-29 10:12 UTC',
    status: 'PARSED_DEMO',
    isDemo: true,
    content: `/* SemiconAI Demo Firmware (STM32F401RE) - usart_telemetry.c */
#include "stm32f4xx_hal.h"

UART_HandleTypeDef huart1;

void MX_USART1_UART_Init(void) {
  huart1.Instance = USART1;
  huart1.Init.BaudRate = 115200;
  huart1.Init.WordLength = UART_WORDLENGTH_8B;
  huart1.Init.StopBits = UART_STOPBITS_1;
  huart1.Init.Parity = UART_PARITY_NONE;
  huart1.Init.Mode = UART_MODE_TX_RX;
  huart1.Init.HwFlowCtl = UART_HWCONTROL_NONE;
  HAL_UART_Init(&huart1);
}

void HAL_UART_MspInit(UART_HandleTypeDef* uartHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (uartHandle->Instance == USART1) {
    __HAL_RCC_USART1_CLK_ENABLE();
    __HAL_RCC_GPIOA_CLK_ENABLE();

    /* DEMO BUG (FND-001): Firmware initializes PA9/PA10 as USART1,
       while schematic connects CP2102 bridge on PA2/PA3 with TX-TX swap */
    GPIO_InitStruct.Pin = GPIO_PIN_9 | GPIO_PIN_10;
    GPIO_InitStruct.Mode = GPIO_MODE_AF_PP;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_VERY_HIGH;
    GPIO_InitStruct.Alternate = GPIO_AF7_USART1;
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
  }
}
`,
  },
  {
    id: 'fw-stm32-i2c',
    projectId: 'proj-stm32-hub',
    fileName: 'bme280_i2c.c',
    path: 'Core/Src/bme280_i2c.c',
    language: 'c',
    sizeBytes: 1490,
    sha256Preview: '3d81e0a2...77c4',
    uploadedAt: '2026-11-29 10:12 UTC',
    status: 'PARSED_DEMO',
    isDemo: true,
    content: `/* SemiconAI Demo Firmware (STM32F401RE) - bme280_i2c.c */
#include "stm32f4xx_hal.h"

I2C_HandleTypeDef hi2c1;

void MX_I2C1_Init(void) {
  hi2c1.Instance = I2C1;
  hi2c1.Init.ClockSpeed = 400000; /* 400 kHz Fast Mode requires 2.2k-4.7k pull-ups */
  hi2c1.Init.DutyCycle = I2C_DUTYCYCLE_2;
  hi2c1.Init.AddressingMode = I2C_ADDRESSINGMODE_7BIT;
  HAL_I2C_Init(&hi2c1);
}

void HAL_I2C_MspInit(I2C_HandleTypeDef* i2cHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (i2cHandle->Instance == I2C1) {
    __HAL_RCC_GPIOB_CLK_ENABLE();
    /* DEMO BUG (FND-002): Missing __HAL_RCC_I2C1_CLK_ENABLE() before I2C1 register access */

    GPIO_InitStruct.Pin = GPIO_PIN_6 | GPIO_PIN_7;
    GPIO_InitStruct.Mode = GPIO_MODE_AF_OD;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_VERY_HIGH;
    GPIO_InitStruct.Alternate = GPIO_AF4_I2C1;
    HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);
  }
}
`,
  },
  {
    id: 'fw-stm32-main',
    projectId: 'proj-stm32-hub',
    fileName: 'main.c',
    path: 'Core/Src/main.c',
    language: 'c',
    sizeBytes: 1120,
    sha256Preview: 'c102ab90...440f',
    uploadedAt: '2026-11-29 10:12 UTC',
    status: 'PARSED_DEMO',
    isDemo: true,
    content: `/* SemiconAI Demo Firmware (STM32F401RE) - main.c */
#include "stm32f4xx_hal.h"

extern void MX_USART1_UART_Init(void);
extern void MX_I2C1_Init(void);

volatile uint8_t alert_triggered = 0;

int main(void) {
  HAL_Init();
  MX_USART1_UART_Init();
  MX_I2C1_Init();

  while (1) {
    if (alert_triggered) {
      HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
    }
    HAL_Delay(250);
  }
}
`,
  },
  {
    id: 'fw-esp32-main',
    projectId: 'proj-esp32-env',
    fileName: 'grid_monitor.c',
    path: 'main/grid_monitor.c',
    language: 'c',
    sizeBytes: 1320,
    sha256Preview: '77a11c33...b219',
    uploadedAt: '2026-11-28 18:45 UTC',
    status: 'PARSED_DEMO',
    isDemo: true,
    content: `/* SemiconAI Demo Firmware (ESP32-WROOM-32) - grid_monitor.c */
#include "driver/gpio.h"
#include "driver/adc.h"

#define CT_ADC_CHANNEL ADC1_CHANNEL_6 /* GPIO34 */
#define RELAY_DRV_GPIO GPIO_NUM_12    /* Strapping pin MTDI! */

void app_main(void) {
  gpio_set_direction(RELAY_DRV_GPIO, GPIO_MODE_OUTPUT);
  adc1_config_width(ADC_WIDTH_BIT_12);
  adc1_config_channel_atten(CT_ADC_CHANNEL, ADC_ATTEN_DB_11);
}
`,
  },
  {
    id: 'fw-rp2040-main',
    projectId: 'proj-rp2040-motor',
    fileName: 'stepper_ctrl.c',
    path: 'src/stepper_ctrl.c',
    language: 'c',
    sizeBytes: 980,
    sha256Preview: 'a449b120...10c9',
    uploadedAt: '2026-11-27 15:40 UTC',
    status: 'PARSED_DEMO',
    isDemo: true,
    content: `/* SemiconAI Demo Firmware (RP2040) - stepper_ctrl.c */
#include "pico/stdlib.h"
#include "hardware/uart.h"

int main(void) {
  stdio_init_all();
  uart_init(uart0, 115200);
  gpio_set_function(0, GPIO_FUNC_UART);
  gpio_set_function(1, GPIO_FUNC_UART);
  return 0;
}
`,
  },
];

export const DEMO_SCHEMATICS: SchematicArtifact[] = [
  {
    id: 'sch-stm32-hub',
    projectId: 'proj-stm32-hub',
    fileName: 'sensor_hub_revB.kicad_sch',
    format: 'kicad_sch',
    sizeBytes: 42800,
    uploadedAt: '2026-11-29 10:14 UTC',
    extractionTier: 'TIER_1_KICAD',
    isDemo: true,
    components: [
      {
        designator: 'U1',
        partName: 'STM32F401RET6',
        nominalRailV: '3.3V',
        x: 60,
        y: 55,
        width: 190,
        height: 195,
        pins: [
          { pinNumber: '16', pinName: 'PA2', netName: 'USB_UART_TX' },
          { pinNumber: '17', pinName: 'PA3', netName: 'USB_UART_RX' },
          { pinNumber: '42', pinName: 'PA9', netName: 'USB_UART_TX' },
          { pinNumber: '43', pinName: 'PA10', netName: 'NC_TESTPAD' },
          { pinNumber: '58', pinName: 'PB6', netName: 'I2C1_SCL' },
          { pinNumber: '59', pinName: 'PB7', netName: 'I2C1_SDA' },
        ],
      },
      {
        designator: 'J2',
        partName: 'CP2102_UART_HDR',
        nominalRailV: '3.3V',
        x: 375,
        y: 55,
        width: 165,
        height: 95,
        pins: [
          { pinNumber: '1', pinName: 'TXD', netName: 'USB_UART_TX' },
          { pinNumber: '2', pinName: 'RXD', netName: 'USB_UART_RX' },
          { pinNumber: '3', pinName: 'GND', netName: 'GND' },
        ],
      },
      {
        designator: 'U2',
        partName: 'BME280_SENSOR',
        nominalRailV: '3.3V',
        x: 375,
        y: 175,
        width: 165,
        height: 95,
        pins: [
          { pinNumber: '1', pinName: 'SCL', netName: 'I2C1_SCL' },
          { pinNumber: '2', pinName: 'SDA', netName: 'I2C1_SDA' },
          { pinNumber: '3', pinName: 'VDD', netName: '+3V3' },
        ],
      },
    ],
    nets: [
      {
        id: 'net-uart-tx',
        name: 'USB_UART_TX',
        endpoints: ['U1.PA2', 'U1.PA9', 'J2.TXD'],
        nominalVoltageV: '3.3V',
        hasPullUp: false,
        extractionTier: 'TIER_1_KICAD',
        state: 'VERIFIED',
      },
      {
        id: 'net-uart-rx',
        name: 'USB_UART_RX',
        endpoints: ['U1.PA3', 'J2.RXD'],
        nominalVoltageV: '3.3V',
        hasPullUp: false,
        extractionTier: 'TIER_1_KICAD',
        state: 'VERIFIED',
      },
      {
        id: 'net-i2c-scl',
        name: 'I2C1_SCL',
        endpoints: ['U1.PB6', 'U2.SCL'],
        nominalVoltageV: '3.3V',
        hasPullUp: false,
        extractionTier: 'TIER_1_KICAD',
        state: 'VERIFIED',
      },
      {
        id: 'net-i2c-sda',
        name: 'I2C1_SDA',
        endpoints: ['U1.PB7', 'U2.SDA'],
        nominalVoltageV: '3.3V',
        hasPullUp: false,
        extractionTier: 'TIER_1_KICAD',
        state: 'VERIFIED',
      },
    ],
  },
];

export const DEMO_HARDWARE_IMAGES: HardwareImage[] = [
  {
    id: 'img-stm32-board',
    projectId: 'proj-stm32-hub',
    fileName: 'breadboard_top_view_demo.png',
    uploadedAt: '2026-11-29 10:16 UTC',
    resolution: '1600 x 1000 px',
    isDemo: true,
    disclaimer:
      'Photographs cannot establish hidden PCB traces, internal wire breaks, solder integrity, or measure physical voltage, current, or continuity.',
    annotations: [
      {
        id: 'vis-1',
        label: 'Nucleo-F401RE Board Silkscreen',
        componentName: 'STM32F401RE Dev Board',
        xPct: 12,
        yPct: 16,
        wPct: 38,
        hPct: 68,
        state: 'SUSPECTED',
        observationText:
          'Visible silkscreen header pins PA2/PA3 and PB6/PB7 detected; physical soldering underside not observable.',
      },
      {
        id: 'vis-2',
        label: 'BME280 Breakout (I2C)',
        componentName: 'BME280 4-Pin Module',
        suspectedMcuPin: 'PB6 / PB7',
        xPct: 62,
        yPct: 20,
        wPct: 26,
        hPct: 26,
        state: 'SUSPECTED',
        observationText:
          'Two jumper leads appear routed toward CN10 PB6/PB7; no visible discrete pull-up resistors on carrier.',
      },
      {
        id: 'vis-3',
        label: 'Occluded Buzzer Wire Region',
        componentName: 'Piezo Buzzer Module (5V? / 3.3V?)',
        suspectedMcuPin: 'PA0 (Occluded)',
        xPct: 58,
        yPct: 58,
        wPct: 30,
        hPct: 28,
        state: 'UNKNOWN',
        occlusionNote: 'Ribbon harness obscures exact destination pin between PA0, PA1, and PA2.',
        observationText:
          'Wire enters header zone beneath ribbon cable; destination pin and supply rail require user confirmation.',
      },
    ],
  },
];

export const DEMO_CONNECTIONS: ConnectionMapping[] = [
  {
    id: 'conn-1',
    projectId: 'proj-stm32-hub',
    mcuPin: 'PA9',
    peripheralBus: 'UART',
    firmwareSignal: 'USART1_TX',
    externalComponent: 'CP2102 USB-UART',
    externalPin: 'TXD',
    netName: 'USB_UART_TX',
    nominalVoltageV: '3.3V',
    pullConfig: 'NONE',
    source: 'SCHEMATIC',
    state: 'VERIFIED',
    conflictSummary: 'TX-to-TX contention + firmware initializes USART1 on PA9/PA10 while CP2102 RXD connects to PA3.',
  },
  {
    id: 'conn-2',
    projectId: 'proj-stm32-hub',
    mcuPin: 'PB6',
    peripheralBus: 'I2C',
    firmwareSignal: 'I2C1_SCL',
    externalComponent: 'BME280',
    externalPin: 'SCL',
    netName: 'I2C1_SCL',
    nominalVoltageV: '3.3V',
    pullConfig: 'NONE',
    source: 'SCHEMATIC',
    state: 'VERIFIED',
    conflictSummary: 'No external pull-up resistor detected on open-drain 400 kHz I2C SCL net.',
  },
  {
    id: 'conn-3',
    projectId: 'proj-stm32-hub',
    mcuPin: 'PB7',
    peripheralBus: 'I2C',
    firmwareSignal: 'I2C1_SDA',
    externalComponent: 'BME280',
    externalPin: 'SDA',
    netName: 'I2C1_SDA',
    nominalVoltageV: '3.3V',
    pullConfig: 'NONE',
    source: 'SCHEMATIC',
    state: 'VERIFIED',
    conflictSummary: 'No external pull-up resistor detected on open-drain 400 kHz I2C SDA net.',
  },
  {
    id: 'conn-4',
    projectId: 'proj-stm32-hub',
    mcuPin: 'PA0',
    peripheralBus: 'GPIO',
    firmwareSignal: 'Unassigned in firmware',
    externalComponent: 'Buzzer Module',
    externalPin: 'SIG',
    netName: 'BUZZER_SIG_SUSPECTED',
    nominalVoltageV: '5.0V (Unconfirmed)',
    pullConfig: 'NONE',
    source: 'VISUAL_SUSPECTED',
    state: 'UNKNOWN',
    conflictSummary: 'Occluded in photo; PA0 is NOT 5V-tolerant if buzzer drives 5V.',
  },
  {
    id: 'conn-5',
    projectId: 'proj-esp32-env',
    mcuPin: 'GPIO12',
    peripheralBus: 'GPIO',
    firmwareSignal: 'RELAY_DRV_GPIO',
    externalComponent: 'Relay Optocoupler',
    externalPin: 'IN1',
    netName: 'RELAY_CTRL',
    nominalVoltageV: '3.3V',
    pullConfig: 'EXT_10K_UP',
    source: 'MANUAL',
    state: 'USER_CONFIRMED',
    conflictSummary: 'External pull-up on strapping pin GPIO12 forces 1.8V flash voltage at boot.',
  },
];

export const DEMO_FINDINGS: EngineeringFinding[] = [
  {
    id: 'FND-001',
    projectId: 'proj-stm32-hub',
    ruleId: 'XDOM_UART_TX_TX_SWAP',
    title: 'UART Pin & Crossover Mismatch (USART1 PA9/PA10 vs. CP2102 TXD/RXD)',
    category: 'CROSS_DOMAIN',
    severity: 'CRITICAL',
    epistemicState: 'VERIFIED',
    filePath: 'Core/Src/usart_telemetry.c',
    lineNumber: 24,
    mcuPin: 'PA9',
    netName: 'USB_UART_TX',
    softwareVerifiable: true,
    requiresPhysicalBenchCheck: false,
    evidenceNodeIds: ['ev-fw-uart', 'ev-pin-pa9', 'ev-net-uart', 'ev-fnd-1'],
    explanation:
      'Firmware configures PA9/PA10 as USART1_TX/RX (AF7), whereas schematic netlist connects CP2102 TXD to both PA9 and PA2 (TX-to-TX bus contention) and leaves PA10 unconnected (NC_TESTPAD).',
    recommendedAction:
      'Align firmware to USART2 on PA2/PA3 if matching Nucleo VCP, and cross TX↔RX between MCU and CP2102 in schematic.',
    isDemo: true,
  },
  {
    id: 'FND-002',
    projectId: 'proj-stm32-hub',
    ruleId: 'XDOM_I2C_CLK_AND_PULLUP',
    title: 'Missing I2C1 Peripheral Clock Enable & Schematic External Pull-Ups',
    category: 'CROSS_DOMAIN',
    severity: 'HIGH',
    epistemicState: 'VERIFIED',
    filePath: 'Core/Src/bme280_i2c.c',
    lineNumber: 18,
    mcuPin: 'PB6',
    netName: 'I2C1_SCL',
    softwareVerifiable: true,
    requiresPhysicalBenchCheck: false,
    evidenceNodeIds: ['ev-fw-i2c', 'ev-ds-i2c', 'ev-fnd-2'],
    explanation:
      'HAL_I2C_MspInit enables GPIOB clock only and omits __HAL_RCC_I2C1_CLK_ENABLE(). Additionally, KiCad nets I2C1_SCL and I2C1_SDA show zero pull-up resistors to +3V3 for 400 kHz Fast Mode.',
    recommendedAction:
      'Add __HAL_RCC_I2C1_CLK_ENABLE() in bme280_i2c.c and place 4.7 kΩ pull-up resistors to 3.3V on PB6/PB7.',
    isDemo: true,
  },
  {
    id: 'FND-003',
    projectId: 'proj-stm32-hub',
    ruleId: 'VIS_OCCLUDED_5V_RISK',
    title: 'Occluded Buzzer Connection Near Non-5V-Tolerant PA0',
    category: 'VISUAL_AMBIGUITY',
    severity: 'HIGH',
    epistemicState: 'SUSPECTED',
    mcuPin: 'PA0',
    netName: 'BUZZER_SIG_SUSPECTED',
    softwareVerifiable: true,
    requiresPhysicalBenchCheck: false,
    evidenceNodeIds: ['ev-vis-buzzer', 'ev-usr-clr1'],
    explanation:
      'Board photo shows a buzzer lead entering the CN8 header region behind a ribbon harness near PA0 (3.3V-only TTa pin). Exact pin and driver voltage cannot be determined visually.',
    recommendedAction:
      'Resolve Clarification Question CLR-001 to confirm target header pin and supply voltage.',
    isDemo: true,
  },
  {
    id: 'FND-004',
    projectId: 'proj-stm32-hub',
    ruleId: 'BENCH_PHYSICAL_CHECK_REQUIRED',
    title: 'Physical Solder Continuity & Supply Rail Ripple Outside Software Scope',
    category: 'PHYSICAL_BOUNDARY',
    severity: 'INFO',
    epistemicState: 'UNKNOWN',
    softwareVerifiable: false,
    requiresPhysicalBenchCheck: true,
    evidenceNodeIds: ['ev-vis-buzzer'],
    explanation:
      'SemiconAI operates purely on digital firmware, schematics, and photos. Actual breadboard contact resistance, cold solder joints, and 3.3V LDO transient droop require multimeter/oscilloscope measurement.',
    recommendedAction:
      'Verify continuity and nominal 3.3V rail stability on physical hardware before power-on.',
    isDemo: true,
  },
  {
    id: 'FND-005',
    projectId: 'proj-esp32-env',
    ruleId: 'XDOM_STRAPPING_BOOT_CONFLICT',
    title: 'ESP32 GPIO12 External Pull-Up Risks Boot Flash Voltage Mis-Selection',
    category: 'PIN_MUX',
    severity: 'CRITICAL',
    epistemicState: 'USER_CONFIRMED',
    filePath: 'main/grid_monitor.c',
    lineNumber: 6,
    mcuPin: 'GPIO12',
    netName: 'RELAY_CTRL',
    softwareVerifiable: true,
    requiresPhysicalBenchCheck: false,
    evidenceNodeIds: [],
    explanation:
      'User-confirmed 10 kΩ external pull-up on MTDI (GPIO12) pulls strapping pin HIGH at reset, selecting 1.8V VDD_SDIO instead of 3.3V flash voltage.',
    recommendedAction: 'Move RELAY_DRV_GPIO to a non-strapping output pin such as GPIO25 or GPIO26.',
    isDemo: true,
  },
];

export const DEMO_EVIDENCE_NODES: EvidenceNode[] = [
  {
    id: 'ev-fw-uart',
    projectId: 'proj-stm32-hub',
    category: 'firmware_config',
    label: 'USART1 Init (PA9 / PA10)',
    subtitle: 'usart_telemetry.c:24 (Demo AST)',
    state: 'VERIFIED',
    sourceArtifact: 'Core/Src/usart_telemetry.c',
    sourceLocation: 'Line 24–29',
    details: { Peripheral: 'USART1', Pins: 'PA9 (TX), PA10 (RX)', AF: 'GPIO_AF7_USART1', Baud: '115200' },
    position: { x: 40, y: 40 },
    isDemo: true,
  },
  {
    id: 'ev-pin-pa9',
    projectId: 'proj-stm32-hub',
    category: 'mcu_pin',
    label: 'MCU Pin PA9 (Pin 42)',
    subtitle: 'STM32F401RE Profile',
    state: 'VERIFIED',
    sourceArtifact: 'MCU Library (STM32F401RE)',
    sourceLocation: 'DS9716 Table 9',
    details: { SupportedAF: 'AF7: USART1_TX', FiveVTolerant: 'Yes (FT)', PackagePin: '42' },
    position: { x: 320, y: 20 },
    isDemo: true,
  },
  {
    id: 'ev-net-uart',
    projectId: 'proj-stm32-hub',
    category: 'schematic_net',
    label: 'Net: USB_UART_TX',
    subtitle: 'sensor_hub_revB.kicad_sch',
    state: 'VERIFIED',
    sourceArtifact: 'sensor_hub_revB.kicad_sch',
    sourceLocation: 'Sheet 1 / Net USB_UART_TX',
    details: { Endpoints: 'U1.PA2, U1.PA9, J2.TXD', Issue: 'TXD wired to MCU TX pin' },
    position: { x: 320, y: 155 },
    isDemo: true,
  },
  {
    id: 'ev-fnd-1',
    projectId: 'proj-stm32-hub',
    category: 'engineering_finding',
    label: 'Finding FND-001 (Critical)',
    subtitle: 'UART Pin & TX-TX Contention',
    state: 'VERIFIED',
    sourceArtifact: 'Demo Consistency Rule',
    sourceLocation: 'XDOM_UART_TX_TX_SWAP',
    details: { Severity: 'CRITICAL', Status: 'Open in Demo' },
    position: { x: 640, y: 85 },
    isDemo: true,
  },
  {
    id: 'ev-fw-i2c',
    projectId: 'proj-stm32-hub',
    category: 'peripheral',
    label: 'Peripheral I2C1 (400 kHz)',
    subtitle: 'bme280_i2c.c:18 (PB6/PB7)',
    state: 'VERIFIED',
    sourceArtifact: 'Core/Src/bme280_i2c.c',
    sourceLocation: 'Line 14–22',
    details: { Mode: 'GPIO_MODE_AF_OD', MissingCall: '__HAL_RCC_I2C1_CLK_ENABLE()' },
    position: { x: 40, y: 270 },
    isDemo: true,
  },
  {
    id: 'ev-ds-i2c',
    projectId: 'proj-stm32-hub',
    category: 'datasheet_evidence',
    label: 'Datasheet DS9716 §6.3.19',
    subtitle: 'I2C Fast Mode Pull-Up Spec',
    state: 'VERIFIED',
    sourceArtifact: 'ST DS9716 Rev 11',
    sourceLocation: 'Page 84, I2C Characteristics',
    details: { Requirement: 'External 2.2kΩ–4.7kΩ pull-ups required for 400 kHz' },
    position: { x: 320, y: 290 },
    isDemo: true,
  },
  {
    id: 'ev-fnd-2',
    projectId: 'proj-stm32-hub',
    category: 'engineering_finding',
    label: 'Finding FND-002 (High)',
    subtitle: 'Missing RCC Clock & Pull-Ups',
    state: 'VERIFIED',
    sourceArtifact: 'Demo Consistency Rule',
    sourceLocation: 'XDOM_I2C_CLK_AND_PULLUP',
    details: { Severity: 'HIGH', Status: 'Open in Demo' },
    position: { x: 640, y: 280 },
    isDemo: true,
  },
  {
    id: 'ev-vis-buzzer',
    projectId: 'proj-stm32-hub',
    category: 'hardware_observation',
    label: 'Photo BBox: Occluded Buzzer',
    subtitle: 'breadboard_top_view_demo.png',
    state: 'SUSPECTED',
    sourceArtifact: 'breadboard_top_view_demo.png',
    sourceLocation: 'Region [58%, 58%]',
    details: { Occlusion: 'Ribbon cable covers PA0–PA2 header', Confidence: 'Heuristic Demo' },
    position: { x: 40, y: 420 },
    isDemo: true,
  },
  {
    id: 'ev-usr-clr1',
    projectId: 'proj-stm32-hub',
    category: 'user_confirmation',
    label: 'Clarification CLR-001',
    subtitle: 'Awaiting Engineer Confirmation',
    state: 'UNKNOWN',
    sourceArtifact: 'AI Clarification Queue',
    sourceLocation: 'CLR-001',
    details: { Question: 'Confirm buzzer destination pin & rail voltage' },
    position: { x: 380, y: 420 },
    isDemo: true,
  },
];

export const DEMO_EVIDENCE_EDGES: EvidenceRelationship[] = [
  {
    id: 'edge-1',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-fw-uart',
    targetId: 'ev-pin-pa9',
    relationship: 'MAPS_TO',
    label: 'MAPS_TO',
  },
  {
    id: 'edge-2',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-fw-uart',
    targetId: 'ev-net-uart',
    relationship: 'CONTRADICTS',
    label: 'CONTRADICTS',
  },
  {
    id: 'edge-3',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-net-uart',
    targetId: 'ev-fnd-1',
    relationship: 'DERIVES',
    label: 'DERIVES',
  },
  {
    id: 'edge-4',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-pin-pa9',
    targetId: 'ev-fnd-1',
    relationship: 'SUPPORTS',
    label: 'SUPPORTS',
  },
  {
    id: 'edge-5',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-fw-i2c',
    targetId: 'ev-ds-i2c',
    relationship: 'CONTRADICTS',
    label: 'CONTRADICTS',
  },
  {
    id: 'edge-6',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-ds-i2c',
    targetId: 'ev-fnd-2',
    relationship: 'DERIVES',
    label: 'DERIVES',
  },
  {
    id: 'edge-7',
    projectId: 'proj-stm32-hub',
    sourceId: 'ev-vis-buzzer',
    targetId: 'ev-usr-clr1',
    relationship: 'CLARIFIES',
    label: 'NEEDS CLARIFICATION',
  },
];

export const DEMO_CLARIFICATIONS: ClarificationQuestion[] = [
  {
    id: 'CLR-001',
    projectId: 'proj-stm32-hub',
    findingId: 'FND-003',
    title: 'Confirm Occluded Buzzer Wire Destination & Voltage Rail',
    question:
      'In breadboard_top_view_demo.png, the yellow lead from the piezo buzzer disappears behind a ribbon cable near CN8 (PA0–PA2). Which MCU pin does it connect to, and is the buzzer module powered at 3.3V or 5V?',
    missingInformation:
      'Pin endpoint occluded in photograph; PA0–PA2 are NOT 5V-tolerant on STM32F401RE.',
    evidenceContext: ['breadboard_top_view_demo.png [BBox: vis-3]', 'STM32F401RE Pin PA0 (TTa 3.3V only)'],
    options: [
      'Connected to PA0, driven at 3.3V',
      'Connected to PA0, module powered at 5V (Potential Pin Overvoltage)',
      'Connected to PA9 (5V-tolerant FT pin) via off-frame jumper',
      'Cannot verify in software (Requires physical bench inspection)',
    ],
    status: 'PENDING',
    isDemo: true,
  },
  {
    id: 'CLR-002',
    projectId: 'proj-stm32-hub',
    findingId: 'FND-002',
    title: 'Confirm Whether BME280 Breakout Includes Integrated Pull-Ups',
    question:
      'The KiCad schematic omits discrete I2C pull-up resistors on PB6/PB7, yet an off-the-shelf BME280 breakout board appears in the reference photo. Does that breakout board include onboard 4.7 kΩ / 10 kΩ pull-up resistors to 3.3V?',
    missingInformation: 'Breakout module schematic not included alongside main KiCad schematic.',
    evidenceContext: ['sensor_hub_revB.kicad_sch (I2C1_SCL/SDA)', 'Core/Src/bme280_i2c.c:8 (400 kHz)'],
    options: [
      'Yes, BME280 breakout board has onboard 10 kΩ pull-ups to 3.3V',
      'No, pull-ups must be added on main PCB schematic',
      'Cannot verify in software',
    ],
    status: 'PENDING',
    isDemo: true,
  },
];

export const DEMO_CORRECTIONS: CorrectionProposal[] = [
  {
    id: 'PATCH-001',
    projectId: 'proj-stm32-hub',
    findingId: 'FND-002',
    title: 'Enable Missing I2C1 Peripheral Clock in HAL_I2C_MspInit',
    targetFilePath: 'Core/Src/bme280_i2c.c',
    explanation:
      'Adds __HAL_RCC_I2C1_CLK_ENABLE() immediately after __HAL_RCC_GPIOB_CLK_ENABLE() so I2C1 registers are clocked prior to AF4 pin initialization.',
    supportingEvidenceIds: ['ev-fw-i2c', 'ev-ds-i2c', 'ev-fnd-2'],
    expectedImpact: 'Resolves firmware clock-enable portion of FND-002; external pull-up check remains until schematic or CLR-002 confirmation.',
    dryRunStatus: 'DEMO_SYNTAX_OK',
    approvalStatus: 'PENDING_REVIEW',
    isDemo: true,
    originalCode: `void HAL_I2C_MspInit(I2C_HandleTypeDef* i2cHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (i2cHandle->Instance == I2C1) {
    __HAL_RCC_GPIOB_CLK_ENABLE();
    /* DEMO BUG (FND-002): Missing __HAL_RCC_I2C1_CLK_ENABLE() before I2C1 register access */

    GPIO_InitStruct.Pin = GPIO_PIN_6 | GPIO_PIN_7;
    GPIO_InitStruct.Mode = GPIO_MODE_AF_OD;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_VERY_HIGH;
    GPIO_InitStruct.Alternate = GPIO_AF4_I2C1;
    HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);
  }
}`,
    proposedCode: `void HAL_I2C_MspInit(I2C_HandleTypeDef* i2cHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (i2cHandle->Instance == I2C1) {
    __HAL_RCC_GPIOB_CLK_ENABLE();
    __HAL_RCC_I2C1_CLK_ENABLE();

    GPIO_InitStruct.Pin = GPIO_PIN_6 | GPIO_PIN_7;
    GPIO_InitStruct.Mode = GPIO_MODE_AF_OD;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_VERY_HIGH;
    GPIO_InitStruct.Alternate = GPIO_AF4_I2C1;
    HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);
  }
}`,
  },
  {
    id: 'PATCH-002',
    projectId: 'proj-stm32-hub',
    findingId: 'FND-001',
    title: 'Switch Firmware Telemetry Port from USART1 (PA9/PA10) to USART2 (PA2/PA3)',
    targetFilePath: 'Core/Src/usart_telemetry.c',
    explanation:
      'Aligns telemetry UART instance to USART2 on PA2/PA3 matching Nucleo ST-LINK VCP and schematic routing (note: TXD↔TXD schematic jumper swap must also be corrected on hardware).',
    supportingEvidenceIds: ['ev-fw-uart', 'ev-pin-pa9', 'ev-net-uart', 'ev-fnd-1'],
    expectedImpact: 'Eliminates PA9 pin mismatch in firmware; hardware TX-to-TX advisory remains active until schematic netlist update.',
    dryRunStatus: 'NEEDS_HARDWARE_CHANGE',
    approvalStatus: 'PENDING_REVIEW',
    isDemo: true,
    originalCode: `UART_HandleTypeDef huart1;

void MX_USART1_UART_Init(void) {
  huart1.Instance = USART1;
  huart1.Init.BaudRate = 115200;
  HAL_UART_Init(&huart1);
}

void HAL_UART_MspInit(UART_HandleTypeDef* uartHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (uartHandle->Instance == USART1) {
    __HAL_RCC_USART1_CLK_ENABLE();
    __HAL_RCC_GPIOA_CLK_ENABLE();
    GPIO_InitStruct.Pin = GPIO_PIN_9 | GPIO_PIN_10;
    GPIO_InitStruct.Alternate = GPIO_AF7_USART1;
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
  }
}`,
    proposedCode: `UART_HandleTypeDef huart2;

void MX_USART2_UART_Init(void) {
  huart2.Instance = USART2;
  huart2.Init.BaudRate = 115200;
  HAL_UART_Init(&huart2);
}

void HAL_UART_MspInit(UART_HandleTypeDef* uartHandle) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  if (uartHandle->Instance == USART2) {
    __HAL_RCC_USART2_CLK_ENABLE();
    __HAL_RCC_GPIOA_CLK_ENABLE();
    GPIO_InitStruct.Pin = GPIO_PIN_2 | GPIO_PIN_3;
    GPIO_InitStruct.Alternate = GPIO_AF7_USART2;
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
  }
}`,
  },
];

export const DEMO_VERIFICATION_HISTORY: VerificationResult[] = [
  {
    id: 'VER-RUN-02',
    projectId: 'proj-stm32-hub',
    revisionLabel: 'Rev 02 (Demo Current Snapshot)',
    executedAt: '2026-11-29 11:40 UTC',
    isDemo: true,
    passedCount: 4,
    failedCount: 2,
    suspectedCount: 1,
    unknownCount: 1,
    checks: [
      {
        id: 'CHK-01',
        category: 'Firmware Static',
        name: 'ISR Shared Variable Volatile Check',
        result: 'PASSED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['Core/Src/main.c:7'],
        summary: 'alert_triggered is properly declared volatile.',
      },
      {
        id: 'CHK-02',
        category: 'MCU Pin Mux',
        name: 'PA9 / PA10 Alternate Function Legality',
        result: 'PASSED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['ev-pin-pa9'],
        summary: 'PA9/PA10 support GPIO_AF7_USART1 on STM32F401RE silicon.',
      },
      {
        id: 'CHK-03',
        category: 'MCU Pin Mux',
        name: 'PB6 / PB7 I2C1 Alternate Function & Open-Drain Mode',
        result: 'PASSED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['ev-fw-i2c'],
        summary: 'PB6/PB7 support AF4_I2C1 and firmware uses GPIO_MODE_AF_OD.',
      },
      {
        id: 'CHK-04',
        category: 'System Connection',
        name: 'Nominal 3.3V Rail Agreement (MCU vs. BME280)',
        result: 'PASSED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['sch-stm32-hub'],
        summary: 'U1 and U2 share nominal +3V3 supply domain.',
      },
      {
        id: 'CHK-05',
        category: 'Firmware ↔ Hardware',
        name: 'UART Peripheral-to-Schematic Crossover Alignment',
        result: 'FAILED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['ev-fw-uart', 'ev-net-uart', 'ev-fnd-1'],
        summary: 'USART1 PA9/PA10 conflicts with PA2/PA3 schematic routing and TXD-TXD short.',
      },
      {
        id: 'CHK-06',
        category: 'Firmware ↔ Hardware',
        name: 'I2C1 Peripheral Clock & External Pull-Up Verification',
        result: 'FAILED',
        epistemicState: 'VERIFIED',
        evidenceRefs: ['ev-fw-i2c', 'ev-ds-i2c', 'ev-fnd-2'],
        summary: 'Missing __HAL_RCC_I2C1_CLK_ENABLE() and no schematic pull-ups on SDA/SCL.',
      },
      {
        id: 'CHK-07',
        category: 'System Connection',
        name: 'Visual Buzzer Lead Destination & Voltage Check',
        result: 'SUSPECTED',
        epistemicState: 'SUSPECTED',
        evidenceRefs: ['ev-vis-buzzer'],
        summary: 'Occluded lead near PA0 requires CLR-001 confirmation.',
      },
      {
        id: 'CHK-08',
        category: 'Physical Bench Required',
        name: 'Physical Solder Continuity & Rail Ripple Verification',
        result: 'UNKNOWN',
        epistemicState: 'UNKNOWN',
        evidenceRefs: ['FND-004'],
        summary: 'Physical electrical measurements cannot be performed in software.',
      },
    ],
  },
  {
    id: 'VER-RUN-01',
    projectId: 'proj-stm32-hub',
    revisionLabel: 'Rev 01 (Initial Firmware-Only Upload)',
    executedAt: '2026-11-29 10:15 UTC',
    isDemo: true,
    passedCount: 2,
    failedCount: 1,
    suspectedCount: 0,
    unknownCount: 3,
    checks: [],
  },
];

export const DEMO_ACTIVITIES: ActivityEvent[] = [
  {
    id: 'act-1',
    projectId: 'proj-stm32-hub',
    projectName: 'STM32F401 Sensor Hub & Telemetry Node',
    timestamp: '11:40 UTC',
    actor: 'Demo Workspace',
    summary: 'Loaded 2 cross-domain findings (FND-001, FND-002) and 1 visual ambiguity (FND-003) for review.',
    category: 'ANALYSIS',
  },
  {
    id: 'act-2',
    projectId: 'proj-stm32-hub',
    projectName: 'STM32F401 Sensor Hub & Telemetry Node',
    timestamp: '10:16 UTC',
    actor: 'Dineshkumar M',
    summary: 'Attached demonstration board photograph (breadboard_top_view_demo.png) with occlusion notice.',
    category: 'UPLOAD',
  },
  {
    id: 'act-3',
    projectId: 'proj-esp32-env',
    projectName: 'ESP32-WROOM-32 Smart Grid Monitor',
    timestamp: 'Yesterday',
    actor: 'Dineshkumar M',
    summary: 'Confirmed GPIO12 external 10 kΩ pull-up resistor in Manual Connection Studio (USER CONFIRMED).',
    category: 'CLARIFICATION',
  },
  {
    id: 'act-4',
    projectId: 'proj-rp2040-motor',
    projectName: 'RP2040 Stepper Motion Controller',
    timestamp: '2 days ago',
    actor: 'Demo Workspace',
    summary: 'Prepared reference demonstration verification report export template.',
    category: 'SYSTEM',
  },
];
