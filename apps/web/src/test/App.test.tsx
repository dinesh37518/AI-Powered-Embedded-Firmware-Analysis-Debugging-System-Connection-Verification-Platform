import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppRoutes } from '@/App';
import { APPROVED_MCU_PROFILES } from '@/data/mcuProfiles';
import { validateArtifactFile } from '@/lib/utils';

function renderAtRoute(initialRoute = '/') {
  return render(
    <SemiconProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </SemiconProvider>
  );
}

describe('SemiconAI Phase 01 UI Foundation', () => {
  it('renders Dashboard with hero tagline, demo badge, and Gemini-not-connected AI assistant', () => {
    renderAtRoute('/');
    expect(
      screen.getByText(/verify whether the firmware and hardware agree/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Phase 01 Demonstration Data/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Gemini Backend Not Connected/i)).toBeInTheDocument();
  });

  it('navigates cleanly across all 15 application routes and settings without errors', () => {
    const routes = [
      '/',
      '/projects',
      '/projects/new',
      '/projects/proj-stm32-hub',
      '/projects/proj-stm32-hub/upload',
      '/workspace/firmware',
      '/mcu-library',
      '/workspace/connections',
      '/workspace/schematics',
      '/workspace/visual',
      '/workspace/evidence-graph',
      '/workspace/clarification',
      '/workspace/corrections',
      '/workspace/verification',
      '/workspace/reports',
      '/settings',
    ];

    routes.forEach((route) => {
      const { unmount } = renderAtRoute(route);
      expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
      unmount();
    });
  });

  it('supports search, filtering, and empty-state recovery on My Projects', () => {
    renderAtRoute('/projects');
    const searchInput = screen.getByLabelText(/search projects/i);
    fireEvent.change(searchInput, { target: { value: 'NONEXISTENT_BOARD_XYZ' } });
    expect(screen.getByText(/No matching verification projects/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByRole('heading', { name: /STM32F401 Sensor Hub/i })).toBeInTheDocument();
  });

  it('validates Create Project 5-step wizard inputs and creates a session project', () => {
    renderAtRoute('/projects/new');
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 3 characters/i);

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: 'Nucleo CAN Telemetry Node' },
    });
    fireEvent.change(screen.getByLabelText(/Engineering Description/i), {
      target: { value: 'Software verification test project for CAN and UART buses.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(screen.getByRole('heading', { name: /2\. MCU Selection/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Create Project/i }));
    expect(screen.getByRole('heading', { name: 'Nucleo CAN Telemetry Node' })).toBeInTheDocument();
  });

  it('lists all 6 approved MCU profiles with honest subset labeling', () => {
    renderAtRoute('/mcu-library');
    expect(APPROVED_MCU_PROFILES).toHaveLength(6);
    ['STM32F401RE', 'STM32F103C8', 'STM32F407VG', 'ESP32-WROOM-32', 'RP2040', 'ATmega328P'].forEach(
      (part) => {
        expect(screen.getAllByText(part).length).toBeGreaterThan(0);
      }
    );
  });

  it('validates upload files locally without claiming backend analysis occurred', () => {
    expect(validateArtifactFile('main.c', 1200, 'firmware').valid).toBe(true);
    expect(validateArtifactFile('malware.exe', 1200, 'firmware').valid).toBe(false);
    expect(validateArtifactFile('board.kicad_sch', 2048, 'schematic').valid).toBe(true);
    expect(validateArtifactFile('empty.c', 0, 'firmware').valid).toBe(false);

    renderAtRoute('/projects/proj-stm32-hub/upload');
    expect(screen.getByText(/No Backend Analysis Claimed in Phase 01/i)).toBeInTheDocument();
    const fwInput = screen.getByLabelText(/Upload Firmware Source & Archives/i);
    const badFile = new File(['bad'], 'payload.exe', { type: 'application/octet-stream' });
    fireEvent.change(fwInput, { target: { files: [badFile] } });
    expect(screen.getAllByText(/Unsupported firmware file format/i).length).toBeGreaterThan(0);
  });

  it('supports Firmware Workspace file switching, severity filter, and Monaco preview', () => {
    renderAtRoute('/workspace/firmware');
    expect(screen.getByTestId('monaco-fallback-preview')).toHaveTextContent(/MX_USART1_UART_Init/i);
    fireEvent.click(screen.getByText('bme280_i2c.c'));
    expect(screen.getByTestId('monaco-fallback-preview')).toHaveTextContent(/MX_I2C1_Init/i);
    fireEvent.change(screen.getByLabelText(/Filter by severity/i), { target: { value: 'CRITICAL' } });
    expect(screen.getAllByText(/UART Pin & Crossover Mismatch/i).length).toBeGreaterThan(0);
  });

  it('allows adding manual connections and shows potential conflict cards', () => {
    renderAtRoute('/workspace/connections');
    expect(screen.getByText(/Potential Conflict Panel/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Manual Connection/i }));
    expect(screen.getAllByText(/MANUAL_UART_TX/i).length).toBeGreaterThan(0);
  });

  it('renders Schematics preview controls and strict Visual Inspection boundary', () => {
    const { unmount } = renderAtRoute('/workspace/schematics');
    expect(screen.getByText(/No Live Connectivity Verification Claimed/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hide Net Labels/i }));
    expect(screen.getByRole('button', { name: /Show Net Labels/i })).toBeInTheDocument();
    unmount();

    renderAtRoute('/workspace/visual');
    expect(
      screen.getByText(/cannot establish hidden internal PCB traces/i)
    ).toBeInTheDocument();
  });

  it('renders interactive Evidence Graph nodes and supports filtering', () => {
    renderAtRoute('/workspace/evidence-graph');
    expect(screen.getByText(/Interactive Provenance Canvas/i)).toBeInTheDocument();
    const filter = screen.getByLabelText(/Filter graph by epistemic state/i);
    fireEvent.change(filter, { target: { value: 'SUSPECTED' } });
    expect(screen.getAllByText(/Photo BBox: Occluded Buzzer/i).length).toBeGreaterThan(0);
  });

  it('handles Clarification confirmation, Correction Studio approval, Verification Centre, and Reports', () => {
    const { unmount: u1 } = renderAtRoute('/workspace/clarification');
    fireEvent.click(screen.getByRole('button', { name: /Confirm Response/i }));
    expect(screen.getAllByText(/USER CONFIRMED/i).length).toBeGreaterThan(0);
    u1();

    const { unmount: u2 } = renderAtRoute('/workspace/corrections');
    fireEvent.click(screen.getByRole('button', { name: /Approve Demo Patch/i }));
    expect(screen.getByText(/Approve Demonstration Proposal\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Approve \(Demo\)/i }));
    expect(screen.getByText(/APPROVED DEMO/i)).toBeInTheDocument();
    u2();

    const { unmount: u3 } = renderAtRoute('/workspace/verification');
    expect(screen.getByText(/Demonstration Verification Snapshot/i)).toBeInTheDocument();
    expect(screen.getByText(/ISR Shared Variable Volatile Check/i)).toBeInTheDocument();
    u3();

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    renderAtRoute('/workspace/reports');
    expect(screen.getByText(/Report Based on Phase 01 Demonstration Data/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Export PDF \/ Print/i }));
    expect(printSpy).toHaveBeenCalled();
    printSpy.mockRestore();
  });

  it('supports AI Assistant demo prompt interaction and Settings theme switching', () => {
    renderAtRoute('/settings');
    fireEvent.click(screen.getByRole('button', { name: /High-Contrast Obsidian/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('obsidian');

    const input = screen.getByLabelText(/Ask AI Engineering Assistant/i);
    fireEvent.change(input, { target: { value: 'Can you measure physical voltage?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));
    expect(
      screen.getByText(/SemiconAI never claims to measure physical voltage/i)
    ).toBeInTheDocument();
  });

  it('supports Dashboard primary CTAs, MCU pin subset diagram, and Ctrl+K command palette', () => {
    renderAtRoute('/');
    expect(screen.getAllByRole('button', { name: /Start New Analysis/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /Open Projects/i }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Ask About FND-001/i }));
    expect(screen.getAllByText(/Core\/Src\/usart_telemetry.c:24/i).length).toBeGreaterThan(0);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: /Global Command & Search/i })).toBeInTheDocument();
  });
});
