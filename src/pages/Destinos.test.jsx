import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import Destinos from './Destinos';

function renderDestinos(ruta = '/destinos') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Destinos />
    </MemoryRouter>
  );
}

describe('Página Destinos (integración REST con MSW)', () => {
  test('carga el catálogo desde MSW y permite buscar, filtrar por país y limpiar filtros', async () => {
    const user = userEvent.setup();
    renderDestinos();

    expect(
      await screen.findByRole('heading', { name: 'París' })
    ).toBeInTheDocument();
    expect(screen.getByText('Mostrando 5 destinos')).toBeInTheDocument();

    // Búsqueda por actividad turística
    const buscador = screen.getByRole('searchbox', {
      name: 'Buscar destinos por texto',
    });
    await user.type(buscador, 'Louvre');
    expect(screen.getByText('Mostrando 1 destino')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'París' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tokio' })).not.toBeInTheDocument();

    // Limpiar texto y filtrar por país (incluyendo clic repetido en el país activo)
    await user.click(screen.getByRole('button', { name: 'Limpiar campo de búsqueda' }));
    await user.click(screen.getByRole('button', { name: 'Japón' }));
    await user.click(screen.getByRole('button', { name: 'Japón' }));
    expect(screen.getByRole('heading', { name: 'Tokio' })).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1 destino')).toBeInTheDocument();

    // Búsqueda sin coincidencias y restablecimiento de filtros
    await user.type(buscador, 'Antártida');
    expect(
      screen.getByText(/No se encontraron destinos que coincidan con "Antártida"/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros de búsqueda' }));
    expect(screen.getByText('Mostrando 5 destinos')).toBeInTheDocument();
  });

  test('maneja errores 404, 500 con resiliencia y recarga manual del catálogo', async () => {
    const user = userEvent.setup();
    renderDestinos();

    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();

    // Simular error 404 y restablecer listado
    await user.click(screen.getByRole('button', { name: 'Simular 404' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se encontró el catálogo de destinos solicitado (404).'
    );
    expect(screen.queryByRole('heading', { name: 'París' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Volver al listado general' }));
    expect(await screen.findByRole('heading', { name: 'París' })).toBeInTheDocument();

    // Simular error 500 conservando los datos previos en memoria
    await user.click(screen.getByRole('button', { name: 'Simular 500' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servidor experimentó un fallo interno al procesar el catálogo de destinos (500).'
    );
    expect(
      screen.getByText(/Mostrando en pantalla el último catálogo cargado en memoria/i)
    ).toBeInTheDocument();

    // Reintentar consulta y actualizar catálogo
    await user.click(screen.getByRole('button', { name: 'Reintentar consulta' }));
    expect(await screen.findByText('Mostrando 5 destinos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Actualizar catálogo' }));
    expect(await screen.findByText('Mostrando 5 destinos')).toBeInTheDocument();
  });

  test('muestra aviso cuando ocurre un error de red o una respuesta HTTP sin cuerpo JSON', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('*/api/destinos', () => HttpResponse.error())
    );

    renderDestinos();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible conectar con el servidor de destinos.'
    );

    // Respuesta HTTP de error sin JSON válido
    server.use(
      http.get('*/api/destinos', () => new HttpResponse(null, { status: 502 }))
    );

    await user.click(screen.getByRole('button', { name: 'Reintentar consulta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error inesperado del servidor (código 502).'
    );
  });

  test('muestra estado vacío cuando el servicio retorna una lista sin destinos', async () => {
    server.use(
      http.get('*/api/destinos', () => HttpResponse.json([], { status: 200 }))
    );

    renderDestinos();

    expect(
      await screen.findByText('No hay destinos registrados en el catálogo actualmente.')
    ).toBeInTheDocument();
  });
});
