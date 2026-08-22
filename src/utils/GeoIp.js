/**
 * Extracts client IP address from express request headers or socket.
 * @param {import('express').Request} req 
 * @returns {string}
 */
export const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || '127.0.0.1';
};

/**
 * Resolves IP address to country/region string for admin fraud review flags.
 * NEVER used for district determination or direct voting gates.
 * @param {string} ip 
 * @returns {Promise<string>}
 */
export const getIpRegion = async (ip) => {
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
    return 'Local Network / Loopback';
  }

  try {
    const geoip = await import('geoip-lite');
    const geo = geoip.default?.lookup(ip) || geoip.lookup?.(ip);
    if (geo) {
      return [geo.city, geo.region, geo.country].filter(Boolean).join(', ');
    }
  } catch {
    // geoip-lite optional or not loaded
  }

  return 'Unknown Region';
};
