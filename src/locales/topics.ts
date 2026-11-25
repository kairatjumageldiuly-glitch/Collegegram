import i18n from './i18n';
const topicKeys: Record<string, string> = { 'All': 'All', 'Travel': 'Travel', 'Nature': 'Nature', 'Pets': 'Pets', 'Food': 'Food', 'Design': 'Design', 'Lifestyle': 'Lifestyle', 'Travel & Nature': 'travelNature', 'Photography': 'photography', 'Food & Coffee': 'foodCoffee', 'Outdoor Life': 'outdoorLife' };
export function topicLabel(value: string) { const key = topicKeys[value]; return key ? i18n.t('topics.' + key) : value; }
