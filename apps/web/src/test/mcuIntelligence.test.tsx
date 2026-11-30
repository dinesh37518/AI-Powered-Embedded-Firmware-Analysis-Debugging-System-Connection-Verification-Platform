import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session, User } from '@supabase/supabase-js';
import { AuthProvider } from '@/auth/AuthProvider';
import { authService } from '@/auth/authService';
import { AppRoutes } from '@/App';
import { engineeringFileService } from '@/services/engineeringFileService';
import { projectService } from '@/services/projectService';
import { SemiconProvider } from '@/state/SemiconStore';

const MOCK_USER = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'engineer@semiconai.dev',
  user_metadata: { full_name: 'Embedded Architect' },
} as unknown as User;

const MOCK_SESSION = {
  access_token: 'test-token',
  user: MOCK_USER,
} as unknown as Session;

function renderRoute(route: string) {
  return render(
    <AuthProvider>
      <SemiconProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </SemiconProvider>
    </AuthProvider>
  );
}

describe('Phase 04 MCU Intelligence Engine UI Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(authService, 'isConfigured').mockReturnValue(true);
    vi.spyOn(authService, 'getSession').mockResolvedValue(MOCK_SESSION);
    vi.spyOn(authService, 'onAuthStateChange').mockReturnValue(() => {});
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([]);
    vi.spyOn(engineeringFileService, 'listFileCountsByProject').mockResolvedValue({});
  });

  it('filters catalog by peripheral and never substitutes uncatalogued sibling MCUs', async () => {
    renderRoute('/mcu-library');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'STM32F401RE' })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Required Peripheral/i), { target: { value: 'can' } });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'STM32F103C8' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'STM32F407VG' })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'ATmega328P' })).not.toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Search Part Number/i), { target: { value: 'STM32F411RE' } });
    await waitFor(() => {
      expect(screen.getByText(/No Verified Catalog Match/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Onboard Unsupported MCU/i })).toBeInTheDocument();
    });
  });

  it('shows package-specific ATmega328P pinout differences (DIP-28 vs TQFP-32) and honest diagram notice', async () => {
    renderRoute('/mcu-library/atmega328p');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'ATmega328P' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Package & Pinout Explorer/i }));
    await waitFor(() => {
      expect(screen.getByText(/Diagram Geometry Integrity Notice/i)).toBeInTheDocument();
      expect(screen.getByText('PC4')).toBeInTheDocument();
      expect(screen.queryByText('ADC6')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /TQFP-32/i }));
    await waitFor(() => {
      expect(screen.getAllByText('ADC6').length).toBeGreaterThan(0);
      expect(screen.getAllByText('ADC7').length).toBeGreaterThan(0);
    });
  });

  it('displays ESP32-WROOM-32 as RF Module w/ SoC and renders 12-rule validation audit', async () => {
    renderRoute('/mcu-library/esp32-wroom-32');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'ESP32-WROOM-32' })).toBeInTheDocument();
      expect(screen.getByText(/RF Module w\/ SoC/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Validation Report/i }));
    await waitFor(() => {
      expect(screen.getByText(/Deterministic 12-Rule Integrity Audit/i)).toBeInTheDocument();
      expect(screen.getByText('VAL-01')).toBeInTheDocument();
      expect(screen.getByText('VAL-12')).toBeInTheDocument();
    });
  });

  it('rejects unsupported detail route cleanly without sibling fallback', async () => {
    renderRoute('/mcu-library/stm32f411re');
    await waitFor(() => {
      expect(screen.getByText(/Is Not Supported in Verified Catalog/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Onboard "stm32f411re" Datasheet/i })).toBeInTheDocument();
    });
  });

  it('compares STM32F401RE, ESP32-WROOM-32, and RP2040 with architectural highlights', async () => {
    renderRoute('/mcu-library/compare?ids=stm32f401re,esp32-wroom-32,rp2040');
    await waitFor(() => {
      expect(screen.getByText(/Deterministic Architectural Highlights/i)).toBeInTheDocument();
      expect(screen.getByText(/0 KB on-die/i)).toBeInTheDocument();
      expect(screen.getByText(/DS10086/i)).toBeInTheDocument();
    });
  });

  it('runs Unsupported MCU workflow with text datasheet extraction (UNVERIFIED) and deterministic validation', async () => {
    renderRoute('/mcu-library/unsupported?part=STM32H743VIT6');
    await waitFor(() => {
      expect(screen.getByDisplayValue('STM32H743VIT6')).toBeInTheDocument();
    });

    const dsExcerpt = new File(
      ['STMicroelectronics STM32H743VI ARM Cortex-M7 running up to 480 MHz. Operating supply 1.62 V to 3.6 V.'],
      'stm32h743.txt',
      { type: 'text/plain' }
    );
    fireEvent.change(screen.getByLabelText(/Official Vendor Datasheet/i), { target: { files: [dsExcerpt] } });
    const submitBtn = screen.getByRole('button', { name: /Check Support & Extract Candidates/i });
    fireEvent.submit(submitBtn.closest('form')!);

    await waitFor(() => {
      expect(screen.getByText(/Step 2 — Extracted Candidate Fields/i)).toBeInTheDocument();
      expect(screen.getAllByText(/480 MHz/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/UNVERIFIED CANDIDATE/i).length).toBeGreaterThan(0);
    });

    // Unconfirmed validation stays strictly UNKNOWN
    fireEvent.click(screen.getByRole('button', { name: /Run Deterministic Candidate Validation/i }));
    await waitFor(() => {
      expect(screen.getByText(/Candidate Validation Result/i)).toBeInTheDocument();
      expect(screen.getAllByText(/UNKNOWN/i).length).toBeGreaterThan(0);
    });

    // Explicitly confirm extracted candidate facts -> validation becomes PARTIALLY VERIFIED
    const confirmBoxes = screen.getAllByLabelText(/Confirm Fact/i);
    confirmBoxes.forEach((box) => fireEvent.click(box));
    fireEvent.click(screen.getByRole('button', { name: /Run Deterministic Candidate Validation/i }));
    await waitFor(() => {
      expect(screen.getAllByText(/PARTIALLY VERIFIED/i).length).toBeGreaterThan(0);
    });
  });
});
