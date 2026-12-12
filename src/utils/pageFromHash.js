export function pageFromHash(hash) {
  if (hash === '#orders') return 'orders';
  if (hash === '#attention-orders') return 'attention-orders';
  if (hash === '#recent-activity') return 'recent-activity';
  return 'dashboard';
}
