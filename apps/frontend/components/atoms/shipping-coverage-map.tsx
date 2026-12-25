'use client'

import dynamic from "next/dynamic";

const LeafletMapInner = dynamic(() => import("@/components/molecules/leaflet-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full grid place-items-center bg-gray-100 text-xs font-bold uppercase text-gray-400">
      Cargando mapa...
    </div>
  ),
});

export function ShippingCoverageMap() {
  return (
    <div className="relative w-full aspect-square lg:aspect-[4/5] rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
      <LeafletMapInner />
    </div>
  );
}