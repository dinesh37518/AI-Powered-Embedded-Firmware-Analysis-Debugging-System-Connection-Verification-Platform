import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session, User } from '@supabase/supabase-js';
import { AuthProvider } from '@/auth/AuthProvider';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppRoutes } from '@/App';
import { APPROVED_MCU_PROFILES } from '@/data/mcuProfiles';
import { validateArtifactFile } from '@/lib/utils';
import { authService } from '@/auth/authService';
import { projectService } from '@/services/projectService';
import { engineeringFileService } from '@/services/engineeringFileService';
import type { Project } from '@/types/semiconai';

const MOCK_USER = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'architect@semiconai.dev',
  user_metadata: { full_name: 'Dineshkumar M' },
} as unknown as User;

const MOCK_SESSION = {
  access_token: 'test-token',
  user: MOCK_USER,
} as unknown as Session;

const SAMPLE_PROJECT_ID = '22222222-2222-4222-8222-222222222222';
const CREATED_PROJECT_ID = '33333333-3333-4333-8333-333333333333';

const SEED_PROJECTS: Project[] = [
  {
    id: SAMPLE_PROJECT_ID,
    ownerId: MOCK_USER.id,
    name: 'STM32F401 Sensor Hub & Telemetry Node',
    description: 'Industrial environmental telemetry node pairing STM32F401RE with BME280 sensor.',
    mcuId: 'stm32f401re',
    boardName: 'Nucleo-F401RE + Carrier',
    nominalRailV: '3.3V',
    framework: 'STM32 HAL / Cube',
    projectDomain: 'Industrial Telemetry',
    status: 'ISSUES_DETECTED',
    createdAt: '2026-11-28T10:00:00Z',
    updatedAt: '2026-11-29T11:40:00Z',
    lastModified: 'Nov 29, 2026',
    archivedAt: null,
    author: 'architect@semiconai.dev',
    workflowStep: 4,
    artifactCounts: { firmware: 0, schematics: 0, photos: 0, datasheets: 0, configs: 0 },
    isDemo: false,
  },
];

function renderAtRoute(initialRoute = '/') {
  return render(
    <AuthProvider>
      <SemiconProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppRoutes />
        </MemoryRouter>
      </SemiconProvider>
    </AuthProvider>
  );
}

