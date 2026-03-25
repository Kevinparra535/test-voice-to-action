import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 375;

const scale = (size: number) => (SCREEN_WIDTH / BASE_WIDTH) * size;

/**
 * Moderate scale — applies partial scaling based on screen width.
 * @param size  Base size in dp (designed for 375px width)
 * @param factor Scale factor (0 = no scaling, 1 = full linear scaling). Default: 0.5
 */
export const ms = (size: number, factor = 0.5): number => {
  return Math.round(size + (scale(size) - size) * factor);
};
