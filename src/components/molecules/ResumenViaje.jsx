import React from 'react';
import Boton from '../atoms/Boton';

// ---------------------------------------------------------------------------
// Molécula: Resumen interactivo del viaje construido a partir del vuelo y
// el hotel seleccionados por el usuario en el detalle de un destino.
// ---------------------------------------------------------------------------
export default function ResumenViaje({
  destinoNombre,
  vueloSeleccionado = null,
  hotelSeleccionado = null,
  onLimpiar = null,
}) {
  if (!vueloSeleccionado && !hotelSeleccionado) {
    return null;
  }

  const itinerarioCompleto = Boolean(vueloSeleccionado && hotelSeleccionado);

  return (
    <aside
      className="bg-white rounded-2xl p-5 sm:p-6 border-2 border-blue-200 shadow-sm flex flex-col gap-4"
      aria-label="Resumen del viaje seleccionado"
      data-cy="resumen-viaje"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <span
            className={`inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border mb-1.5 ${
              itinerarioCompleto
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
            data-cy="estado-resumen"
          >
            {itinerarioCompleto ? 'Itinerario completo' : 'Selección parcial'}
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 m-0">
            Resumen de tu viaje a {destinoNombre}
          </h3>
        </div>

        {onLimpiar && (
          <Boton
            variant="secondary"
            onClick={onLimpiar}
            data-cy="btn-limpiar-resumen"
          >
            Limpiar selección
          </Boton>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="bg-slate-50 rounded-xl p-4 border border-slate-200"
          data-cy="resumen-vuelo"
        >
          <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-1">
            Vuelo seleccionado
          </span>
          {vueloSeleccionado ? (
            <>
              <p className="text-sm font-bold text-slate-900 m-0">
                {vueloSeleccionado.aerolinea} ({vueloSeleccionado.id})
              </p>
              <p className="text-xs text-slate-600 m-0 mt-1">
                Fechas: {vueloSeleccionado.fechas}
              </p>
              <p className="text-sm font-black text-slate-900 m-0 mt-2">
                {vueloSeleccionado.precio}
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500 italic m-0">
              Aún no has seleccionado un vuelo.
            </p>
          )}
        </div>

        <div
          className="bg-slate-50 rounded-xl p-4 border border-slate-200"
          data-cy="resumen-hotel"
        >
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
            Hotel seleccionado
          </span>
          {hotelSeleccionado ? (
            <>
              <p className="text-sm font-bold text-slate-900 m-0">
                {hotelSeleccionado.nombre}
              </p>
              <p className="text-xs text-slate-600 m-0 mt-1">
                Estadía: {hotelSeleccionado.fechas}
              </p>
              <p className="text-sm font-black text-slate-900 m-0 mt-2">
                {hotelSeleccionado.precio}
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500 italic m-0">
              Aún no has seleccionado un hotel.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
