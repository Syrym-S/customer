import L from 'leaflet';
// Leaflet: ядро карты (иконки, границы, проекции)

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
// leaflet/dist/images/marker-icon-2x.png: markerIcon2x
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// leaflet/dist/images/marker-icon.png: markerIcon
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
// leaflet/dist/images/marker-shadow.png: markerShadow

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
   iconRetinaUrl: markerIcon2x,
   iconUrl: markerIcon,
   shadowUrl: markerShadow,
});
