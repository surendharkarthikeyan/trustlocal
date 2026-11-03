import { ImageSourcePropType } from 'react-native';

export interface OnboardingItem {
  id: string;
  title: string;
  subtitle: string;
  image: ImageSourcePropType;
}

export interface OnboardingScreenProps {
  onComplete?: () => void;
  onSkip?: () => void;
}

