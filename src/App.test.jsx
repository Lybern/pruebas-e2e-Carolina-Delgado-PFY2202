import { ApolloProvider } from '@apollo/client/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { apolloClient } from './graphql/client';
import App from './App';

describe('Integración general de App (rutas, REST y GraphQL)', () => {
  beforeEach(async () => {
    await apolloClient.clearStore();
  });

  test('navega desde Inicio al catálogo REST y luego al detalle GraphQL de un destino', async () => {
    const user = userEvent.setup();

    render(
      <ApolloProvider client={apolloClient}>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </ApolloProvider>
    );

    expect(
      screen.getByRole('heading', { name: 'Agencia de Viajes Global' })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Destinos' }));
    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();

    const enlacesDetalle = screen.getAllByRole('link', { name: 'Ver vuelos y hoteles' });
    await user.click(enlacesDetalle[0]);

    expect(await screen.findByText('Vuelos disponibles hacia París')).toBeInTheDocument();
    expect(screen.getByText('Air France')).toBeInTheDocument();
  });

  test('renderiza PaginaNoEncontrada en rutas inválidas y mantiene debug en la navegación', () => {
    render(
      <ApolloProvider client={apolloClient}>
        <MemoryRouter initialEntries={['/ruta-inexistente?debug=true']}>
          <App />
        </MemoryRouter>
      </ApolloProvider>
    );

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'href',
      '/?debug=true'
    );
    expect(screen.getByRole('link', { name: 'Destinos' })).toHaveAttribute(
      'href',
      '/destinos?debug=true'
    );
  });
});
