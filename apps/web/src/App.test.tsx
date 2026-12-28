import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => vi.unstubAllGlobals());

describe('App', () => {
  it('muestra que el servicio está operativo cuando la API responde', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ status: 'ok' }), { status: 200 }));
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Revisando el servicio');
    expect(await screen.findByText('Servicio operativo')).toBeInTheDocument();
  });

  it('enlaza al portal de especificaciones', () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
    render(<App />);
    expect(screen.getByRole('link', { name: 'Ver especificación de la API' })).toHaveAttribute('href', '/docs/api/');
  });
});
