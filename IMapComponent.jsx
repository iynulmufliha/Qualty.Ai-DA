import React, { useRef, useEffect } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { createRoot } from 'react-dom/client';

export default function IMapComponent({ enquiry = [], inspectorRef }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const MAPTILER_KEY = "J0KtRZz63YiFRd3ptZGV";

  // Function to geocode location to coordinates
  const getCoordinates = async (location) => {
    try {
      const res = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(location)}.json?key=${MAPTILER_KEY}`
      );
      const data = await res.json();
      if (data.features?.length > 0) {
        return data.features[0].geometry.coordinates; // [lng, lat]
      }
    } catch (err) {
      console.error("Geocoding failed for:", location, err);
    }
    return null;
  };

  useEffect(() => {
    if (!mapRef.current) {
      // Initialize map
      mapRef.current = new maplibregl.Map({
        container: mapContainer.current,
        style: `https://api.maptiler.com/maps/streets/style.json?key=${MAPTILER_KEY}`,
        center: [78.9629, 20.5937],
        zoom: 4,
      });
      mapRef.current.addControl(new maplibregl.NavigationControl(), "top-right");
      mapRef.current.markers = [];
    }

    const map = mapRef.current;


    if (map.markers) {
      map.markers.forEach((m) => m && m.remove());
    }
    map.markers = [];

    const loadMarkers = async () => {
      const coordsMap = {};
      let firstCoords = null;

      for (const item of enquiry) {
        if (!item.inspectionLocation) continue;
        const coords = await getCoordinates(item.inspectionLocation);
        if (!coords) continue;

        const key = item.inspectionLocation.toLowerCase();
        if (!coordsMap[key]) coordsMap[key] = { coords, items: [] };
        coordsMap[key].items.push(item);
      }

      // Create markers and popups
      Object.values(coordsMap).forEach((group, index) => {
        const { coords, items } = group;
        if (index === 0) firstCoords = coords;

        const popupContent = document.createElement("div");
        popupContent.className =
          "p-3 border border-gray-300 rounded-lg shadow-md text-sm text-gray-800";
        popupContent.style.width = "230px";
        popupContent.style.maxHeight = "160px";
        popupContent.style.overflowY = "auto";

        popupContent.innerHTML = `
          <div class="font-semibold mb-1">${items[0].inspectionLocation} (${items.length})</div>
          ${items
            .map(
              (e, i) =>
                `<div class="text-xs mb-1"><span class="font-medium text-gray-600">Budget ${i + 1}:</span> ₹${e.inspectionBudget || "N/A"}</div>`
            )
            .join("")}
        `;

        const popup = new maplibregl.Popup({
          anchor: "bottom",
          closeOnClick: true,
          closeButton: false,
          offset: 15,
        }).setDOMContent(popupContent);

       
        const MarkerComponent = () => (
          <div className="w-[14px] h-[14px] bg-red-600 border-[2px] border-white rounded-full cursor-pointer shadow-md z-[9999]" />
        );

        const container = document.createElement("div");
        const root = createRoot(container);
        root.render(<MarkerComponent />);
        const el = container;

        const marker = new maplibregl.Marker(el)
          .setLngLat(coords)
          .setPopup(popup)
          .addTo(map);

        map.markers.push(marker);
      });

    
      if (firstCoords) {
        map.flyTo({
          center: firstCoords,
          zoom: 9,
          speed: 0.8,
          essential: true,
        });
      }
    };

    loadMarkers();

    const styleFix = document.createElement("style");
    styleFix.innerHTML = `
      .maplibregl-popup-content {
        background: white !important;
        padding: 0 !important;
        box-shadow: none !important;
      }
      .maplibregl-popup-close-button {
        right: 5px !important;
        top: 5px !important;
      }
    `;
    document.head.appendChild(styleFix);

  
    const handleClickOutside = (e) => {
      const target = e.target;

      const isMarkerOrPopup =
        target.closest(".maplibregl-marker") ||
        target.closest(".maplibregl-popup");

      const inspectorEl = inspectorRef?.current;
      const isInsideInspector =
        inspectorEl && inspectorEl.contains(target);

      const isInsideMapContainer =
        mapContainer.current && mapContainer.current.contains(target);

      if (
        !isMarkerOrPopup &&
        !isInsideInspector &&
        !isInsideMapContainer
      ) {
      
        if (map) {
          map.flyTo({
            center: [78.9629, 20.5937],
            zoom: 4,
            speed: 0.8,
            essential: true,
          });
         
          document.querySelectorAll('.maplibregl-popup').forEach(p => p.remove());
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    const handleMapClick = (e) => {
     
    };

    map.on("click", handleMapClick);

    return () => {
      if (map) {
        map.off("click", handleMapClick);
        if (map.markers) {
          map.markers.forEach((m) => m && m.remove());
        }
        try {
          map.remove();
        } catch (err) {
          console.warn("Map removal error", err);
        }
        mapRef.current = null;
      }
      document.removeEventListener("mousedown", handleClickOutside);
      if (styleFix && styleFix.parentNode) {
        styleFix.parentNode.removeChild(styleFix);
      }
    };
  }, [enquiry, inspectorRef]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-full rounded-lg"
      style={{
        position: "relative",
        zIndex: 0,
        width: "100%",
        height: "100%",
      }}
    />
  );
}