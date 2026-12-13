export const AERIS_CURRENT_VERSION = '22.0.0-alpha.15';
export const AERIS_ANGULAR_PEER_RANGE = '>=22.0.6 <23.0.0';

const stage = AERIS_CURRENT_VERSION.split('-')[1]?.split('.')[0];
export const AERIS_RELEASE_LABEL = stage ? stage.charAt(0).toUpperCase() + stage.slice(1) : 'Stable';
