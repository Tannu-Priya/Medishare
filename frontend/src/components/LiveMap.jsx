import React, { useEffect, useState, useRef } from "react";
import { GoogleMap, InfoWindowF, LoadScript, MarkerF } from "@react-google-maps/api";
import API from "../services/api";
import { io } from "socket.io-client";

const mapContainerStyle = { width: "100%", height: "100%" };
const defaultCenter = { lat: 12.9716, lng: 77.5946 };

export default function LiveMap({ center }) {
  const [nodes, setNodes] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const res = await API.get('/admin/users');
        if (res.data.success) {
          setNodes(res.data.data.map(u => ({
            id: u._id,
            name: u.name,
            role: u.role,
            location: u.location,
            address: u.address,
          })));
        }
      } catch (err) {
        console.error('Failed loading nodes for map', err);
      }
    };

    fetchNodes();

    // connect socket
    try {
    const socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000');
      socketRef.current = socket;
    // expose for debugging: `window.__MEDISHARE_SOCKET`
    try { window.__MEDISHARE_SOCKET = socket; } catch (e) {}
      socket.on('connect', () => {
        // register anonymous room
        const token = localStorage.getItem('token');
        socket.emit('join', { userId: token || 'anonymous' });
      });

      socket.on('locationUpdate', (payload) => {
        setNodes((prev) => {
          const exists = prev.find(p => p.id === payload.userId);
          if (exists) {
            return prev.map(p => p.id === payload.userId ? { ...p, location: payload.location } : p);
          }
          return prev.concat({ id: payload.userId, name: payload.name || 'Node', role: payload.role || 'Pharmacy', location: payload.location });
        });
      });

      socket.on('newRequest', (data) => {
        // show quick notification in console for now
        console.log('Realtime newRequest', data);
      });

      return () => {
        socket.disconnect();
      };
    } catch (err) {
      console.error('Socket init failed', err);
    }
  }, []);

  const mapCenter = center
    ? { lat: center[0], lng: center[1] }
    : (nodes[0]?.location
      ? { lat: nodes[0].location.latitude, lng: nodes[0].location.longitude }
      : defaultCenter);
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!googleMapsApiKey) {
    return <div className="w-full h-64 rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">Google Maps API key is not configured.</div>;
  }

  return (
    <div className="w-full h-64 rounded-xl overflow-hidden">
      <LoadScript googleMapsApiKey={googleMapsApiKey}>
        <GoogleMap center={mapCenter} zoom={12} mapContainerStyle={mapContainerStyle} options={{ streetViewControl: false, mapTypeControl: false }}>
        {nodes.map((n) => (
          n.location && (
            <MarkerF
              key={n.id}
              position={{ lat: n.location.latitude, lng: n.location.longitude }}
              title={n.name}
              onClick={() => setSelectedNode(n)}
            />
          )
        ))}
        {selectedNode?.location && (
          <InfoWindowF
            position={{ lat: selectedNode.location.latitude, lng: selectedNode.location.longitude }}
            onCloseClick={() => setSelectedNode(null)}
          >
            <div className="text-sm text-slate-800">
              <div className="font-bold">{selectedNode.name}</div>
              <div className="text-xs">{selectedNode.role}</div>
              <div className="text-xs mt-1">{selectedNode.address}</div>
            </div>
          </InfoWindowF>
        )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}
