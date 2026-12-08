import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { graphql, HttpResponse } from 'msw';
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint';
import { server } from '../mocks/server';
import DetalleDestino from './DetalleDestino';

function renderDetalleDestino(ruta = '/destinos/Paris') {
  const client = new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
    cache: new InMemoryCache({ addTypename: false }),
  });

  return render(
    <ApolloProvider client={client}>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/destinos/:id" element={<DetalleDestino />} />
          <Route path="/destinos" element={<div>Catálogo destino</div>} />
        </Routes>
      </MemoryRouter>
    </ApolloProvider>
  );
}

describe('Página DetalleDestino (integración GraphQL con Apollo y MSW)', () => {
  test('muestra detalle completo del destino, vuelos, hoteles y permite actualizar disponibilidad', async () => {
    const user = userEvent.setup();
    renderDetalleDestino('/destinos/Paris');

    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();
    expect(screen.getByText('País: Francia')).toBeInTheDocument();
    expect(screen.getByText('Air France')).toBeInTheDocument();
    expect(screen.getByText('Iberia')).toBeInTheDocument();
    expect(screen.getByText('Hôtel Le Marais Opéra')).toBeInTheDocument();
    expect(screen.getByText('Eiffel View Luxury Suite')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Actualizar disponibilidad' }));
    expect(await screen.findByText('Air France')).toBeInTheDocument();
  });

  test('permite seleccionar un vuelo y un hotel para construir y limpiar el resumen del viaje', async () => {
    const user = userEvent.setup();
    renderDetalleDestino('/destinos/Paris');

    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();

    const botonesVuelo = screen.getAllByRole('button', { name: 'Seleccionar vuelo' });
    await user.click(botonesVuelo[0]);

    expect(screen.getByText('Resumen de tu viaje a París')).toBeInTheDocument();
    expect(screen.getByText('Selección parcial')).toBeInTheDocument();

    const botonesHotel = screen.getAllByRole('button', { name: 'Seleccionar hotel' });
    await user.click(botonesHotel[0]);

    expect(screen.getByText('Itinerario completo')).toBeInTheDocument();

    // Deseleccionar vuelo y volver a seleccionarlo
    await user.click(screen.getByRole('button', { name: 'Vuelo seleccionado' }));
    expect(screen.getByText('Selección parcial')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpiar selección' }));
    expect(screen.queryByText('Resumen de tu viaje a París')).not.toBeInTheDocument();
  });

  test('muestra aviso cuando el destino consultado no existe en el catálogo', async () => {
    renderDetalleDestino('/destinos/Atlantida');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Destino "Atlantida" no registrado en el catálogo'
    );
    expect(
      screen.getByRole('link', { name: 'Volver al catálogo de destinos' })
    ).toHaveAttribute('href', '/destinos');
  });

  test('permite simular un error GraphQL y restaurar la consulta en modo debug', async () => {
    const user = userEvent.setup();
    renderDetalleDestino('/destinos/Paris?debug=true');

    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Simular error' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible obtener los vuelos y hoteles del destino seleccionado.'
    );

    await user.click(screen.getByRole('button', { name: 'Reintentar consulta' }));
    expect(await screen.findByText('Air France')).toBeInTheDocument();
  });

  test('permite reintentar una consulta GraphQL fallida y muestra mensajes si no hay vuelos ni hoteles', async () => {
    const user = userEvent.setup();
    const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

    // Primero simulamos un error del servidor GraphQL sin el query param simularError
    server.use(
      apiGraphql.query('ObtenerDetalleDestino', () =>
        HttpResponse.json({
          errors: [{ message: 'Error temporal del servicio GraphQL.' }],
        })
      )
    );

    renderDetalleDestino('/destinos/Roma');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error temporal del servicio GraphQL.'
    );

    // Ahora devolvemos un destino sin vuelos ni hoteles para cubrir estados vacíos
    server.use(
      apiGraphql.query('ObtenerDetalleDestino', () =>
        HttpResponse.json({
          data: {
            destino: {
              id: 'Roma',
              nombre: 'Roma',
              pais: 'Italia',
              descripcion: 'La Ciudad Eterna',
              temporada: null,
              imagen: null,
              actividades: '',
              vuelos: [],
              hoteles: [],
            },
          },
        })
      )
    );

    await user.click(screen.getByRole('button', { name: 'Reintentar consulta' }));
    expect(
      await screen.findByText('No hay vuelos registrados para este destino.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('No hay alojamientos registrados para este destino.')
    ).toBeInTheDocument();
  });
});
