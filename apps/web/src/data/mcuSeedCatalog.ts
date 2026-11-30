/* eslint-disable */
// Auto-generated synchronized offline fallback catalog matching Phase 04 FastAPI & Supabase data.
// Live API (FastAPI) and authenticated Supabase PostgreSQL queries override this snapshot when available.

import type { MCUProfileFull } from '@/types/mcu';

export const MCU_FULL_SEED_CATALOG: Record<string, MCUProfileFull> = {
  "atmega328p": {
    "id": "atmega328p",
    "part_number": "ATmega328P",
    "manufacturer_id": "microchip",
    "manufacturer": "Microchip Technology",
    "family_id": "megaavr",
    "family": "megaAVR 8-bit",
    "device_category": "BARE_MCU",
    "architecture": "AVR 8-bit RISC",
    "core_type": "AVR Enhanced RISC",
    "core_count": 1,
    "revision": "ATmega328P (picoPower)",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "Multi-package profile verifying distinct pin mappings across DIP-28 and TQFP-32 (including ADC6/ADC7 exclusive to 32-pin TQFP/QFN packages and absent on DIP-28). Max clock scales with supply voltage.",
    "core_specs": {
      "cpu_architecture": "AVR 8-bit Harvard RISC",
      "core_type": "AVR Enhanced RISC",
      "core_count": 1,
      "cpu_frequency_mhz": 20,
      "flash_kb": 32,
      "flash_note": "32 KB In-System Programmable Flash",
      "sram_kb": 2,
      "eeprom_kb": 1,
      "rom_note": "No masked ROM; optional Flash bootloader section",
      "dma_capabilities": "No hardware DMA controller",
      "interrupt_controller": "AVR Vectored Interrupts + PCINT pin-change interrupts",
      "clock_architecture": "8 MHz calibrated internal RC oscillator; external crystal up to 20 MHz (4.5V–5.5V required for 20 MHz; <=10 MHz @ 2.7V; <=4 MHz @ 1.8V)",
      "operating_voltage_summary": "1.8V – 5.5V (speed grade dependent; 5.0V typ. for 16–20 MHz)",
      "temperature_range_c": "-40 to +85 / +105 °C (grade dependent)",
      "special_features": [
        "Speed-voltage derating: 4.5–5.5V required for 20 MHz; max 10 MHz @ 2.7V; max 4 MHz @ 1.8V",
        "DIP-28 omits ADC6 & ADC7 analog channels; TQFP-32 exposes ADC6 (Pin 19) & ADC7 (Pin 22)",
        "Active-low RESET (PC6) configurable via RSTDISBL fuse",
        "5V native I/O domain requires voltage translation when interfacing 3.3V MCUs"
      ],
      "strapping_pins": [
        "PC6 / RESET (DIP-28 Pin 1 / TQFP-32 Pin 29)"
      ]
    },
    "packages": [
      {
        "id": "atmega328p-dip28",
        "package_name": "DIP-28",
        "pin_count": 28,
        "geometry_type": "DIP",
        "diagram_verified": false,
        "package_notes": "28-pin PDIP (ATmega328P-PU). Exposes 6 ADC inputs (ADC0–ADC5); ADC6 and ADC7 are NOT present on DIP-28.",
        "pins": [
          {
            "id": "atmega-dip28-1",
            "package_name": "DIP-28",
            "physical_pin_number": "1",
            "gpio_name": "PC6",
            "port_name": "PORTC",
            "pin_type": "I/O / RESET",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Active-Low RESET",
            "alternate_functions": [
              "RESET",
              "PCINT14"
            ],
            "peripheral_mappings": [],
            "restrictions": "Requires external ~10kOhm pull-up to VCC when used as RESET.",
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-2",
            "package_name": "DIP-28",
            "physical_pin_number": "2",
            "gpio_name": "PD0",
            "port_name": "PORTD",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "RXD (USART0)",
              "PCINT16"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART0",
                "signal_name": "RXD",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": "Max 20 mA recommended DC (40 mA abs max).",
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-3",
            "package_name": "DIP-28",
            "physical_pin_number": "3",
            "gpio_name": "PD1",
            "port_name": "PORTD",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "TXD (USART0)",
              "PCINT17"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART0",
                "signal_name": "TXD",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-16",
            "package_name": "DIP-28",
            "physical_pin_number": "16",
            "gpio_name": "PB2",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SS (SPI0)",
              "OC1B (PWM)",
              "PCINT2"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "SS",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              },
              {
                "peripheral_id": "pwm_timer",
                "instance_name": "TIMER1",
                "signal_name": "OC1B",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-17",
            "package_name": "DIP-28",
            "physical_pin_number": "17",
            "gpio_name": "PB3",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "MOSI (SPI0)",
              "OC2A (PWM)",
              "PCINT3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "MOSI",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              },
              {
                "peripheral_id": "pwm_timer",
                "instance_name": "TIMER2",
                "signal_name": "OC2A",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-18",
            "package_name": "DIP-28",
            "physical_pin_number": "18",
            "gpio_name": "PB4",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "MISO (SPI0)",
              "PCINT4"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "MISO",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-19",
            "package_name": "DIP-28",
            "physical_pin_number": "19",
            "gpio_name": "PB5",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SCK (SPI0)",
              "PCINT5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "SCK",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-27",
            "package_name": "DIP-28",
            "physical_pin_number": "27",
            "gpio_name": "PC4",
            "port_name": "PORTC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC4",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SDA (TWI/I2C)",
              "ADC4",
              "PCINT12"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "TWI0",
                "signal_name": "SDA",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC4",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-dip28-28",
            "package_name": "DIP-28",
            "physical_pin_number": "28",
            "gpio_name": "PC5",
            "port_name": "PORTC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SCL (TWI/I2C)",
              "ADC5",
              "PCINT13"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "TWI0",
                "signal_name": "SCL",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC5",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — DIP-28 Pinout",
            "verification_status": "VERIFIED"
          }
        ]
      },
      {
        "id": "atmega328p-tqfp32",
        "package_name": "TQFP-32",
        "pin_count": 32,
        "geometry_type": "LQFP",
        "diagram_verified": false,
        "package_notes": "32-pin TQFP (ATmega328P-AU). Reassigns physical pin numbers and breaks out two extra analog-only channels ADC6 (#19) & ADC7 (#22) absent from DIP-28.",
        "pins": [
          {
            "id": "atmega-tqfp32-14",
            "package_name": "TQFP-32",
            "physical_pin_number": "14",
            "gpio_name": "PB2",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SS (SPI0)",
              "OC1B"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "SS",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-15",
            "package_name": "TQFP-32",
            "physical_pin_number": "15",
            "gpio_name": "PB3",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "MOSI (SPI0)",
              "OC2A"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "MOSI",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-16",
            "package_name": "TQFP-32",
            "physical_pin_number": "16",
            "gpio_name": "PB4",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "MISO (SPI0)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "MISO",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-17",
            "package_name": "TQFP-32",
            "physical_pin_number": "17",
            "gpio_name": "PB5",
            "port_name": "PORTB",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SCK (SPI0)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "SCK",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-19",
            "package_name": "TQFP-32",
            "physical_pin_number": "19",
            "gpio_name": "ADC6",
            "port_name": "ANALOG_ONLY",
            "pin_type": "Analog Input Only",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC6",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Analog Input",
            "alternate_functions": [
              "ADC6 (TQFP/QFN only)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC6",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": "ANALOG INPUT ONLY (not digital GPIO) and absent on DIP-28.",
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-22",
            "package_name": "TQFP-32",
            "physical_pin_number": "22",
            "gpio_name": "ADC7",
            "port_name": "ANALOG_ONLY",
            "pin_type": "Analog Input Only",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC7",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Analog Input",
            "alternate_functions": [
              "ADC7 (TQFP/QFN only)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC7",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": "ANALOG INPUT ONLY (not digital GPIO) and absent on DIP-28.",
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-27",
            "package_name": "TQFP-32",
            "physical_pin_number": "27",
            "gpio_name": "PC4",
            "port_name": "PORTC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC4",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SDA (TWI/I2C)",
              "ADC4"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "TWI0",
                "signal_name": "SDA",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-28",
            "package_name": "TQFP-32",
            "physical_pin_number": "28",
            "gpio_name": "PC5",
            "port_name": "PORTC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "SCL (TWI/I2C)",
              "ADC5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "TWI0",
                "signal_name": "SCL",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-29",
            "package_name": "TQFP-32",
            "physical_pin_number": "29",
            "gpio_name": "PC6",
            "port_name": "PORTC",
            "pin_type": "I/O / RESET",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Active-Low RESET",
            "alternate_functions": [
              "RESET",
              "PCINT14"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-30",
            "package_name": "TQFP-32",
            "physical_pin_number": "30",
            "gpio_name": "PD0",
            "port_name": "PORTD",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "RXD (USART0)",
              "PCINT16"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART0",
                "signal_name": "RXD",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          },
          {
            "id": "atmega-tqfp32-31",
            "package_name": "TQFP-32",
            "physical_pin_number": "31",
            "gpio_name": "PD1",
            "port_name": "PORTD",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 20.0,
            "reset_state": "Input Hi-Z",
            "alternate_functions": [
              "TXD (USART0)",
              "PCINT17"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART0",
                "signal_name": "TXD",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "DS40002061B"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Microchip DS40002061B — TQFP-32 Pinout",
            "verification_status": "VERIFIED"
          }
        ]
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "usart",
        "name": "USART0",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "Fixed on PD0 (RXD) and PD1 (TXD)",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "TWI (I2C Compatible)",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "Fixed on PC4 (SDA) and PC5 (SCL)",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI0",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "Fixed on PB2–PB5",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "10-bit SAR ADC",
        "instance_count": "6 ch (DIP-28) / 8 ch (TQFP-32)",
        "max_clock_or_rate": null,
        "notes": "Package-dependent channel count; scaled to AVCC/AREF",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "pwm_timer",
        "name": "Timer0 / Timer1 / Timer2",
        "instance_count": "3 timers (6 PWM ch)",
        "max_clock_or_rate": null,
        "notes": "8-bit (Timer0/2) + 16-bit (Timer1)",
        "verification_status": "VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "atmega-vcc-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Operating Voltage Range (VCC)",
        "symbol": "VCC",
        "min_value": 1.8,
        "typical_value": 5.0,
        "max_value": 5.5,
        "unit": "V",
        "conditions": "4.5–5.5V required for 20 MHz; 2.7–5.5V up to 10 MHz; 1.8–5.5V up to 4 MHz",
        "datasheet_ref": "Microchip DS40002061B",
        "verification_status": "VERIFIED"
      },
      {
        "id": "atmega-iio-rec",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Recommended Operating Current per I/O Pin",
        "symbol": "IOH / IOL",
        "min_value": null,
        "typical_value": null,
        "max_value": 20.0,
        "unit": "mA",
        "conditions": "DC test specification at VCC = 5V",
        "datasheet_ref": "Microchip DS40002061B",
        "verification_status": "VERIFIED"
      },
      {
        "id": "atmega-iio-abs",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Absolute Maximum DC Current per I/O Pin",
        "symbol": "IIO (Abs Max)",
        "min_value": null,
        "typical_value": null,
        "max_value": 40.0,
        "unit": "mA",
        "conditions": "Stress rating only — do not exceed continuously",
        "datasheet_ref": "Microchip DS40002061B",
        "verification_status": "VERIFIED"
      },
      {
        "id": "atmega-ivcc-abs",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Absolute Maximum Total VCC/GND Current",
        "symbol": "ICC Total (Abs Max)",
        "min_value": null,
        "typical_value": null,
        "max_value": 200.0,
        "unit": "mA",
        "conditions": "Combined across all port pins",
        "datasheet_ref": "Microchip DS40002061B",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-atmega328p-ds40002061b",
        "manufacturer": "Microchip Technology",
        "document_title": "ATmega48A/PA/88A/PA/168A/PA/328/P Datasheet",
        "document_id": "DS40002061B",
        "document_revision": "Rev B",
        "official_url": "https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (Pin Configurations & Electrical Characteristics)",
        "section_ref": "Pin Configurations / Speed Grades / DC Characteristics",
        "supported_scope": "DIP-28 vs TQFP-32 package pinout separation, speed-voltage derating, ADC6/7 exclusivity, I/O current caps",
        "verification_status": "VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "atmega328p",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 2,
      "errors_count": 0,
      "mapped_pins_count": 20,
      "package_pin_totals": {
        "DIP-28": 28,
        "TQFP-32": 32
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified ATmega328P cleanly as BARE_MCU under Microchip Technology.",
          "evidence_ref": "DS40002061B"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "AVR 8-bit Harvard RISC (1 core(s) @ 20 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Partial verified pin subsets loaded for DIP-28 (9/28), TQFP-32 (11/32); full pin matrix requires TRM/SVD ingestion.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "DS40002061B"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (32 KB In-System Programmable Flash). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  },
  "esp32-wroom-32": {
    "id": "esp32-wroom-32",
    "part_number": "ESP32-WROOM-32",
    "manufacturer_id": "espressif",
    "manufacturer": "Espressif Systems",
    "family_id": "esp32-series",
    "family": "ESP32 Wi-Fi / BT Modules",
    "device_category": "RF_MODULE_SOC",
    "architecture": "Xtensa Dual-Core LX6 (32-bit)",
    "core_type": "Xtensa LX6",
    "core_count": 2,
    "revision": "ESP32-WROOM-32 (Module containing ESP32 SoC; Datasheet v3.8 — NRND)",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "Represented strictly as an RF SMD module housing an ESP32 SoC + integrated 4 MB SPI Flash (not a bare MCU die). All 38 module pins mapped from Espressif Datasheet v3.8; full ESP32 TRM IO MUX tables stay PARTIALLY_VERIFIED until TRM ingestion.",
    "core_specs": {
      "cpu_architecture": "Xtensa 32-bit LX6 Dual-Core",
      "core_type": "Xtensa LX6",
      "core_count": 2,
      "cpu_frequency_mhz": 240,
      "flash_kb": 4096,
      "flash_note": "4 MB SPI Flash integrated inside ESP32-WROOM-32 shielding can (reserves GPIO6–GPIO11)",
      "sram_kb": 520,
      "eeprom_kb": null,
      "rom_note": "Internal Boot ROM on integrated ESP32 SoC (see Espressif Technical Reference Manual)",
      "dma_capabilities": "Internal peripheral DMA controllers across UART, SPI, I2S, SDIO, EMAC",
      "interrupt_controller": "Xtensa LX6 Interrupt Matrix + GPIO interrupts",
      "clock_architecture": "Integrated 40 MHz crystal oscillator + 32 kHz internal/external RTC + PLL up to 240 MHz",
      "operating_voltage_summary": "3.0V – 3.6V recommended (3.3V typ., abs max 3.6V — NOT 5V tolerant)",
      "temperature_range_c": "-40 to +85 °C (standard module)",
      "special_features": [
        "Wi-Fi 802.11 b/g/n + Bluetooth BR/EDR + BLE 4.2 integrated RF front-end & PCB antenna",
        "Flexible GPIO Matrix routing most digital peripherals to output-capable GPIOs",
        "GPIO34, GPIO35, GPIO36, GPIO39 are strictly INPUT-ONLY without internal pull resistors",
        "Module pins 17–22 (GPIO6–GPIO11) are wired to integrated SPI flash — DO NOT reuse"
      ],
      "strapping_pins": [
        "GPIO0 (Pin 25)",
        "GPIO2 (Pin 24)",
        "GPIO5 (Pin 29)",
        "GPIO12 / MTDI (Pin 14)",
        "GPIO15 / MTDO (Pin 23)"
      ]
    },
    "packages": [
      {
        "id": "esp32-wroom-32-smd38",
        "package_name": "SMD-38 Module",
        "pin_count": 38,
        "geometry_type": "MODULE_SMD",
        "diagram_verified": false,
        "package_notes": "38-pin castellated SMD Wi-Fi/BLE module (18 x 25.5 x 3.1 mm). Do not expose any pin to 5V logic; avoid reusing SPI flash pins 17–22.",
        "pins": [
          {
            "id": "esp32-38-1",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "1",
            "gpio_name": "GND_1",
            "port_name": "PWR",
            "pin_type": "Ground (P)",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GND",
            "alternate_functions": [
              "Ground"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-2",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "2",
            "gpio_name": "3V3",
            "port_name": "PWR",
            "pin_type": "Power Supply (P)",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "VDD33 (3.0V–3.6V)",
            "alternate_functions": [
              "Power Supply"
            ],
            "peripheral_mappings": [],
            "restrictions": "Recommended 3.0V–3.6V (abs max 3.6V).",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-3",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "3",
            "gpio_name": "EN",
            "port_name": "CTRL",
            "pin_type": "Chip Enable (I)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Active-High CHIP_PU",
            "alternate_functions": [
              "CHIP_PU Enable"
            ],
            "peripheral_mappings": [],
            "restrictions": "Do not leave floating; use RC pull-up delay for reliable power-on reset.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-4",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "4",
            "gpio_name": "SENSOR_VP (GPIO36)",
            "port_name": "INPUT_ONLY",
            "pin_type": "Input Only / Analog (I)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC1_CH0",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Input-Only Hi-Z",
            "alternate_functions": [
              "GPIO36",
              "ADC1_CH0",
              "RTC_GPIO0"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH0",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "INPUT-ONLY: No output driver and no internal pull-up/pull-down resistors.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-5",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "5",
            "gpio_name": "SENSOR_VN (GPIO39)",
            "port_name": "INPUT_ONLY",
            "pin_type": "Input Only / Analog (I)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC1_CH3",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Input-Only Hi-Z",
            "alternate_functions": [
              "GPIO39",
              "ADC1_CH3",
              "RTC_GPIO3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH3",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "INPUT-ONLY: No output driver and no internal pull-up/pull-down resistors.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-6",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "6",
            "gpio_name": "IO34 (GPIO34)",
            "port_name": "INPUT_ONLY",
            "pin_type": "Input Only / Analog (I)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC1_CH6",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Input-Only Hi-Z",
            "alternate_functions": [
              "GPIO34",
              "ADC1_CH6",
              "RTC_GPIO4"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH6",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "INPUT-ONLY: Cannot drive I2C SDA/SCL outputs or UART TX.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-7",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "7",
            "gpio_name": "IO35 (GPIO35)",
            "port_name": "INPUT_ONLY",
            "pin_type": "Input Only / Analog (I)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": true,
            "adc_channel": "ADC1_CH7",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Input-Only Hi-Z",
            "alternate_functions": [
              "GPIO35",
              "ADC1_CH7",
              "RTC_GPIO5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH7",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "INPUT-ONLY: No output driver and no internal pull resistors.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-8",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "8",
            "gpio_name": "IO32 (GPIO32)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_CH4",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO32",
              "ADC1_CH4",
              "TOUCH9",
              "RTC_GPIO9"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH4",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-9",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "9",
            "gpio_name": "IO33 (GPIO33)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_CH5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO33",
              "ADC1_CH5",
              "TOUCH8",
              "RTC_GPIO8"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_CH5",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-10",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "10",
            "gpio_name": "IO25 (GPIO25)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog / DAC",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH8",
            "dac_capable": true,
            "dac_channel": "DAC_1",
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO25",
              "DAC_1",
              "ADC2_CH8",
              "RTC_GPIO6"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "dac",
                "instance_name": "DAC",
                "signal_name": "DAC_1",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC2",
                "signal_name": "ADC2_CH8",
                "alternate_function": null,
                "direction": "IN",
                "notes": "ADC2 unusable during Wi-Fi",
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "ADC2 is unavailable while Wi-Fi is active.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-11",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "11",
            "gpio_name": "IO26 (GPIO26)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog / DAC",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH9",
            "dac_capable": true,
            "dac_channel": "DAC_2",
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO26",
              "DAC_2",
              "ADC2_CH9",
              "RTC_GPIO7"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "dac",
                "instance_name": "DAC",
                "signal_name": "DAC_2",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "ADC2 is unavailable while Wi-Fi is active.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-12",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "12",
            "gpio_name": "IO27 (GPIO27)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH7",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO27",
              "ADC2_CH7",
              "TOUCH7",
              "RTC_GPIO17"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-13",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "13",
            "gpio_name": "IO14 (GPIO14)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH6",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "MTMS",
            "alternate_functions": [
              "GPIO14",
              "HSPICLK",
              "MTMS",
              "ADC2_CH6"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "HSPI (SPI2)",
                "signal_name": "HSPICLK",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-14",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "14",
            "gpio_name": "IO12 (GPIO12)",
            "port_name": "GPIO_STRAP",
            "pin_type": "I/O (Strapping)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Internal Pull-Down (Strapping)",
            "alternate_functions": [
              "GPIO12",
              "MTDI",
              "HSPIQ",
              "ADC2_CH5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "HSPI (SPI2)",
                "signal_name": "HSPIQ",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "CRITICAL STRAPPING PIN: Pulling HIGH at boot selects 1.8V internal flash LDO and breaks 3.3V module flash boot.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-15",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "15",
            "gpio_name": "GND_2",
            "port_name": "PWR",
            "pin_type": "Ground (P)",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GND",
            "alternate_functions": [
              "Ground"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-16",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "16",
            "gpio_name": "IO13 (GPIO13)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH4",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "MTCK",
            "alternate_functions": [
              "GPIO13",
              "HSPID",
              "MTCK",
              "ADC2_CH4"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "HSPI (SPI2)",
                "signal_name": "HSPID",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-17",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "17",
            "gpio_name": "SD2 (GPIO9)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_DATA2",
              "GPIO9 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use for external application I/O.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-18",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "18",
            "gpio_name": "SD3 (GPIO10)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_DATA3",
              "GPIO10 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use for external application I/O.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-19",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "19",
            "gpio_name": "CMD (GPIO11)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_CMD",
              "SPICS0",
              "GPIO11 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-20",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "20",
            "gpio_name": "CLK (GPIO6)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_CLK",
              "SPICLK",
              "GPIO6 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-21",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "21",
            "gpio_name": "SD0 (GPIO7)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_DATA0",
              "SPIQ",
              "GPIO7 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-22",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "22",
            "gpio_name": "SD1 (GPIO8)",
            "port_name": "FLASH_RSV",
            "pin_type": "Reserved SPI Flash",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "SPI Flash Internal",
            "alternate_functions": [
              "SD_DATA1",
              "SPID",
              "GPIO8 (Internal Flash Reserved)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Wired to integrated SPI Flash inside WROOM-32 shield; DO NOT use.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-23",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "23",
            "gpio_name": "IO15 (GPIO15)",
            "port_name": "GPIO_STRAP",
            "pin_type": "I/O (Strapping)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH3",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Internal Pull-Up (Strapping)",
            "alternate_functions": [
              "GPIO15",
              "MTDO",
              "HSPICS0",
              "ADC2_CH3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "HSPI (SPI2)",
                "signal_name": "HSPICS0",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "Strapping pin controlling U0TXD ROM boot log silence.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-24",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "24",
            "gpio_name": "IO2 (GPIO2)",
            "port_name": "GPIO_STRAP",
            "pin_type": "I/O (Strapping)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH2",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Internal Pull-Down (Strapping)",
            "alternate_functions": [
              "GPIO2",
              "HSPIWP",
              "ADC2_CH2",
              "TOUCH2"
            ],
            "peripheral_mappings": [],
            "restrictions": "Strapping pin: must remain floating or LOW during UART download mode.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-25",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "25",
            "gpio_name": "IO0 (GPIO0)",
            "port_name": "GPIO_STRAP",
            "pin_type": "I/O (Strapping)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH1",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Internal Pull-Up (Strapping)",
            "alternate_functions": [
              "GPIO0",
              "Boot Mode Select",
              "EMAC_TX_CLK",
              "ADC2_CH1"
            ],
            "peripheral_mappings": [],
            "restrictions": "Boot strapping pin: HIGH = SPI Flash Boot, LOW = Serial Download Boot.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-26",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "26",
            "gpio_name": "IO4 (GPIO4)",
            "port_name": "GPIO",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2_CH0",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO4",
              "ADC2_CH0",
              "TOUCH0",
              "HSPIHD"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-27",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "27",
            "gpio_name": "IO16 (GPIO16)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO16",
              "U2RXD",
              "HS1_DATA4"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART2",
                "signal_name": "U2RXD",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-28",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "28",
            "gpio_name": "IO17 (GPIO17)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO17",
              "U2TXD",
              "HS1_DATA5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART2",
                "signal_name": "U2TXD",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-29",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "29",
            "gpio_name": "IO5 (GPIO5)",
            "port_name": "GPIO_STRAP",
            "pin_type": "I/O (Strapping)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Internal Pull-Up (Strapping)",
            "alternate_functions": [
              "GPIO5",
              "VSPICS0",
              "HS1_DATA6"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "VSPI (SPI3)",
                "signal_name": "VSPICS0",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": "Strapping pin controlling SDIO slave timing edge.",
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-30",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "30",
            "gpio_name": "IO18 (GPIO18)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO18",
              "VSPICLK",
              "HS1_DATA7"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "VSPI (SPI3)",
                "signal_name": "VSPICLK",
                "alternate_function": null,
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-31",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "31",
            "gpio_name": "IO19 (GPIO19)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO19",
              "VSPIQ",
              "U0CTS"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "VSPI (SPI3)",
                "signal_name": "VSPIQ",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-32",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "32",
            "gpio_name": "NC",
            "port_name": "NC",
            "pin_type": "Not Connected",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Unconnected",
            "alternate_functions": [
              "NC"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-33",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "33",
            "gpio_name": "IO21 (GPIO21)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO21",
              "VSPIHD",
              "I2C_SDA (Conventional via Matrix)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C_SDA",
                "alternate_function": "GPIO Matrix",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-34",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "34",
            "gpio_name": "RXD0 (GPIO3)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "U0RXD",
            "alternate_functions": [
              "U0RXD",
              "GPIO3",
              "CLK_OUT2"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART0",
                "signal_name": "U0RXD",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-35",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "35",
            "gpio_name": "TXD0 (GPIO1)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "U0TXD",
            "alternate_functions": [
              "U0TXD",
              "GPIO1",
              "CLK_OUT3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART0",
                "signal_name": "U0TXD",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-36",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "36",
            "gpio_name": "IO22 (GPIO22)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO22",
              "VSPIWP",
              "U0RTS",
              "I2C_SCL (Conventional via Matrix)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C_SCL",
                "alternate_function": "GPIO Matrix",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-37",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "37",
            "gpio_name": "IO23 (GPIO23)",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GPIO",
            "alternate_functions": [
              "GPIO23",
              "VSPID",
              "HS1_STROBE"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "VSPI (SPI3)",
                "signal_name": "VSPID",
                "alternate_function": null,
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "Espressif DS v3.8"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          },
          {
            "id": "esp32-38-38",
            "package_name": "SMD-38 Module",
            "physical_pin_number": "38",
            "gpio_name": "GND_3",
            "port_name": "PWR",
            "pin_type": "Ground (P)",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "GND",
            "alternate_functions": [
              "Ground"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
            "verification_status": "VERIFIED"
          }
        ]
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "gpio",
        "name": "ESP32 GPIO Matrix",
        "instance_count": "Up to 34 programmable GPIOs (4 input-only)",
        "max_clock_or_rate": null,
        "notes": "GPIO6–11 reserved for module SPI Flash",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "uart",
        "name": "UART0 / UART1 / UART2",
        "instance_count": "3",
        "max_clock_or_rate": null,
        "notes": "Routable via GPIO Matrix; UART0 defaults GPIO1/GPIO3",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "I2C0 / I2C1",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Routable to output-capable GPIOs; GPIO21/22 standard",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI (SPI0/1 Flash; HSPI/VSPI User)",
        "instance_count": "4 (2 user-usable)",
        "max_clock_or_rate": null,
        "notes": "SPI0/1 occupied by internal 4 MB flash",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "Dual 12-bit SAR ADC (ADC1 / ADC2)",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "ADC2 conflicts with Wi-Fi driver",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "dac",
        "name": "Dual 8-bit DAC",
        "instance_count": "2 channels (GPIO25/26)",
        "max_clock_or_rate": null,
        "notes": "Integrated analog DAC channels",
        "verification_status": "VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "esp32-vdd-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Recommended Operating Supply Voltage (VDD33)",
        "symbol": "VDD33",
        "min_value": 3.0,
        "typical_value": 3.3,
        "max_value": 3.6,
        "unit": "V",
        "conditions": "Datasheet v2.9+ / v3.8 operating range",
        "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
        "verification_status": "VERIFIED"
      },
      {
        "id": "esp32-vdd-abs",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Absolute Maximum Power Supply Voltage",
        "symbol": "VDD33 (Abs Max)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 3.6,
        "unit": "V",
        "conditions": "NOT 5V-tolerant; exceeding 3.6V risks permanent damage",
        "datasheet_ref": "Espressif ESP32-WROOM-32 DS v3.8",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-esp32-wroom32-v38",
        "manufacturer": "Espressif Systems",
        "document_title": "ESP32-WROOM-32 Datasheet",
        "document_id": "ESP32-WROOM-32",
        "document_revision": "v3.8 (NRND)",
        "official_url": "https://espressif.com/documentation/esp32-wroom-32_datasheet_en.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (Pin Definitions & Electrical Characteristics)",
        "section_ref": "Pin Definitions / Absolute Maximum Ratings / Recommended Operating Conditions",
        "supported_scope": "Full 38-pin module pin map, SPI flash pin reservations, strapping pins, VDD33 limits",
        "verification_status": "VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "esp32-wroom-32",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 1,
      "errors_count": 0,
      "mapped_pins_count": 38,
      "package_pin_totals": {
        "SMD-38 Module": 38
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified ESP32-WROOM-32 cleanly as RF_MODULE_SOC under Espressif Systems.",
          "evidence_ref": "ESP32-WROOM-32"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Xtensa 32-bit LX6 Dual-Core (2 core(s) @ 240 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All declared package pins (38) are mapped across 1 package(s).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "ESP32-WROOM-32"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (4 MB SPI Flash integrated inside ESP32-WROOM-32 shielding can (reserves GPIO6–GPIO11)). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  },
  "rp2040": {
    "id": "rp2040",
    "part_number": "RP2040",
    "manufacturer_id": "raspberrypi",
    "manufacturer": "Raspberry Pi",
    "family_id": "rp2040-series",
    "family": "Raspberry Pi Silicon",
    "device_category": "BARE_MCU",
    "architecture": "Dual ARM Cortex-M0+ (32-bit)",
    "core_type": "ARM Cortex-M0+",
    "core_count": 2,
    "revision": "RP2040 (QFN-56)",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "Dual Cortex-M0+ with 2x PIO programmable state-machine blocks and external QSPI Flash (0 KB internal flash). Verified subset of QFN-56 pins including IOVDD, GPIO0/1/4/5, ADC GPIO26–29, and center GND #57.",
    "core_specs": {
      "cpu_architecture": "ARMv6-M Dual Cortex-M0+",
      "core_type": "ARM Cortex-M0+",
      "core_count": 2,
      "cpu_frequency_mhz": 133,
      "flash_kb": 0,
      "flash_note": "0 KB on-die Flash; requires external QSPI NOR Flash (up to 16 MB via XIP)",
      "sram_kb": 264,
      "eeprom_kb": null,
      "rom_note": "On-chip USB/UF2 BootROM (Read-Only)",
      "dma_capabilities": "12-channel DMA controller",
      "interrupt_controller": "ARM NVIC (per core)",
      "clock_architecture": "Ring oscillator / 12 MHz XOSC crystal + System/USB PLLs",
      "operating_voltage_summary": "1.8V – 3.3V nominal IOVDD (1.62V – 3.63V operating ceiling; ADC pins GPIO26–29 strictly IOVDD + 0.3V max)",
      "temperature_range_c": "-20 to +85 °C (nominal operating; check DS chapter 5)",
      "special_features": [
        "2x Programmable I/O (PIO) blocks with 8 total State Machines across GPIO0–GPIO29",
        "Standard GPIOs (GPIO0–25) tolerate 3.63V even when unpowered; ADC GPIOs (GPIO26–29) have ESD diode to IOVDD",
        "VOLTAGE_SELECT pad threshold switching for 1.8V vs 2.5V–3.3V IOVDD"
      ],
      "strapping_pins": [
        "QSPI_SS (Boot Select)",
        "SWCLK",
        "SWDIO"
      ]
    },
    "packages": [
      {
        "id": "rp2040-qfn56",
        "package_name": "QFN-56",
        "pin_count": 56,
        "geometry_type": "QFN",
        "diagram_verified": false,
        "package_notes": "7x7 mm QFN-56 perimeter pins plus center exposed GND thermal pad (#57). Verified subset of 10 critical power/GPIO/ADC/PIO pins.",
        "pins": [
          {
            "id": "rp2040-qfn56-1",
            "package_name": "QFN-56",
            "physical_pin_number": "1",
            "gpio_name": "IOVDD_1",
            "port_name": "PWR",
            "pin_type": "Digital IO Supply",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "IOVDD",
            "alternate_functions": [
              "Digital IO Supply (Pins 1,10,22,33,42,49)"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-2",
            "package_name": "QFN-56",
            "physical_pin_number": "2",
            "gpio_name": "GPIO0",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z (Pull-Down)",
            "alternate_functions": [
              "SPI0_RX (F1)",
              "UART0_TX (F2)",
              "I2C0_SDA (F3)",
              "PWM0_A (F4)",
              "SIO (F5)",
              "PIO0 (F6)",
              "PIO1 (F7)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART0",
                "signal_name": "UART0_TX",
                "alternate_function": "F2",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C0_SDA",
                "alternate_function": "F3",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "spi",
                "instance_name": "SPI0",
                "signal_name": "SPI0_RX",
                "alternate_function": "F1",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "pio",
                "instance_name": "PIO0/PIO1",
                "signal_name": "PIO_IO0",
                "alternate_function": "F6/F7",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-3",
            "package_name": "QFN-56",
            "physical_pin_number": "3",
            "gpio_name": "GPIO1",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z (Pull-Down)",
            "alternate_functions": [
              "SPI0_CSn (F1)",
              "UART0_RX (F2)",
              "I2C0_SCL (F3)",
              "PWM0_B (F4)",
              "PIO0/PIO1 (F6/F7)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "uart",
                "instance_name": "UART0",
                "signal_name": "UART0_RX",
                "alternate_function": "F2",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C0_SCL",
                "alternate_function": "F3",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "pio",
                "instance_name": "PIO0/PIO1",
                "signal_name": "PIO_IO1",
                "alternate_function": "F6/F7",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-6",
            "package_name": "QFN-56",
            "physical_pin_number": "6",
            "gpio_name": "GPIO4",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z (Pull-Down)",
            "alternate_functions": [
              "SPI0_RX (F1)",
              "UART1_TX (F2)",
              "I2C0_SDA (F3)",
              "PWM2_A (F4)",
              "PIO0/PIO1"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C0_SDA",
                "alternate_function": "F3",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "uart",
                "instance_name": "UART1",
                "signal_name": "UART1_TX",
                "alternate_function": "F2",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "pio",
                "instance_name": "PIO0/PIO1",
                "signal_name": "PIO_IO4",
                "alternate_function": "F6/F7",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-7",
            "package_name": "QFN-56",
            "physical_pin_number": "7",
            "gpio_name": "GPIO5",
            "port_name": "GPIO",
            "pin_type": "I/O",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z (Pull-Down)",
            "alternate_functions": [
              "SPI0_CSn (F1)",
              "UART1_RX (F2)",
              "I2C0_SCL (F3)",
              "PWM2_B (F4)",
              "PIO0/PIO1"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C0",
                "signal_name": "I2C0_SCL",
                "alternate_function": "F3",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "uart",
                "instance_name": "UART1",
                "signal_name": "UART1_RX",
                "alternate_function": "F2",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-38",
            "package_name": "QFN-56",
            "physical_pin_number": "38",
            "gpio_name": "GPIO26 / ADC0",
            "port_name": "GPIO_ADC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC0",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "ADC0",
              "SPI1_SCK (F1)",
              "UART1_CTS (F2)",
              "I2C1_SDA (F3)",
              "PWM5_A (F4)",
              "PIO0/PIO1"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC0",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SDA",
                "alternate_function": "F3",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              },
              {
                "peripheral_id": "spi",
                "instance_name": "SPI1",
                "signal_name": "SPI1_SCK",
                "alternate_function": "F1",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": "Contains reverse ESD diode to IOVDD: input must NOT exceed IOVDD + 0.3V (even unpowered!).",
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-39",
            "package_name": "QFN-56",
            "physical_pin_number": "39",
            "gpio_name": "GPIO27 / ADC1",
            "port_name": "GPIO_ADC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "ADC1",
              "SPI1_TX (F1)",
              "UART1_RTS (F2)",
              "I2C1_SCL (F3)",
              "PWM5_B (F4)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC1",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": "ESD diode to IOVDD (max IOVDD + 0.3V).",
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-40",
            "package_name": "QFN-56",
            "physical_pin_number": "40",
            "gpio_name": "GPIO28 / ADC2",
            "port_name": "GPIO_ADC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC2",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "ADC2",
              "SPI1_RX (F1)",
              "UART0_TX (F2)",
              "I2C0_SDA (F3)",
              "PWM6_A (F4)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC2",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": "ESD diode to IOVDD (max IOVDD + 0.3V).",
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-41",
            "package_name": "QFN-56",
            "physical_pin_number": "41",
            "gpio_name": "GPIO29 / ADC3",
            "port_name": "GPIO_ADC",
            "pin_type": "I/O / Analog",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC3",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 12.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "ADC3",
              "SPI1_CSn (F1)",
              "UART0_RX (F2)",
              "I2C0_SCL (F3)",
              "PWM6_B (F4)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC",
                "signal_name": "ADC3",
                "alternate_function": null,
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "RP-008371-DS"
              }
            ],
            "restrictions": "ESD diode to IOVDD (max IOVDD + 0.3V).",
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          },
          {
            "id": "rp2040-qfn56-42",
            "package_name": "QFN-56",
            "physical_pin_number": "42",
            "gpio_name": "IOVDD_5",
            "port_name": "PWR",
            "pin_type": "Digital IO Supply",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "IOVDD",
            "alternate_functions": [
              "Digital IO Supply"
            ],
            "peripheral_mappings": [],
            "restrictions": null,
            "datasheet_ref": "Raspberry Pi RP-008371-DS",
            "verification_status": "VERIFIED"
          }
        ]
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "pio",
        "name": "Programmable I/O (PIO0 / PIO1)",
        "instance_count": "2 blocks (8 State Machines)",
        "max_clock_or_rate": null,
        "notes": "Hardware deterministic bit-banging / custom protocols on GPIO0–GPIO29",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "gpio",
        "name": "30 Multi-Function GPIOs",
        "instance_count": "GPIO0–GPIO29",
        "max_clock_or_rate": null,
        "notes": "Selectable pad drive strength (2/4/8/12 mA) & VOLTAGE_SELECT thresholds",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "uart",
        "name": "UART0 / UART1",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Fixed mux banks across GPIO0–29",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "I2C0 / I2C1",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Even GPIO = SDA, Odd GPIO = SCL",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI0 / SPI1",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Fixed pin banks",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "12-bit SAR ADC",
        "instance_count": "4 external ch (GPIO26–29) + temp",
        "max_clock_or_rate": null,
        "notes": "ADC pins have ESD diode to IOVDD",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "pwm_timer",
        "name": "PWM Slices",
        "instance_count": "8 slices (16 channels)",
        "max_clock_or_rate": null,
        "notes": "2 channels (A/B) per slice",
        "verification_status": "VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "rp2040-iovdd-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "IOVDD Digital Supply Voltage",
        "symbol": "IOVDD",
        "min_value": 1.62,
        "typical_value": 3.3,
        "max_value": 3.63,
        "unit": "V",
        "conditions": "1.8V–3.3V nominal (±10%); set VOLTAGE_SELECT when running at 1.8V",
        "datasheet_ref": "Raspberry Pi RP-008371-DS",
        "verification_status": "VERIFIED"
      },
      {
        "id": "rp2040-gpio-std",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage Ceiling (Standard GPIO0–25)",
        "symbol": "VIN (GPIO0–25)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 3.63,
        "unit": "V",
        "conditions": "No reverse ESD diode to IOVDD; NOT 5V-tolerant",
        "datasheet_ref": "Raspberry Pi RP-008371-DS",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-rp2040-ds",
        "manufacturer": "Raspberry Pi",
        "document_title": "RP2040 Datasheet — A microcontroller by Raspberry Pi",
        "document_id": "RP-008371-DS",
        "document_revision": "Official Release",
        "official_url": "https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (QFN-56 Pinout & Chapter 5 Electrical Specs)",
        "section_ref": "Chapter 1 Pinout / Chapter 2 PIO / Chapter 5 Electrical Specifications",
        "supported_scope": "QFN-56 key pin subset, PIO blocks, external QSPI architecture, IOVDD & ADC ESD constraints",
        "verification_status": "PARTIALLY_VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "rp2040",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 2,
      "errors_count": 0,
      "mapped_pins_count": 10,
      "package_pin_totals": {
        "QFN-56": 56
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified RP2040 cleanly as BARE_MCU under Raspberry Pi.",
          "evidence_ref": "RP-008371-DS"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "ARMv6-M Dual Cortex-M0+ (2 core(s) @ 133 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Partial verified pin subsets loaded for QFN-56 (10/56); full pin matrix requires TRM/SVD ingestion.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "RP-008371-DS"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (0 KB on-die Flash; requires external QSPI NOR Flash (up to 16 MB via XIP)). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  },
  "stm32f103c8": {
    "id": "stm32f103c8",
    "part_number": "STM32F103C8",
    "manufacturer_id": "stmicroelectronics",
    "manufacturer": "STMicroelectronics",
    "family_id": "stm32f1",
    "family": "STM32F1 Medium-Density",
    "device_category": "BARE_MCU",
    "architecture": "ARM Cortex-M3 (32-bit)",
    "core_type": "ARM Cortex-M3",
    "core_count": 1,
    "revision": "Medium-density Performance Line",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "Distinct STM32F1 variant (Cortex-M3, AFIO MAPR remapping instead of F4 AF0–AF15). Curated LQFP48 subset verified against ST DS5319; Port D PD5/PD6 unavailable on LQFP48.",
    "core_specs": {
      "cpu_architecture": "ARMv7-M (Cortex-M3, no hardware FPU)",
      "core_type": "ARM Cortex-M3",
      "core_count": 1,
      "cpu_frequency_mhz": 72,
      "flash_kb": 64,
      "flash_note": "64 KB Flash memory (STM32F103C8 density)",
      "sram_kb": 20,
      "eeprom_kb": null,
      "rom_note": "System Bootloader ROM (see ST AN2606)",
      "dma_capabilities": "1x DMA controller (DMA1, 7 channels)",
      "interrupt_controller": "ARM NVIC + EXTI external interrupt lines",
      "clock_architecture": "8 MHz HSI RC, 4–16 MHz HSE crystal, PLL up to 72 MHz, 40 kHz LSI / 32.768 kHz LSE",
      "operating_voltage_summary": "2.0V – 3.6V (3.3V typ.; FT inputs 5V-tolerant, non-FT pins capped at VDD + 0.3V)",
      "temperature_range_c": "-40 to +85 / +105 °C (suffix dependent)",
      "special_features": [
        "AFIO MAPR bitfield remapping (distinct from STM32F4 AFR alternate-function registers)",
        "CAN 2.0B Active controller",
        "USB 2.0 Full-Speed Device",
        "Dual 12-bit 1 µs ADCs"
      ],
      "strapping_pins": [
        "BOOT0 (LQFP48 Pin 44)",
        "PB2 / BOOT1 (LQFP48 Pin 20)",
        "PA13 SWDIO (#34)",
        "PA14 SWCLK (#37)"
      ]
    },
    "packages": [
      {
        "id": "stm32f103c8-lqfp48",
        "package_name": "LQFP48",
        "pin_count": 48,
        "geometry_type": "LQFP",
        "diagram_verified": false,
        "package_notes": "48-pin LQFP (7x7 mm). Does NOT break out Port D pins PD5/PD6 (available only on larger packages such as LQFP100).",
        "pins": [
          {
            "id": "stm32f103c8-lqfp48-15",
            "package_name": "LQFP48",
            "physical_pin_number": "15",
            "gpio_name": "PA5",
            "port_name": "PORTA",
            "pin_type": "I/O (Standard 3.3V)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC12_IN5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 25.0,
            "reset_state": "Floating Input",
            "alternate_functions": [
              "SPI1_SCK (Default)",
              "ADC12_IN5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI1",
                "signal_name": "SPI1_SCK",
                "alternate_function": "AFIO Default",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC12_IN5",
                "alternate_function": "ANALOG",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              }
            ],
            "restrictions": "Standard non-FT pin: input limited to VDD + 0.3V max.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "PARTIALLY_VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-30",
            "package_name": "LQFP48",
            "physical_pin_number": "30",
            "gpio_name": "PA9",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Floating Input",
            "alternate_functions": [
              "USART1_TX (Default)",
              "TIM1_CH2"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_TX",
                "alternate_function": "AFIO Default",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              }
            ],
            "restrictions": "5V-tolerant (FT) when VDD powered; used as default USART1 bootloader TX.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-31",
            "package_name": "LQFP48",
            "physical_pin_number": "31",
            "gpio_name": "PA10",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Floating Input",
            "alternate_functions": [
              "USART1_RX (Default)",
              "TIM1_CH3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_RX",
                "alternate_function": "AFIO Default",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              }
            ],
            "restrictions": "5V-tolerant (FT).",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-34",
            "package_name": "LQFP48",
            "physical_pin_number": "34",
            "gpio_name": "PA13",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "JTMS-SWDIO",
            "alternate_functions": [
              "SYS_JTMS-SWDIO"
            ],
            "peripheral_mappings": [],
            "restrictions": "SWD Debug line at reset; AFIO_MAPR SWJ_CFG controls debug remapping.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-37",
            "package_name": "LQFP48",
            "physical_pin_number": "37",
            "gpio_name": "PA14",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "JTCK-SWCLK",
            "alternate_functions": [
              "SYS_JTCK-SWCLK"
            ],
            "peripheral_mappings": [],
            "restrictions": "SWD Clock line at reset.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-42",
            "package_name": "LQFP48",
            "physical_pin_number": "42",
            "gpio_name": "PB6",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Floating Input",
            "alternate_functions": [
              "I2C1_SCL (Default)",
              "USART1_TX (AFIO Remap)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SCL",
                "alternate_function": "AFIO Default",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              },
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_TX",
                "alternate_function": "AFIO_MAPR USART1_REMAP=1",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              }
            ],
            "restrictions": "Open-drain + external pull-up for I2C1; check AFIO_MAPR bitfields before assuming USART1 remap.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-43",
            "package_name": "LQFP48",
            "physical_pin_number": "43",
            "gpio_name": "PB7",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Floating Input",
            "alternate_functions": [
              "I2C1_SDA (Default)",
              "USART1_RX (AFIO Remap)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SDA",
                "alternate_function": "AFIO Default",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              },
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_RX",
                "alternate_function": "AFIO_MAPR USART1_REMAP=1",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS5319"
              }
            ],
            "restrictions": "Open-drain + external pull-up for I2C1.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f103c8-lqfp48-44",
            "package_name": "LQFP48",
            "physical_pin_number": "44",
            "gpio_name": "BOOT0",
            "port_name": "BOOT",
            "pin_type": "Input (B)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": null,
            "reset_state": "Dedicated Boot Input",
            "alternate_functions": [
              "Boot Mode Selection"
            ],
            "peripheral_mappings": [],
            "restrictions": "Used alongside PB2/BOOT1 (Pin 20) to select Main Flash vs System Memory bootloader.",
            "datasheet_ref": "ST DS5319 — LQFP48 Pinout Table",
            "verification_status": "VERIFIED"
          }
        ]
      },
      {
        "id": "stm32f103c8-ufqfpn48",
        "package_name": "UFQFPN48",
        "pin_count": 48,
        "geometry_type": "QFN",
        "diagram_verified": false,
        "package_notes": "48-pin UFQFPN option in DS5319; pin coordinates pending separate ingestion.",
        "pins": []
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "gpio",
        "name": "GPIO Ports A/B/C/D (partial)",
        "instance_count": "Up to 37 I/Os on LQFP48",
        "max_clock_or_rate": null,
        "notes": "Uses AFIO MAPR remapping rather than STM32F4 AFR registers",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usart",
        "name": "USART1 / USART2 / USART3",
        "instance_count": "Up to 3",
        "max_clock_or_rate": null,
        "notes": "Supports LIN, ISO7816, IrDA",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "I2C1 / I2C2",
        "instance_count": "Up to 2",
        "max_clock_or_rate": null,
        "notes": "SMBus/PMBus support; PB6/7 default or PB8/9 remap",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI1 / SPI2",
        "instance_count": "Up to 2",
        "max_clock_or_rate": "18 Mbit/s",
        "notes": "Multiplexed with I2S in related medium-density docs",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "can",
        "name": "bxCAN 2.0B",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "Cannot run simultaneously with USB Device without shared SRAM care",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usb",
        "name": "USB 2.0 Full-Speed Device",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "Shares packet memory buffer with CAN",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "Dual 12-bit ADC",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Non-5V-tolerant input domain tied to VDDA",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "dma",
        "name": "DMA1",
        "instance_count": "1 controller (7 ch)",
        "max_clock_or_rate": null,
        "notes": "Peripheral-to-memory DMA",
        "verification_status": "VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "f103c8-vdd-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Standard Operating Voltage (VDD / VDDA)",
        "symbol": "VDD",
        "min_value": 2.0,
        "typical_value": 3.3,
        "max_value": 3.6,
        "unit": "V",
        "conditions": "Standard operating conditions",
        "datasheet_ref": "ST DS5319",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f103c8-vdd-abs",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Absolute Maximum Supply Voltage (VDD - VSS)",
        "symbol": "VDD - VSS",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 4.1,
        "unit": "V",
        "conditions": "Do not apply continuously; outside recommended 2.0–3.6V",
        "datasheet_ref": "ST DS5319",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f103c8-vin-ft",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage on 5V-Tolerant (FT) Pin",
        "symbol": "VIN (FT)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 5.5,
        "unit": "V",
        "conditions": "VSS - 0.3V to 5.5V when VDD powered",
        "datasheet_ref": "ST DS5319",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f103c8-iio-max",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Output Current Sunk/Sourced per I/O Pin",
        "symbol": "IIO",
        "min_value": -25.0,
        "typical_value": null,
        "max_value": 25.0,
        "unit": "mA",
        "conditions": "Absolute maximum per I/O",
        "datasheet_ref": "ST DS5319",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f103c8-ivdd-sum",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Total Current Into VDD Power Lines",
        "symbol": "Sum IVDD",
        "min_value": null,
        "typical_value": null,
        "max_value": 150.0,
        "unit": "mA",
        "conditions": "Combined package VDD limit",
        "datasheet_ref": "ST DS5319",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-stm32f103c8-ds5319",
        "manufacturer": "STMicroelectronics",
        "document_title": "STM32F103x8 / STM32F103xB Medium-density performance line ARM-based 32-bit MCU Datasheet",
        "document_id": "DS5319",
        "document_revision": "STM32F103x8/xB Production DS",
        "official_url": "https://www.st.com/resource/en/datasheet/stm32f103c8.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (LQFP48 Pinout & Electrical Characteristics sections)",
        "section_ref": "Pinouts and pin description / Electrical characteristics",
        "supported_scope": "LQFP48 pin subset, AFIO remapping rule, CAN/USB shared notes, VDD & FT limits",
        "verification_status": "PARTIALLY_VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "stm32f103c8",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 2,
      "errors_count": 0,
      "mapped_pins_count": 8,
      "package_pin_totals": {
        "LQFP48": 48,
        "UFQFPN48": 48
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified STM32F103C8 cleanly as BARE_MCU under STMicroelectronics.",
          "evidence_ref": "DS5319"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "ARMv7-M (Cortex-M3, no hardware FPU) (1 core(s) @ 72 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Partial verified pin subsets loaded for LQFP48 (8/48), UFQFPN48 (0/48); full pin matrix requires TRM/SVD ingestion.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "DS5319"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (64 KB Flash memory (STM32F103C8 density)). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  },
  "stm32f401re": {
    "id": "stm32f401re",
    "part_number": "STM32F401RE",
    "manufacturer_id": "stmicroelectronics",
    "manufacturer": "STMicroelectronics",
    "family_id": "stm32f4",
    "family": "STM32F4 Dynamic Efficiency",
    "device_category": "BARE_MCU",
    "architecture": "ARM Cortex-M4F (32-bit)",
    "core_type": "ARM Cortex-M4F",
    "core_count": 1,
    "revision": "STM32F401xD/xE Line",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "Core communication, ADC, SWD debug, power, and boot pin subset verified against ST DS10086 Rev 5 (LQFP64). Full 64-pin CMSIS-SVD import and WLCSP49 pinout remain incomplete; overall profile stays PARTIALLY_VERIFIED.",
    "core_specs": {
      "cpu_architecture": "ARMv7E-M (Cortex-M4 with FPU & DSP)",
      "core_type": "ARM Cortex-M4F",
      "core_count": 1,
      "cpu_frequency_mhz": 84,
      "flash_kb": 512,
      "flash_note": "512 KB embedded Flash memory (STM32F401RE variant)",
      "sram_kb": 96,
      "eeprom_kb": null,
      "rom_note": "Internal System Bootloader ROM (see ST AN2606; exact size not cited in DS10086 excerpt)",
      "dma_capabilities": "2x DMA controllers (DMA1/DMA2) with 16 streams total (FIFO + burst support)",
      "interrupt_controller": "ARM NVIC + EXTI external interrupt lines",
      "clock_architecture": "16 MHz HSI RC, 4–26 MHz HSE crystal, Main PLL + PLLI2S, 32 kHz LSI / 32.768 kHz LSE",
      "operating_voltage_summary": "1.7V – 3.6V (3.3V typ.; FT I/Os 5V-tolerant only when 2.0V <= VDD <= 3.6V)",
      "temperature_range_c": "-40 to +85 / +105 °C (suffix dependent)",
      "special_features": [
        "Single-precision IEEE-754 FPU + DSP instructions",
        "Adaptive Real-Time (ART) Accelerator for 0-wait Flash @ 84 MHz",
        "USB 2.0 OTG Full-Speed",
        "SDIO / I2S interfaces"
      ],
      "strapping_pins": [
        "BOOT0 (LQFP64 Pin 60)",
        "PA13 / SYS_JTMS-SWDIO (Pin 46)",
        "PA14 / SYS_JTCK-SWCLK (Pin 49)"
      ]
    },
    "packages": [
      {
        "id": "stm32f401re-lqfp64",
        "package_name": "LQFP64",
        "pin_count": 64,
        "geometry_type": "LQFP",
        "diagram_verified": false,
        "package_notes": "64-pin LQFP (10x10 mm). Curated verified subset of 11 key GPIO/debug/boot/power signals; remaining GPIO pins pending full SVD matrix.",
        "pins": [
          {
            "id": "stm32f401re-lqfp64-13",
            "package_name": "LQFP64",
            "physical_pin_number": "13",
            "gpio_name": "VDD_1",
            "port_name": "PWR",
            "pin_type": "Power Supply (S)",
            "input_capable": false,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 100.0,
            "reset_state": "Digital VDD Supply (1.7V–3.6V)",
            "alternate_functions": [
              "VDD (Power)"
            ],
            "peripheral_mappings": [],
            "restrictions": "All VDD pins (13, 19, 32, 48) must be externally decoupled and powered cleanly.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-14",
            "package_name": "LQFP64",
            "physical_pin_number": "14",
            "gpio_name": "PA0",
            "port_name": "PORTA",
            "pin_type": "I/O (TTa)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_IN0",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z / WKUP",
            "alternate_functions": [
              "ADC1_IN0",
              "TIM2_CH1 (AF1)",
              "TIM5_CH1 (AF2)",
              "USART2_CTS (AF7)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_IN0",
                "alternate_function": "ANALOG",
                "direction": "IN",
                "notes": "3.3V VDDA ceiling; not 5V tolerant",
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "pwm_timer",
                "instance_name": "TIM2",
                "signal_name": "TIM2_CH1",
                "alternate_function": "AF1",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "usart",
                "instance_name": "USART2",
                "signal_name": "USART2_CTS",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "TTa structure (3.3V analog pad): NOT 5V-tolerant. Applying 5V damages ADC multiplexer.",
            "datasheet_ref": "ST DS10086 Rev 5 — Pin Definitions",
            "verification_status": "PARTIALLY_VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-16",
            "package_name": "LQFP64",
            "physical_pin_number": "16",
            "gpio_name": "PA2",
            "port_name": "PORTA",
            "pin_type": "I/O (TTa)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_IN2",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART2_TX (AF7)",
              "TIM2_CH3 (AF1)",
              "TIM5_CH3 (AF2)",
              "ADC1_IN2"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART2",
                "signal_name": "USART2_TX",
                "alternate_function": "AF7",
                "direction": "OUT",
                "notes": "Standard Nucleo-F401RE ST-LINK VCP TX",
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_IN2",
                "alternate_function": "ANALOG",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "pwm_timer",
                "instance_name": "TIM2",
                "signal_name": "TIM2_CH3",
                "alternate_function": "AF1",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "TTa pad: NOT 5V-tolerant.",
            "datasheet_ref": "ST DS10086 Rev 5 — Pin Definitions",
            "verification_status": "PARTIALLY_VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-17",
            "package_name": "LQFP64",
            "physical_pin_number": "17",
            "gpio_name": "PA3",
            "port_name": "PORTA",
            "pin_type": "I/O (TTa)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_IN3",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART2_RX (AF7)",
              "TIM2_CH4 (AF1)",
              "ADC1_IN3"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART2",
                "signal_name": "USART2_RX",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": "Standard Nucleo-F401RE ST-LINK VCP RX",
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_IN3",
                "alternate_function": "ANALOG",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "TTa pad: NOT 5V-tolerant.",
            "datasheet_ref": "ST DS10086 Rev 5 — Pin Definitions",
            "verification_status": "PARTIALLY_VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-21",
            "package_name": "LQFP64",
            "physical_pin_number": "21",
            "gpio_name": "PA5",
            "port_name": "PORTA",
            "pin_type": "I/O (TTa)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": true,
            "adc_channel": "ADC1_IN5",
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": false,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "SPI1_SCK (AF5)",
              "TIM2_CH1 (AF1)",
              "ADC1_IN5"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "spi",
                "instance_name": "SPI1",
                "signal_name": "SPI1_SCK",
                "alternate_function": "AF5",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "adc",
                "instance_name": "ADC1",
                "signal_name": "ADC1_IN5",
                "alternate_function": "ANALOG",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "TTa pad: NOT 5V-tolerant. Also wired to LD2 LED on Nucleo-F401RE boards.",
            "datasheet_ref": "ST DS10086 Rev 5 — Pin Definitions",
            "verification_status": "PARTIALLY_VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-42",
            "package_name": "LQFP64",
            "physical_pin_number": "42",
            "gpio_name": "PA9",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART1_TX (AF7)",
              "TIM1_CH2 (AF1)",
              "I2C3_SMBA (AF4)",
              "OTG_FS_VBUS"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_TX",
                "alternate_function": "AF7",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "pwm_timer",
                "instance_name": "TIM1",
                "signal_name": "TIM1_CH2",
                "alternate_function": "AF1",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "usb",
                "instance_name": "OTG_FS",
                "signal_name": "OTG_FS_VBUS",
                "alternate_function": "VBUS",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "5V-tolerant up to 5.5V when 2.0V <= VDD <= 3.6V; max 5.2V when VDD <= 2.0V.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-43",
            "package_name": "LQFP64",
            "physical_pin_number": "43",
            "gpio_name": "PA10",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART1_RX (AF7)",
              "TIM1_CH3 (AF1)",
              "OTG_FS_ID (AF10)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_RX",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "usb",
                "instance_name": "OTG_FS",
                "signal_name": "OTG_FS_ID",
                "alternate_function": "AF10",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "FT 5V-tolerant (subject to 2.0V <= VDD <= 3.6V for 5.5V VIN limit).",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-46",
            "package_name": "LQFP64",
            "physical_pin_number": "46",
            "gpio_name": "PA13",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "SYS_JTMS-SWDIO (AF0 pull-up)",
            "alternate_functions": [
              "SYS_JTMS-SWDIO (AF0)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Dedicated SWD debug line at reset; avoid reassigning as general GPIO unless SWD is explicitly disabled.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-49",
            "package_name": "LQFP64",
            "physical_pin_number": "49",
            "gpio_name": "PA14",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "SYS_JTCK-SWCLK (AF0 pull-down)",
            "alternate_functions": [
              "SYS_JTCK-SWCLK (AF0)"
            ],
            "peripheral_mappings": [],
            "restrictions": "Dedicated SWD clock at reset.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-58",
            "package_name": "LQFP64",
            "physical_pin_number": "58",
            "gpio_name": "PB6",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "I2C1_SCL (AF4)",
              "TIM4_CH1 (AF2)",
              "USART1_TX (AF7)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SCL",
                "alternate_function": "AF4",
                "direction": "BIDIR",
                "notes": "Open-drain + external pull-up required",
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_TX",
                "alternate_function": "AF7",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "I2C requires GPIO_MODE_AF_OD with external pull-up resistor.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-59",
            "package_name": "LQFP64",
            "physical_pin_number": "59",
            "gpio_name": "PB7",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "I2C1_SDA (AF4)",
              "TIM4_CH2 (AF2)",
              "USART1_RX (AF7)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SDA",
                "alternate_function": "AF4",
                "direction": "BIDIR",
                "notes": "Open-drain + external pull-up required",
                "datasheet_ref": "ST DS10086 Rev 5"
              },
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_RX",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS10086 Rev 5"
              }
            ],
            "restrictions": "I2C requires GPIO_MODE_AF_OD with external pull-up resistor.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f401re-lqfp64-60",
            "package_name": "LQFP64",
            "physical_pin_number": "60",
            "gpio_name": "BOOT0",
            "port_name": "BOOT",
            "pin_type": "Input (B)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Dedicated Boot Mode Input",
            "alternate_functions": [
              "System Boot Mode Selection"
            ],
            "peripheral_mappings": [],
            "restrictions": "Dedicated boot input (B structure): tolerates 0V to 9V abs max; tie LOW for Main Flash boot.",
            "datasheet_ref": "ST DS10086 Rev 5 — LQFP64 Pinout Table",
            "verification_status": "VERIFIED"
          }
        ]
      },
      {
        "id": "stm32f401re-wlcsp49",
        "package_name": "WLCSP49",
        "pin_count": 49,
        "geometry_type": "WLCSP",
        "diagram_verified": false,
        "package_notes": "49-ball WLCSP documented in DS10086; ball coordinates and exposed subset are UNKNOWN pending SVD/ballout ingestion.",
        "pins": []
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "gpio",
        "name": "GPIO Ports A/B/C/D/H",
        "instance_count": "Up to 50 I/Os (LQFP64)",
        "max_clock_or_rate": null,
        "notes": "Supports AF0–AF15 multiplexing; FT pins are 5V-tolerant when 2.0V <= VDD <= 3.6V",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usart",
        "name": "USART1 / USART2 / USART6",
        "instance_count": "3",
        "max_clock_or_rate": "Up to 10.5 Mbit/s",
        "notes": "AF7 (USART1/2), AF8 (USART6)",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "I2C1 / I2C2 / I2C3",
        "instance_count": "3",
        "max_clock_or_rate": "400 kHz Fast Mode",
        "notes": "AF4/AF9; open-drain with external pull-ups",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI1 – SPI4 / I2S",
        "instance_count": "4",
        "max_clock_or_rate": "42 Mbit/s",
        "notes": "AF5/AF6 multiplexed",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "12-bit SAR ADC1",
        "instance_count": "1x (up to 16 ch)",
        "max_clock_or_rate": null,
        "notes": "VDDA <= 3.6V; analog inputs (TTa) are NOT 5V-tolerant",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "pwm_timer",
        "name": "Advanced & GP Timers",
        "instance_count": "Up to 10 timers (TIM1–5, TIM9–11)",
        "max_clock_or_rate": null,
        "notes": "PWM output / input capture",
        "verification_status": "PARTIALLY_VERIFIED"
      },
      {
        "peripheral_id": "dma",
        "name": "DMA1 / DMA2",
        "instance_count": "2 controllers (16 streams)",
        "max_clock_or_rate": null,
        "notes": "FIFO + peripheral-to-memory transfers",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usb",
        "name": "USB 2.0 OTG Full-Speed",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "PA11/PA12 + PA9 VBUS sensing",
        "verification_status": "PARTIALLY_VERIFIED"
      },
      {
        "peripheral_id": "exti",
        "name": "EXTI External Interrupts",
        "instance_count": "23 lines",
        "max_clock_or_rate": null,
        "notes": "Edge-triggered GPIO wakeup & interrupts",
        "verification_status": "PARTIALLY_VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "f401re-vdd-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Standard Operating Supply Voltage (VDD)",
        "symbol": "VDD",
        "min_value": 1.7,
        "typical_value": 3.3,
        "max_value": 3.6,
        "unit": "V",
        "conditions": "Normal operating mode with external power supply",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-vin-ft-hi",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage on 5V-Tolerant (FT) Pin",
        "symbol": "VIN (FT)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 5.5,
        "unit": "V",
        "conditions": "2.0V <= VDD <= 3.6V",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-vin-ft-lo",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage on 5V-Tolerant (FT) Pin (Low VDD)",
        "symbol": "VIN (FT)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 5.2,
        "unit": "V",
        "conditions": "VDD <= 2.0V",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-vin-boot0",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "BOOT0 Input Voltage Ceiling",
        "symbol": "VIN (BOOT0)",
        "min_value": 0.0,
        "typical_value": null,
        "max_value": 9.0,
        "unit": "V",
        "conditions": "Dedicated B-type boot input",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-iio-max",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Output Current Sunk/Sourced per I/O Pin",
        "symbol": "IIO",
        "min_value": -25.0,
        "typical_value": null,
        "max_value": 25.0,
        "unit": "mA",
        "conditions": "Absolute maximum per control/I/O pin",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-ivdd-pin",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Max Current per VDD_x Power Line",
        "symbol": "IVDD_x",
        "min_value": null,
        "typical_value": null,
        "max_value": 100.0,
        "unit": "mA",
        "conditions": "Per individual VDD pin",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f401re-ivdd-sum",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Total Current Across All VDD Lines",
        "symbol": "Sum IVDD",
        "min_value": null,
        "typical_value": null,
        "max_value": 160.0,
        "unit": "mA",
        "conditions": "Sum of all VDD power lines",
        "datasheet_ref": "ST DS10086 Rev 5",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-stm32f401re-ds10086",
        "manufacturer": "STMicroelectronics",
        "document_title": "STM32F401xD / STM32F401xE Advanced ARM-based 32-bit MCUs Datasheet",
        "document_id": "DS10086",
        "document_revision": "Rev 5",
        "official_url": "https://www.st.com/resource/en/datasheet/stm32f401re.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (LQFP64 Pinout & Electrical Characteristics sections)",
        "section_ref": "Pinouts and pin description / Electrical characteristics",
        "supported_scope": "LQFP64 package pin subset, VDD operating range, FT input tolerances, IIO & VDD current limits",
        "verification_status": "PARTIALLY_VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "stm32f401re",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 2,
      "errors_count": 0,
      "mapped_pins_count": 12,
      "package_pin_totals": {
        "LQFP64": 64,
        "WLCSP49": 49
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified STM32F401RE cleanly as BARE_MCU under STMicroelectronics.",
          "evidence_ref": "DS10086"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "ARMv7E-M (Cortex-M4 with FPU & DSP) (1 core(s) @ 84 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Partial verified pin subsets loaded for LQFP64 (12/64), WLCSP49 (0/49); full pin matrix requires TRM/SVD ingestion.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "DS10086"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (512 KB embedded Flash memory (STM32F401RE variant)). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  },
  "stm32f407vg": {
    "id": "stm32f407vg",
    "part_number": "STM32F407VG",
    "manufacturer_id": "stmicroelectronics",
    "manufacturer": "STMicroelectronics",
    "family_id": "stm32f4",
    "family": "STM32F4 High-Performance",
    "device_category": "BARE_MCU",
    "architecture": "ARM Cortex-M4F (32-bit)",
    "core_type": "ARM Cortex-M4F",
    "core_count": 1,
    "revision": "STM32F405xx / STM32F407xx Foundation Line",
    "supported_status": "PARTIALLY_VERIFIED",
    "profile_version": "2026.11.p4",
    "completeness_note": "High-performance STM32F4 variant (168 MHz, 1024 KB Flash, 192 KB SRAM, LQFP100, Ethernet MAC, 2x CAN, FSMC, DCMI). Exposes Port D PD5/PD6 unavailable on LQFP48.",
    "core_specs": {
      "cpu_architecture": "ARMv7E-M (Cortex-M4 with FPU & DSP)",
      "core_type": "ARM Cortex-M4F",
      "core_count": 1,
      "cpu_frequency_mhz": 168,
      "flash_kb": 1024,
      "flash_note": "1 Mbyte embedded Flash memory (STM32F407VG)",
      "sram_kb": 192,
      "eeprom_kb": null,
      "rom_note": "System Bootloader ROM (see ST AN2606)",
      "dma_capabilities": "2x DMA controllers (DMA1/DMA2, 16 streams total)",
      "interrupt_controller": "ARM NVIC + EXTI",
      "clock_architecture": "16 MHz HSI RC, 4–26 MHz HSE crystal, Main PLL up to 168 MHz + PLLI2S",
      "operating_voltage_summary": "1.8V – 3.6V (3.3V typ.; FT inputs up to min(VDD+4V, 5.5V))",
      "temperature_range_c": "-40 to +85 / +105 °C (suffix dependent)",
      "special_features": [
        "10/100 Ethernet MAC with MII/RMII",
        "2x CAN 2.0B Active controllers",
        "USB OTG Full-Speed and High-Speed (with ULPI)",
        "FSMC Flexible Static Memory Controller + DCMI Camera"
      ],
      "strapping_pins": [
        "BOOT0 (LQFP100 Pin 94)",
        "PB2 / BOOT1 (LQFP100 Pin 37)",
        "PA13 SWDIO / PA14 SWCLK"
      ]
    },
    "packages": [
      {
        "id": "stm32f407vg-lqfp100",
        "package_name": "LQFP100",
        "pin_count": 100,
        "geometry_type": "LQFP",
        "diagram_verified": false,
        "package_notes": "100-pin LQFP (14x14 mm) breaking out Ports A–E (including PD5/PD6). Curated verified subset of key pins; full 100-pin matrix pending SVD ingestion.",
        "pins": [
          {
            "id": "stm32f407vg-lqfp100-68",
            "package_name": "LQFP100",
            "physical_pin_number": "68",
            "gpio_name": "PA9",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART1_TX (AF7)",
              "TIM1_CH2 (AF1)",
              "OTG_FS_VBUS"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_TX",
                "alternate_function": "AF7",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              },
              {
                "peripheral_id": "usb",
                "instance_name": "OTG_FS",
                "signal_name": "OTG_FS_VBUS",
                "alternate_function": "VBUS",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "FT 5V-tolerant up to min(VDD + 4V, 5.5V).",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-69",
            "package_name": "LQFP100",
            "physical_pin_number": "69",
            "gpio_name": "PA10",
            "port_name": "PORTA",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART1_RX (AF7)",
              "TIM1_CH3 (AF1)",
              "OTG_FS_ID (AF10)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART1",
                "signal_name": "USART1_RX",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "FT 5V-tolerant.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-86",
            "package_name": "LQFP100",
            "physical_pin_number": "86",
            "gpio_name": "PD5",
            "port_name": "PORTD",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART2_TX (AF7)",
              "FSMC_NWE (AF12)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART2",
                "signal_name": "USART2_TX",
                "alternate_function": "AF7",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "Available on LQFP100; absent on smaller LQFP48 packages.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-87",
            "package_name": "LQFP100",
            "physical_pin_number": "87",
            "gpio_name": "PD6",
            "port_name": "PORTD",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "USART2_RX (AF7)",
              "FSMC_NWAIT (AF12)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "usart",
                "instance_name": "USART2",
                "signal_name": "USART2_RX",
                "alternate_function": "AF7",
                "direction": "IN",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "Available on LQFP100.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-92",
            "package_name": "LQFP100",
            "physical_pin_number": "92",
            "gpio_name": "PB6",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "I2C1_SCL (AF4)",
              "CAN2_TX (AF9)",
              "TIM4_CH1 (AF2)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SCL",
                "alternate_function": "AF4",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              },
              {
                "peripheral_id": "can",
                "instance_name": "CAN2",
                "signal_name": "CAN2_TX",
                "alternate_function": "AF9",
                "direction": "OUT",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "Requires external pull-up & open-drain mode for I2C1.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-93",
            "package_name": "LQFP100",
            "physical_pin_number": "93",
            "gpio_name": "PB7",
            "port_name": "PORTB",
            "pin_type": "I/O (FT)",
            "input_capable": true,
            "output_capable": true,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": 25.0,
            "reset_state": "Hi-Z",
            "alternate_functions": [
              "I2C1_SDA (AF4)",
              "TIM4_CH2 (AF2)"
            ],
            "peripheral_mappings": [
              {
                "peripheral_id": "i2c",
                "instance_name": "I2C1",
                "signal_name": "I2C1_SDA",
                "alternate_function": "AF4",
                "direction": "BIDIR",
                "notes": null,
                "datasheet_ref": "ST DS8626"
              }
            ],
            "restrictions": "Requires external pull-up & open-drain mode for I2C1.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          },
          {
            "id": "stm32f407vg-lqfp100-94",
            "package_name": "LQFP100",
            "physical_pin_number": "94",
            "gpio_name": "BOOT0",
            "port_name": "BOOT",
            "pin_type": "Input (B)",
            "input_capable": true,
            "output_capable": false,
            "analog_capable": false,
            "adc_channel": null,
            "dac_capable": false,
            "dac_channel": null,
            "five_volt_tolerant": true,
            "max_current_ma": null,
            "reset_state": "Dedicated Boot Input",
            "alternate_functions": [
              "Boot Mode Selection"
            ],
            "peripheral_mappings": [],
            "restrictions": "Dedicated boot input; tie LOW for normal Flash boot.",
            "datasheet_ref": "ST DS8626 — LQFP100 Pinout Table",
            "verification_status": "VERIFIED"
          }
        ]
      }
    ],
    "peripherals": [
      {
        "peripheral_id": "gpio",
        "name": "GPIO Ports A–E",
        "instance_count": "Up to 82 I/Os (LQFP100)",
        "max_clock_or_rate": null,
        "notes": "AF0–AF15 matrix",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usart",
        "name": "USART1–3 & UART4–5 & USART6",
        "instance_count": "6 (4 USART + 2 UART)",
        "max_clock_or_rate": "Up to 10.5 Mbit/s",
        "notes": "High-channel serial connectivity",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "i2c",
        "name": "I2C1 / I2C2 / I2C3",
        "instance_count": "3",
        "max_clock_or_rate": null,
        "notes": "SMBus/PMBus",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "spi",
        "name": "SPI1 / SPI2 / SPI3",
        "instance_count": "3",
        "max_clock_or_rate": "Up to 42 Mbit/s",
        "notes": "2 with full-duplex I2S",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "can",
        "name": "Dual CAN 2.0B (CAN1/CAN2)",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "Automotive & industrial bus support",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "ethernet",
        "name": "10/100 Ethernet MAC",
        "instance_count": "1",
        "max_clock_or_rate": null,
        "notes": "MII / RMII PHY interface",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "usb",
        "name": "USB OTG FS + OTG HS",
        "instance_count": "2",
        "max_clock_or_rate": null,
        "notes": "HS uses ULPI or embedded FS PHY",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "adc",
        "name": "Triple 12-bit ADC",
        "instance_count": "3",
        "max_clock_or_rate": null,
        "notes": "Up to 24 channels on larger packages; non-5V tolerant",
        "verification_status": "VERIFIED"
      },
      {
        "peripheral_id": "dac",
        "name": "Dual 12-bit DAC",
        "instance_count": "2 channels",
        "max_clock_or_rate": null,
        "notes": "Unmapped in curated pin subset",
        "verification_status": "PARTIALLY_VERIFIED"
      },
      {
        "peripheral_id": "dma",
        "name": "DMA1 / DMA2",
        "instance_count": "2 controllers (16 streams)",
        "max_clock_or_rate": null,
        "notes": "Dual-port AHB DMA",
        "verification_status": "VERIFIED"
      }
    ],
    "electrical_specs": [
      {
        "id": "f407vg-vdd-op",
        "category": "RECOMMENDED_OPERATING",
        "parameter_name": "Standard Operating Voltage (VDD / VDDA)",
        "symbol": "VDD",
        "min_value": 1.8,
        "typical_value": 3.3,
        "max_value": 3.6,
        "unit": "V",
        "conditions": "Standard operating conditions",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f407vg-vdd-abs",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Absolute Maximum Supply Voltage (VDD - VSS)",
        "symbol": "VDD - VSS",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 4.0,
        "unit": "V",
        "conditions": "Do not confuse with 1.8–3.6V operating condition",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f407vg-vin-ft",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage on 5V-Tolerant (FT) Pin",
        "symbol": "VIN (FT)",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 5.5,
        "unit": "V",
        "conditions": "VSS - 0.3V to min(VDD + 4V, 5.5V)",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f407vg-vin-std",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Input Voltage on Standard Non-FT Pin",
        "symbol": "VIN",
        "min_value": -0.3,
        "typical_value": null,
        "max_value": 4.0,
        "unit": "V",
        "conditions": "Analog / non-FT pads",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f407vg-iio-max",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Output Current Sunk/Sourced per I/O Pin",
        "symbol": "IIO",
        "min_value": -25.0,
        "typical_value": null,
        "max_value": 25.0,
        "unit": "mA",
        "conditions": "Per I/O pin absolute ceiling",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      },
      {
        "id": "f407vg-ivdd-sum",
        "category": "ABSOLUTE_MAXIMUM",
        "parameter_name": "Total Current Across All VDD Lines",
        "symbol": "Sum IVDD",
        "min_value": null,
        "typical_value": null,
        "max_value": 240.0,
        "unit": "mA",
        "conditions": "Combined package VDD limit",
        "datasheet_ref": "ST DS8626",
        "verification_status": "VERIFIED"
      }
    ],
    "datasheet_sources": [
      {
        "id": "src-stm32f407vg-ds8626",
        "manufacturer": "STMicroelectronics",
        "document_title": "STM32F405xx / STM32F407xx High-performance ARM Cortex-M4 32-bit MCU Datasheet",
        "document_id": "DS8626",
        "document_revision": "STM32F405xx/07xx Production DS",
        "official_url": "https://www.st.com/resource/en/datasheet/stm32f407vg.pdf",
        "page_number": "Not indexed by raw PDF page in Phase 04 (LQFP100 Pinout & Electrical Characteristics sections)",
        "section_ref": "Pinouts and pin description / Electrical characteristics",
        "supported_scope": "LQFP100 pin subset (including Port D), CAN/Ethernet/USB capabilities, VDD & FT limits",
        "verification_status": "PARTIALLY_VERIFIED",
        "last_reviewed_date": "2026-11-30"
      }
    ],
    "validation_report": {
      "device_id": "stm32f407vg",
      "profile_version": "2026.11.p4",
      "overall_status": "PARTIALLY_VERIFIED",
      "checks_total": 12,
      "checks_passed": 12,
      "warnings_count": 2,
      "errors_count": 0,
      "mapped_pins_count": 7,
      "package_pin_totals": {
        "LQFP100": 100
      },
      "checks": [
        {
          "rule_id": "VAL-01",
          "rule_name": "Device Identity & Category Classification",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Classified STM32F407VG cleanly as BARE_MCU under STMicroelectronics.",
          "evidence_ref": "DS8626"
        },
        {
          "rule_id": "VAL-02",
          "rule_name": "Core Architecture & Clock Frequency Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "ARMv7E-M (Cortex-M4 with FPU & DSP) (1 core(s) @ 168 MHz).",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-03",
          "rule_name": "Package Definitions & Pin Coverage",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Partial verified pin subsets loaded for LQFP100 (7/100); full pin matrix requires TRM/SVD ingestion.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-04",
          "rule_name": "Duplicate Physical Pin Detection",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate physical pin numbers within any declared package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-05",
          "rule_name": "Duplicate GPIO Signal Conflict Check",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Zero duplicate functional GPIO assignments inside any package.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-06",
          "rule_name": "Peripheral-to-Pin & Alternate Function Integrity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-07",
          "rule_name": "Pin Direction & Input-Only Capability Consistency",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Pin input/output capabilities agree with all mapped peripheral signal directions.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-08",
          "rule_name": "Official Datasheet Source Grounding",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "1 datasheet source reference(s) recorded with document ID, revision, and supported scope.",
          "evidence_ref": "DS8626"
        },
        {
          "rule_id": "VAL-09",
          "rule_name": "Pin & Electrical Citation Completeness",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Every mapped pin and electrical parameter cites its backing datasheet reference.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-10",
          "rule_name": "Electrical Numerical Bounds & Operating Range Sanity",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "All min/typical/max electrical bounds are monotonically consistent.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-11",
          "rule_name": "Recommended vs Absolute Maximum & 5V Tolerance Audit",
          "status": "VERIFIED",
          "passed": true,
          "severity": "INFO",
          "message": "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules.",
          "evidence_ref": null
        },
        {
          "rule_id": "VAL-12",
          "rule_name": "Memory Architecture & Honest Verification Ceiling",
          "status": "PARTIALLY_VERIFIED",
          "passed": true,
          "severity": "WARNING",
          "message": "Memory architecture consistent (1 Mbyte embedded Flash memory (STM32F407VG)). Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view.",
          "evidence_ref": null
        }
      ]
    }
  }
} as Record<string, MCUProfileFull>;
