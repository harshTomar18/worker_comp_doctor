export function getUtmParams() {
  if (typeof window === 'undefined') {
    return { source: '', medium: '', campaign: '', term: '', content: '' };
  }
  const params = new URLSearchParams(window.location.search || '');
  return {
    source: params.get('utm_source') || '',
    medium: params.get('utm_medium') || '',
    campaign: params.get('utm_campaign') || '',
    term: params.get('utm_term') || '',
    content: params.get('utm_content') || '',
  };
}
