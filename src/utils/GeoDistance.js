/**
 * Calculates the great-circle distance between two points on the Earth's surface using the Haversine formula.
 *
 * @param {number} lat1 - Latitude of Point 1 in decimal degrees
 * @param {number} lon1 - Longitude of Point 1 in decimal degrees
 * @param {number} lat2 - Latitude of Point 2 in decimal degrees
 * @param {number} lon2 - Longitude of Point 2 in decimal degrees
 * @returns {number} Distance in kilometers
 */
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) {
    return Infinity;
  }

  const nLat1 = Number(lat1);
  const nLon1 = Number(lon1);
  const nLat2 = Number(lat2);
  const nLon2 = Number(lon2);

  if (isNaN(nLat1) || isNaN(nLon1) || isNaN(nLat2) || isNaN(nLon2)) {
    return Infinity;
  }

  const R = 6371; // Earth's radius in kilometers
  const dLat = ((nLat2 - nLat1) * Math.PI) / 180;
  const dLon = ((nLon2 - nLon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((nLat1 * Math.PI) / 180) *
      Math.cos((nLat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Derives center coordinates [longitude, latitude] from a District object.
 * Falls back to computing polygon centroid if geometry is available, or default coordinates.
 *
 * @param {object} district
 * @returns {{ latitude: number, longitude: number }}
 */
export const getDistrictCenter = (district) => {
  if (!district) return { latitude: 30.3165, longitude: 78.0322 }; // Dehradun default

  // 1. Explicit location point on District
  if (district.location?.coordinates && district.location.coordinates.length === 2) {
    const [lon, lat] = district.location.coordinates;
    if (lat !== undefined && lon !== undefined && (lat !== 0 || lon !== 0)) {
      return { latitude: Number(lat), longitude: Number(lon) };
    }
  }

  // 2. Derive centroid from Polygon geometry if available
  if (district.geometry?.coordinates && Array.isArray(district.geometry.coordinates)) {
    try {
      let coords = district.geometry.coordinates;
      if (district.geometry.type === "Polygon" && coords[0] && Array.isArray(coords[0])) {
        coords = coords[0];
      } else if (district.geometry.type === "MultiPolygon" && coords[0] && coords[0][0]) {
        coords = coords[0][0];
      }

      if (Array.isArray(coords) && coords.length > 0) {
        let sumLat = 0;
        let sumLon = 0;
        let validCount = 0;

        coords.forEach((pt) => {
          if (Array.isArray(pt) && pt.length >= 2) {
            sumLon += Number(pt[0]);
            sumLat += Number(pt[1]);
            validCount++;
          }
        });

        if (validCount > 0) {
          return {
            latitude: sumLat / validCount,
            longitude: sumLon / validCount
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Fallback defaults for common districts if unset
  const districtName = district.name?.toLowerCase() || "";
  if (districtName.includes("mumbai")) return { latitude: 18.922, longitude: 72.8347 };
  if (districtName.includes("delhi")) return { latitude: 28.6139, longitude: 77.209 };
  if (districtName.includes("dehradun")) return { latitude: 30.3165, longitude: 78.0322 };

  return { latitude: 30.3165, longitude: 78.0322 };
};
