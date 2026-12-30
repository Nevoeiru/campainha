export default function checkFetchMetadata(req, res) {
  res.setHeader('Vary', 'Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site');

  const fetchSite = req.headers['sec-fetch-site'];
  if (!fetchSite) {
    return true;
  }

  if (fetchSite === 'same-origin' || fetchSite === 'none') {
    return true;
  }

  return false;
}
