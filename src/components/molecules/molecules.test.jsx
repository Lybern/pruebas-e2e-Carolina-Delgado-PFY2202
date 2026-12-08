import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import EstadoCarga from './EstadoCarga';
import AlertaError from './AlertaError';
import BarraBusqueda from './BarraBusqueda';
import TarjetaDestino from './TarjetaDestino';
import TarjetaVuelo from './TarjetaVuelo';
import TarjetaHotel from './TarjetaHotel';
import ResumenViaje from './ResumenViaje';

describe('Componentes moléculas', () => {
  describe('EstadoCarga', () => {
    test('muestra el mensaje por defecto y uno personalizado con rol status', () => {
      const { rerender } = render(<EstadoCarga />);
      expect(screen.getByRole('status')).toHaveTextContent('Cargando información...');

      rerender(<EstadoCarga mensaje="Buscando vuelos..." />);
      expect(screen.getByRole('status')).toHaveTextContent('Buscando vuelos...');
    });
  });

  describe('AlertaError', () => {
    test('muestra contingencia del servicio, botón de reintento y enlace para volver', async () => {
      const user = userEvent.setup();
      const onReintentar = jest.fn();

      render(
        <MemoryRouter>
          <AlertaError
            mensaje="Fallo temporal del servidor"
            codigo={500}
            onReintentar={onReintentar}
            mostrarVolver
          />
        </MemoryRouter>
      );

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Contingencia en la comunicación con el servicio'
      );
      expect(screen.getByText('Fallo temporal del servidor')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Reintentar consulta' }));
      expect(onReintentar).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute(
        'href',
        '/destinos'
      );
    });

    test('diferencia visualmente el error 404 con opción de restablecer', async () => {
      const user = userEvent.setup();
      const onRestablecer = jest.fn();

      render(
        <MemoryRouter>
          <AlertaError codigo={404} onRestablecer={onRestablecer} />
        </MemoryRouter>
      );

      expect(screen.getByRole('alert')).toHaveTextContent('Recurso no disponible (404)');
      expect(
        screen.queryByRole('button', { name: 'Reintentar consulta' })
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Volver al listado general' }));
      expect(onRestablecer).toHaveBeenCalledTimes(1);
    });
  });

  describe('BarraBusqueda', () => {
    test('permite escribir, limpiar la búsqueda, seleccionar países y muestra el contador', async () => {
      const user = userEvent.setup();
      const onCambioBusqueda = jest.fn();
      const onSeleccionarPais = jest.fn();

      const { rerender } = render(
        <BarraBusqueda
          busqueda="Tokio"
          onCambioBusqueda={onCambioBusqueda}
          paises={['Francia', 'Japón']}
          paisSeleccionado="Todos"
          onSeleccionarPais={onSeleccionarPais}
          totalResultados={1}
        />
      );

      expect(screen.getByText('Mostrando 1 destino')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Limpiar campo de búsqueda' }));
      expect(onCambioBusqueda).toHaveBeenCalledWith('');

      await user.click(screen.getByRole('button', { name: 'Japón' }));
      expect(onSeleccionarPais).toHaveBeenCalledWith('Japón');

      await user.click(screen.getByRole('button', { name: 'Todos' }));
      expect(onSeleccionarPais).toHaveBeenCalledWith('Todos');

      rerender(
        <BarraBusqueda
          busqueda=""
          onCambioBusqueda={onCambioBusqueda}
          paises={['Francia', 'Japón']}
          paisSeleccionado="Japón"
          onSeleccionarPais={onSeleccionarPais}
          totalResultados={3}
        />
      );

      expect(screen.getByText('Mostrando 3 destinos')).toBeInTheDocument();
      await user.type(screen.getByRole('searchbox'), 'R');
      expect(onCambioBusqueda).toHaveBeenCalledWith('R');
    });
  });

  describe('TarjetaDestino', () => {
    test('no renderiza nada cuando no recibe un destino', () => {
      const { container } = render(
        <MemoryRouter>
          <TarjetaDestino destino={null} />
        </MemoryRouter>
      );
      expect(container).toBeEmptyDOMElement();
    });

    test('muestra información del destino, actividades y conserva modoDebug en el enlace', () => {
      const destino = {
        id: 'Paris',
        nombre: 'París',
        pais: 'Francia',
        descripcion: 'La Ciudad de la Luz',
        temporada: 'Abril a octubre',
        precioDesde: '$1.090 USD',
        imagen: 'https://example.com/paris.jpg',
        actividades: 'Torre Eiffel, Museo del Louvre',
      };

      const { rerender } = render(
        <MemoryRouter>
          <TarjetaDestino destino={destino} modoDebug />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { name: 'París' })).toBeInTheDocument();
      expect(screen.getByText('Francia')).toBeInTheDocument();
      expect(screen.getByText('Desde $1.090 USD')).toBeInTheDocument();
      expect(screen.getByText('Torre Eiffel')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Ver vuelos y hoteles' })).toHaveAttribute(
        'href',
        '/destinos/Paris?debug=true'
      );

      // Sin imagen ni campos opcionales
      rerender(
        <MemoryRouter>
          <TarjetaDestino
            destino={{ id: 'Roma', nombre: 'Roma', pais: 'Italia' }}
          />
        </MemoryRouter>
      );
      expect(screen.getByRole('link', { name: 'Ver vuelos y hoteles' })).toHaveAttribute(
        'href',
        '/destinos/Roma'
      );
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
  });

  describe('TarjetaVuelo', () => {
    test('retorna null si no hay vuelo y distingue disponibilidad normal de últimos asientos', () => {
      const { container, rerender } = render(<TarjetaVuelo vuelo={null} />);
      expect(container).toBeEmptyDOMElement();

      rerender(
        <TarjetaVuelo
          vuelo={{
            id: 'AF-401',
            aerolinea: 'Air France',
            origen: 'Santiago (SCL) → París (CDG)',
            horario: 'Directo',
            fechas: '10 Dic - 20 Dic 2026',
            precio: '$1.250 USD',
            disponibilidad: '8 asientos disponibles',
          }}
        />
      );
      expect(screen.getByText('Vuelo AF-401')).toBeInTheDocument();
      expect(screen.getByText('8 asientos disponibles')).toHaveClass('bg-emerald-50');

      rerender(
        <TarjetaVuelo
          vuelo={{
            aerolinea: 'Iberia',
            fechas: '15 Dic - 25 Dic 2026',
            precio: '$1.090 USD',
            disponibilidad: 'Últimos 4 asientos',
          }}
        />
      );
      expect(screen.getByText('Itinerario Aéreo')).toBeInTheDocument();
      expect(screen.getByText('Últimos 4 asientos')).toHaveClass('bg-amber-50');
    });
  });

  describe('TarjetaHotel', () => {
    test('retorna null si no hay hotel y distingue disponibilidad normal de últimas habitaciones', () => {
      const { container, rerender } = render(<TarjetaHotel hotel={null} />);
      expect(container).toBeEmptyDOMElement();

      rerender(
        <TarjetaHotel
          hotel={{
            id: 'HT-PAR-1',
            nombre: 'Hôtel Le Marais Opéra',
            categoria: '4 Estrellas Superior',
            ubicacion: 'Centro de París',
            fechas: '10 Dic - 20 Dic 2026',
            precio: '$180 USD / noche',
            disponibilidad: '5 habitaciones disponibles',
            servicios: 'Desayuno incluido',
          }}
        />
      );
      expect(screen.getByText('Hôtel Le Marais Opéra')).toBeInTheDocument();
      expect(screen.getByText('5 habitaciones disponibles')).toHaveClass('bg-emerald-50');

      rerender(
        <TarjetaHotel
          hotel={{
            nombre: 'Suite Eiffel',
            fechas: '15 Dic - 25 Dic 2026',
            precio: '$320 USD / noche',
            disponibilidad: 'Últimas 2 habitaciones',
          }}
        />
      );
      expect(screen.getByText('Últimas 2 habitaciones')).toHaveClass('bg-amber-50');
    });

    test('permite seleccionar un vuelo y un hotel mediante sus botones interactivos', async () => {
      const user = userEvent.setup();
      const onSeleccionarVuelo = jest.fn();
      const onSeleccionarHotel = jest.fn();

      const { rerender } = render(
        <TarjetaVuelo
          vuelo={{
            id: 'AF-401',
            aerolinea: 'Air France',
            fechas: '10 Dic - 20 Dic 2026',
            precio: '$1.250 USD',
            disponibilidad: '8 asientos disponibles',
          }}
          onSeleccionar={onSeleccionarVuelo}
        />
      );

      await user.click(screen.getByRole('button', { name: 'Seleccionar vuelo' }));
      expect(onSeleccionarVuelo).toHaveBeenCalledTimes(1);

      rerender(
        <TarjetaHotel
          hotel={{
            id: 'HT-PAR-1',
            nombre: 'Hôtel Le Marais Opéra',
            fechas: '10 Dic - 20 Dic 2026',
            precio: '$180 USD / noche',
            disponibilidad: '5 habitaciones disponibles',
          }}
          seleccionado
          onSeleccionar={onSeleccionarHotel}
        />
      );

      const botonHotel = screen.getByRole('button', { name: 'Hotel seleccionado' });
      expect(botonHotel).toHaveAttribute('aria-pressed', 'true');
      await user.click(botonHotel);
      expect(onSeleccionarHotel).toHaveBeenCalledTimes(1);
    });
  });

  describe('ResumenViaje', () => {
    test('no renderiza nada sin selecciones y muestra estados parcial, completo y limpieza', async () => {
      const user = userEvent.setup();
      const onLimpiar = jest.fn();
      const vuelo = {
        id: 'AF-401',
        aerolinea: 'Air France',
        fechas: '10 Dic - 20 Dic 2026',
        precio: '$1.250 USD',
      };
      const hotel = {
        id: 'HT-PAR-1',
        nombre: 'Hôtel Le Marais Opéra',
        fechas: '10 Dic - 20 Dic 2026',
        precio: '$180 USD / noche',
      };

      const { container, rerender } = render(<ResumenViaje destinoNombre="París" />);
      expect(container).toBeEmptyDOMElement();

      // Solo vuelo seleccionado
      rerender(
        <ResumenViaje destinoNombre="París" vueloSeleccionado={vuelo} onLimpiar={onLimpiar} />
      );
      expect(screen.getByText('Selección parcial')).toBeInTheDocument();
      expect(screen.getByText('Air France (AF-401)')).toBeInTheDocument();
      expect(screen.getByText('Aún no has seleccionado un hotel.')).toBeInTheDocument();

      // Solo hotel seleccionado
      rerender(
        <ResumenViaje destinoNombre="París" hotelSeleccionado={hotel} onLimpiar={onLimpiar} />
      );
      expect(screen.getByText('Selección parcial')).toBeInTheDocument();
      expect(screen.getByText('Aún no has seleccionado un vuelo.')).toBeInTheDocument();
      expect(screen.getByText('Hôtel Le Marais Opéra')).toBeInTheDocument();

      // Itinerario completo y botón limpiar
      rerender(
        <ResumenViaje
          destinoNombre="París"
          vueloSeleccionado={vuelo}
          hotelSeleccionado={hotel}
          onLimpiar={onLimpiar}
        />
      );
      expect(screen.getByText('Itinerario completo')).toBeInTheDocument();
      expect(screen.getByText('Resumen de tu viaje a París')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Limpiar selección' }));
      expect(onLimpiar).toHaveBeenCalledTimes(1);
    });
  });
});
