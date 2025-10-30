import React, { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function MapComponent({ enquiry = [] }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const MAPTILER_KEY = "J0KtRZz63YiFRd3ptZGV";

  const getCoordinates = async (location) => {
    try {
      const response = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(location)}.json?key=${MAPTILER_KEY}`
      );
      const data = await response.json();
      if (data.features?.length > 0) {
        return data.features[0].geometry.coordinates; // [lng, lat]
      }
    } catch (error) {
      console.error("Geocoding failed", error);
    }
    return null;
  };

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = new maplibregl.Map({
        container: mapContainer.current,
        style: `https://api.maptiler.com/maps/hybrid/style.json?key=${MAPTILER_KEY}`,
        center: [78.9629, 20.5937],
        zoom: 4,
      });
    }

    mapRef.current?.markers?.forEach((m) => m.remove());
    mapRef.current.markers = [];

    const loadMarkers = async () => {
      const locationCount = {};
      const markersData = [];

      // Fetch coordinates
      for (const item of enquiry) {
        if (!item.inspectionLocation) continue;
        const coords = await getCoordinates(item.inspectionLocation);
        if (!coords) continue;

        const locKey = `${coords[0]},${coords[1]}`;
        locationCount[locKey] = (locationCount[locKey] || 0) + 1;

        markersData.push({ ...item, coords, locKey });
      }

      markersData.forEach((item, index) => {
        const repeatCount = locationCount[item.locKey];

        const popupHTML = `
          <div style="
            position: relative;
            font-size: 14px;
            width: 180px;
            min-height: 70px;
            background: white;
            border-radius: 8px;
            padding: 8px 10px 10px 10px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.2);
          ">
            ${
              repeatCount > 1
                ? `<div style="
                    position: absolute;
                    top: 6px;
                    right: 8px;
                    font-size: 12px;
                    font-weight: 600;
                    background: #222;
                    color: #fff;
                    border-radius: 10px;
                    padding: 1px 6px;
                    transform: translateY(-4px);
                    opacity: 0.8;
                  ">×${repeatCount}</div>`
                : ""
            }
            <div style="margin-top: 6px; line-height: 1.5;">
              <b>Total Pay:</b> ₹${item.inspectionBudget || "N/A"} <br/>
              <b>Location:</b> ${item.inspectionLocation}
            </div>
          </div>
        `;

        const popup = new maplibregl.Popup({ offset: 15 }).setHTML(popupHTML);

        const el = document.createElement("div");
        el.style.width = "12px";
        el.style.height = "12px";
        el.style.backgroundColor = "#e63946";
        el.style.border = "2px solid white";
        el.style.borderRadius = "50%";
        el.style.boxShadow = "0 0 4px rgba(0,0,0,0.4)";
        el.style.cursor = "pointer";

        const marker = new maplibregl.Marker(el)
          .setLngLat(item.coords)
          .setPopup(popup)
          .addTo(mapRef.current);

        mapRef.current.markers.push(marker);

        
        if (index === 0) {
          mapRef.current.flyTo({ center: item.coords, zoom: 8, speed: 0.8 });
          setTimeout(() => popup.addTo(mapRef.current), 800);
        }
      });
    };

    loadMarkers();
  }, [enquiry]);

  return (
    <div
      ref={mapContainer}
      style={{
        height: "260px",
        width: "100%",
        borderRadius: "10px",
        overflow: "hidden",
      }}
    />
  );
}
