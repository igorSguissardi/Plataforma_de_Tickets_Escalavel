import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EventsPage from './EventsPage';

describe('Integração real: Pesquisa de eventos (RF5)', () => {
  it('deve buscar e exibir eventos do backend real', async () => {
    render(<EventsPage />);
    // Simula digitar no campo de busca
    const input = screen.getByPlaceholderText(/buscar evento/i);
    fireEvent.change(input, { target: { value: 'Show' } });
    // Simula clicar no botão de buscar
    fireEvent.click(screen.getByRole('button', { name: /buscar/i }));

    // Aguarda algum resultado aparecer
    await waitFor(() => {
      expect(screen.getByText(/Show/i)).toBeInTheDocument();
    });
  });
});

describe('Integração real: Filtrar por tipo de evento (RF6)', () => {
  it('deve filtrar eventos por tipo usando o backend real', async () => {
    render(<EventsPage />);
    // Simula selecionar o filtro de tipo "Teatro"
    const select = screen.getByLabelText(/tipo de evento/i);
    fireEvent.change(select, { target: { value: 'Teatro' } });

    // Aguarda o evento filtrado aparecer
    await waitFor(() => {
      expect(screen.getByText(/Teatro/i)).toBeInTheDocument();
    });
  });
});