describe('SemiconAI Phase 01 + 02 Integrated UI Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(authService, 'isConfigured').mockReturnValue(true);
    vi.spyOn(authService, 'getSession').mockResolvedValue(MOCK_SESSION);
    vi.spyOn(authService, 'onAuthStateChange').mockReturnValue(() => {});
    vi.spyOn(projectService, 'listProjects').mockResolvedValue(SEED_PROJECTS);
    vi.spyOn(projectService, 'getProjectById').mockResolvedValue(SEED_PROJECTS[0]);
    vi.spyOn(engineeringFileService, 'listFileCountsByProject').mockResolvedValue({});
    vi.spyOn(engineeringFileService, 'listProjectFiles').mockResolvedValue([]);
  });

  it('renders authenticated Dashboard with user email, hero tagline, and demo preview assistant', async () => {
    renderAtRoute('/');
    await waitFor(() => {
      expect(screen.getByText(/verify whether the firmware and hardware agree/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/architect@semiconai\.dev/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Gemini Backend Not Connected/i)).toBeInTheDocument();
  });

  it('navigates cleanly across all 15 application routes and settings when authenticated', async () => {
    const routes = [
      '/',
      '/projects',
      '/projects/new',
      `/projects/${SAMPLE_PROJECT_ID}`,
      `/projects/${SAMPLE_PROJECT_ID}/files`,
      `/projects/${SAMPLE_PROJECT_ID}/upload`,
      '/workspace/files',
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

    for (const route of routes) {
      const { unmount } = renderAtRoute(route);
      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
      });
      unmount();
    }
  });

  it('supports search, filtering, and empty-state recovery on My Projects', async () => {
    renderAtRoute('/projects');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /STM32F401 Sensor Hub/i })).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText(/search projects/i);
    fireEvent.change(searchInput, { target: { value: 'NONEXISTENT_BOARD_XYZ' } });
    expect(screen.getByText(/No matching verification projects/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByRole('heading', { name: /STM32F401 Sensor Hub/i })).toBeInTheDocument();
  });

  it('validates Create Project 5-step wizard inputs and inserts project via projectService', async () => {
    const createdProj: Project = {
      ...SEED_PROJECTS[0],
      id: CREATED_PROJECT_ID,
      name: 'Nucleo CAN Telemetry Node',
      status: 'DRAFT_SETUP',
    };
    const createSpy = vi.spyOn(projectService, 'createProject').mockResolvedValue(createdProj);
    vi.spyOn(projectService, 'getProjectById').mockResolvedValue(createdProj);

    renderAtRoute('/projects/new');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Continue/i })).toBeInTheDocument();
    });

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

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('heading', { name: 'Nucleo CAN Telemetry Node' })).toBeInTheDocument();
    });
  });

  it('lists all 6 approved MCU profiles with honest subset labeling', async () => {
    renderAtRoute('/mcu-library');
    await waitFor(() => {
      expect(APPROVED_MCU_PROFILES).toHaveLength(6);
      ['STM32F401RE', 'STM32F103C8', 'STM32F407VG', 'ESP32-WROOM-32', 'RP2040', 'ATmega328P'].forEach(
        (part) => {
          expect(screen.getAllByText(part).length).toBeGreaterThan(0);
        }
      );
    });
  });

  it('validates upload files safely without claiming backend analysis occurred', async () => {
    expect(validateArtifactFile('main.c', 1200, 'firmware').valid).toBe(true);
    expect(validateArtifactFile('malware.exe', 1200, 'firmware').valid).toBe(false);
    expect(validateArtifactFile('board.kicad_sch', 2048, 'schematic').valid).toBe(true);
    expect(validateArtifactFile('empty.c', 0, 'firmware').valid).toBe(false);

    renderAtRoute(`/projects/${SAMPLE_PROJECT_ID}/files`);
    await waitFor(() => {
      expect(screen.getByText(/Phase 03 Private Storage & Format Integrity/i)).toBeInTheDocument();
    });
    const fwInput = screen.getByLabelText(/Upload engineering files/i);
    const badFile = new File(['MZbad'], 'payload.exe', { type: 'application/x-msdownload' });
    fireEvent.change(fwInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getAllByText(/Unsupported format/i).length).toBeGreaterThan(0);
    });
  });

  it('supports Firmware Workspace file switching, severity filter, and Monaco preview', async () => {
    renderAtRoute('/workspace/firmware');
    await waitFor(() => {
      expect(screen.getByTestId('monaco-fallback-preview')).toHaveTextContent(/MX_USART1_UART_Init/i);
    });
    fireEvent.click(screen.getByText('bme280_i2c.c'));
    expect(screen.getByTestId('monaco-fallback-preview')).toHaveTextContent(/MX_I2C1_Init/i);
    fireEvent.change(screen.getByLabelText(/Filter by severity/i), { target: { value: 'CRITICAL' } });
    expect(screen.getAllByText(/UART Pin & Crossover Mismatch/i).length).toBeGreaterThan(0);
  });

  it('allows adding manual connections and shows potential conflict cards', async () => {
    renderAtRoute('/workspace/connections');
    await waitFor(() => {
      expect(screen.getByText(/Potential Conflict Panel/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Manual Connection/i }));
    expect(screen.getAllByText(/MANUAL_UART_TX/i).length).toBeGreaterThan(0);
  });

  it('renders Schematics preview controls and strict Visual Inspection boundary', async () => {
    const { unmount } = renderAtRoute('/workspace/schematics');
    await waitFor(() => {
      expect(screen.getByText(/No Live Connectivity Verification Claimed/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Hide Net Labels/i }));
    expect(screen.getByRole('button', { name: /Show Net Labels/i })).toBeInTheDocument();
    unmount();

    renderAtRoute('/workspace/visual');
    await waitFor(() => {
      expect(screen.getByText(/cannot establish hidden internal PCB traces/i)).toBeInTheDocument();
    });
  });

  it('renders interactive Evidence Graph nodes and supports filtering', async () => {
    renderAtRoute('/workspace/evidence-graph');
    await waitFor(() => {
      expect(screen.getByText(/Interactive Provenance Canvas/i)).toBeInTheDocument();
    });
    const filter = screen.getByLabelText(/Filter graph by epistemic state/i);
    fireEvent.change(filter, { target: { value: 'SUSPECTED' } });
    expect(screen.getAllByText(/Photo BBox: Occluded Buzzer/i).length).toBeGreaterThan(0);
  });

  it('handles Clarification confirmation, Correction Studio approval, Verification Centre, and Reports', async () => {
    const { unmount: u1 } = renderAtRoute('/workspace/clarification');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Confirm Response/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Response/i }));
    expect(screen.getAllByText(/USER CONFIRMED/i).length).toBeGreaterThan(0);
    u1();

    const { unmount: u2 } = renderAtRoute('/workspace/corrections');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Approve Demo Patch/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Approve Demo Patch/i }));
    expect(screen.getByText(/Approve Demonstration Proposal\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Approve \(Demo\)/i }));
    expect(screen.getByText(/APPROVED DEMO/i)).toBeInTheDocument();
    u2();

    const { unmount: u3 } = renderAtRoute('/workspace/verification');
    await waitFor(() => {
      expect(screen.getByText(/Demonstration Verification Snapshot/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/ISR Shared Variable Volatile Check/i)).toBeInTheDocument();
    u3();

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    renderAtRoute('/workspace/reports');
    await waitFor(() => {
      expect(screen.getByText(/Report Based on Phase 01 Demonstration Data/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Export PDF \/ Print/i }));
    expect(printSpy).toHaveBeenCalled();
    printSpy.mockRestore();
  });

  it('supports AI Assistant demo prompt interaction, Settings theme switching, and Ctrl+K palette', async () => {
    renderAtRoute('/settings');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /High-Contrast Obsidian/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /High-Contrast Obsidian/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('obsidian');

    const input = screen.getByLabelText(/Ask AI Engineering Assistant/i);
    fireEvent.change(input, { target: { value: 'Can you measure physical voltage?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));
    expect(screen.getByText(/SemiconAI never claims to measure physical voltage/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: /Global Command & Search/i })).toBeInTheDocument();
  });
});
